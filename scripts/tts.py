#!/usr/bin/env python3
"""
Voice-over + timeline builder.

  python3 scripts/tts.py <project-slug> [--provider auto|edge|gtts|elevenlabs|silent] [--force]

Reads   projects/<slug>/script.json  +  studio.config.json
Writes  public/projects/<slug>/audio/*.mp3  and  public/projects/<slug>/timeline.json

Audio is cached by content hash, so re-running only re-generates lines you changed
(important para hindi masayang ang ElevenLabs credits).
"""
import argparse, asyncio, hashlib, json, os, re, shutil, subprocess, sys, urllib.request, urllib.error
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio_lib import ROOT, PUBLIC, load_env, load_config, load_characters, sync_character  # noqa: E402

FILE_FIELDS = ("src", "image", "logo")


def resolve_file(rel: str, project: str) -> str:
    """Find a file referenced by a script. Looks in projects/<slug>/ first (copied into public/),
    then in public/. Returns the path relative to public/."""
    local = ROOT / "projects" / project / rel
    if local.exists():
        dst = PUBLIC / "projects" / project / "files" / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        if not dst.exists() or dst.stat().st_mtime < local.stat().st_mtime:
            shutil.copy2(local, dst)
        return f"projects/{project}/files/{rel}"
    if (PUBLIC / rel).exists():
        return rel
    sys.exit(f"Walang file '{rel}' (hinanap sa projects/{project}/ at public/)")


def ffprobe_duration(path: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)],
                         capture_output=True, text=True)
    return float(out.stdout.strip() or 0)


def svg_size(path: Path):
    """Width/height of an SVG from its viewBox (or width/height attributes)."""
    head = path.read_text(encoding="utf-8", errors="ignore")[:4000]
    num = r"[-\d.]+"
    m = re.search(r"viewBox\s*=\s*[\"']\s*" + num + r"[\s,]+" + num + r"[\s,]+([\d.]+)[\s,]+([\d.]+)", head)
    if m:
        return {"w": round(float(m.group(1))), "h": round(float(m.group(2)))}
    w = re.search(r"[\s<]width\s*=\s*[\"']([\d.]+)", head)
    h = re.search(r"[\s<]height\s*=\s*[\"']([\d.]+)", head)
    return {"w": round(float(w.group(1))), "h": round(float(h.group(1)))} if w and h else None


def image_size(path: Path):
    if path.suffix.lower() == ".svg":
        return svg_size(path)
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True)
    try:
        w, h = out.stdout.strip().split(",")[:2]
        return {"w": int(w), "h": int(h)}
    except ValueError:
        return None


def spoken_text(line: dict, pron: dict) -> str:
    text = line.get("say") or line["text"]
    text = text.replace("*", "")
    for word, sub in pron.items():
        if word.startswith("_"):
            continue
        text = re.sub(rf"(?<![\w-]){re.escape(word)}(?![\w-])", sub, text)
    return text


# ---------------- providers ----------------
async def edge_tts_save(text, voice, out: Path, cfg, pitch=None, rate=None):
    try:
        import edge_tts
    except ImportError:
        sys.exit("Kulang ang edge-tts. I-install:  pip install edge-tts")
    proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    kw = {"rate": rate or cfg.get("rate", "+0%"), "volume": cfg.get("volume", "+0%"), "pitch": pitch or "+0Hz"}
    if proxy:
        kw["proxy"] = proxy
    await edge_tts.Communicate(text, voice, **kw).save(str(out))


def elevenlabs_save(text, voice_id, out: Path, cfg):
    key = os.environ.get(cfg.get("apiKeyEnv", "ELEVENLABS_API_KEY"))
    if not key:
        raise RuntimeError("Walang ELEVENLABS_API_KEY")
    body = json.dumps({
        "text": text,
        "model_id": cfg.get("model", "eleven_multilingual_v2"),
        "voice_settings": {k: cfg[k] for k in ("stability", "similarity_boost", "style") if k in cfg},
    }).encode()
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128",
        data=body, headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            out.write_bytes(r.read())
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"ElevenLabs error {e.code}: {e.read().decode(errors='ignore')[:300]}")


def gtts_save(text, voice, out: Path, cfg):
    """Google Translate TTS (libre, may Tagalog 'tl'). Isang boses lang, kaya may optional pitch para mag-iba ang characters.
    voice format: "tl" o "tl@1.2" (1.2 = mas mataas na boses, 0.85 = mas mababa)."""
    try:
        from gtts import gTTS
    except ImportError:
        sys.exit("Kulang ang gTTS. I-install:  pip install gTTS")
    lang, _, pitch = voice.partition("@")
    raw = out.with_suffix(".raw.mp3")
    gTTS(text=text, lang=lang or "tl", slow=False).save(str(raw))
    speed = float(cfg.get("speed", 1.15))
    pitch = float(pitch or 1.0)
    # pitch shift (asetrate) then correct tempo so only pitch changes, plus overall speed-up (gTTS is slow)
    filt = f"asetrate=24000*{pitch},aresample=24000,atempo={speed / pitch:.4f}"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-filter:a", filt, str(out)], check=True)
    raw.unlink(missing_ok=True)


def silent_save(text, out: Path):
    words = len(text.split())
    dur = max(1.2, words / 2.6 + 0.3)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono",
                    "-t", f"{dur:.2f}", "-q:a", "9", str(out)], check=True)


def choose_provider(requested, chars, cast, tts_cfg):
    if requested != "auto":
        return requested
    el = tts_cfg.get("elevenlabs", {})
    has_key = bool(os.environ.get(el.get("apiKeyEnv", "ELEVENLABS_API_KEY")))
    all_voices = all(chars[c].get("voices", {}).get("elevenlabs") for c in cast)
    if has_key and all_voices:
        return "elevenlabs"
    if has_key and not all_voices:
        print("! May ELEVENLABS_API_KEY pero kulang ang voice IDs sa studio.config.json → Edge TTS muna.")
    return "edge"


def main():
    load_env()
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--provider", default=None)
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()

    cfg = load_config()
    script_path = ROOT / "projects" / a.project / "script.json"
    if not script_path.exists():
        sys.exit(f"Walang {script_path}")
    script = json.loads(script_path.read_text(encoding="utf-8"))

    tts_cfg, vcfg = cfg["tts"], cfg["video"]
    chars = load_characters()
    pron = {**cfg.get("pronunciation", {}), **script.get("pronunciation", {})}
    cast = sorted({l["who"] for s in script["scenes"] for l in s.get("lines", [])})
    for c in cast:
        if c not in chars:
            sys.exit(f"Unknown character '{c}'. Gumawa ng characters/{c}/character.json (tingnan ang create-character skill).")
    provider = choose_provider(a.provider or script.get("tts") or tts_cfg.get("provider", "auto"), chars, cast, tts_cfg)
    print(f"▶ TTS provider: {provider}")

    out_dir = PUBLIC / "projects" / a.project
    audio_dir = out_dir / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)

    fps = vcfg.get("fps", 30)
    gap_line = vcfg.get("gapAfterLineSec", 0.25)
    gap_scene = vcfg.get("gapAfterSceneSec", 0.45)
    fmt = script.get("format", vcfg.get("defaultFormat", "vertical"))
    width, height = (1080, 1920) if fmt == "vertical" else (1920, 1080)

    frame = 0
    scenes_out = []
    n = 0
    for si, scene in enumerate(script["scenes"]):
        visual = dict(scene.get("visual", {"type": "none"}))
        for field in FILE_FIELDS:
            if visual.get(field):
                visual[field] = resolve_file(visual[field], a.project)
        if visual.get("type") in ("screenshot", "image", "video") and visual.get("src"):
            visual["size"] = image_size(PUBLIC / visual["src"])
        scene_start = frame
        # optional background image behind this scene ("none" = turn off the project background here)
        scene_bg = scene.get("background")
        if scene_bg and scene_bg != "none":
            scene_bg = resolve_file(scene_bg, a.project)
        lines_out = []
        for line in scene.get("lines", []):
            n += 1
            who = line["who"]
            text = spoken_text(line, pron)
            voice = chars[who].get("voices", {}).get(provider, "") if provider != "silent" else "silent"
            # optional per-character Edge tweaks (hal. mas batang boses): voices.edgePitch "+20Hz", voices.edgeRate "+10%"
            vopts = chars[who].get("voices", {})
            e_pitch, e_rate = (vopts.get("edgePitch"), vopts.get("edgeRate")) if provider == "edge" else (None, None)
            vkey = voice + (f"@{e_pitch}" if e_pitch else "") + (f"@{e_rate}" if e_rate else "")  # same key as before when unset
            h = hashlib.sha1(f"{provider}|{vkey}|{text}|{json.dumps(tts_cfg.get(provider, {}), sort_keys=True)}".encode()).hexdigest()[:10]
            fname = f"{n:03d}-{who}-{h}.mp3"
            path = audio_dir / fname
            if a.force or not path.exists() or path.stat().st_size == 0:
                print(f"  🎙  {n:03d} {who}: {text[:70]}")
                if provider == "edge":
                    asyncio.run(edge_tts_save(text, voice, path, tts_cfg.get("edge", {}), e_pitch, e_rate))
                elif provider == "elevenlabs":
                    elevenlabs_save(text, voice, path, tts_cfg.get("elevenlabs", {}))
                elif provider == "gtts":
                    gtts_save(text, voice, path, tts_cfg.get("gtts", {}))
                elif provider == "silent":
                    silent_save(text, path)
                else:
                    sys.exit(f"Unknown provider {provider}")
            else:
                print(f"  ✓  {n:03d} cached")
            dur = int(round(ffprobe_duration(path) * fps))
            entry = {"who": who, "text": line["text"], "audio": f"projects/{a.project}/audio/{fname}",
                     "startFrame": frame, "durationInFrames": dur}
            for k in ("emotion", "highlight", "step", "click", "focus", "message", "copy", "selectedPath"):
                if k in line:
                    entry[k] = line[k]
            lines_out.append(entry)
            frame += dur + int(gap_line * fps)
        if not lines_out:  # silent scene, e.g. a pure title card
            frame += int(scene.get("seconds", 2) * fps)
        frame += int(gap_scene * fps)
        scene_out = {"visual": visual, "startFrame": scene_start, "durationInFrames": frame - scene_start, "lines": lines_out}
        if scene_bg:
            scene_out["background"] = scene_bg
        if "backgroundDim" in scene:
            scene_out["backgroundDim"] = scene["backgroundDim"]
        scenes_out.append(scene_out)

    # drop stale audio files
    used = {Path(l["audio"]).name for s in scenes_out for l in s["lines"]}
    for f in audio_dir.glob("*.mp3"):
        if f.name not in used:
            f.unlink()

    theme = {**vcfg.get("theme", {}), **script.get("theme", {})}
    sides = script.get("cast", {})  # optional {"kodi": "left", "isko": "right"}
    characters = {}
    for c in cast:
        info = sync_character(c, chars[c])
        if c in sides:
            info["side"] = sides[c]
        characters[c] = {k: info[k] for k in ("name", "color", "look", "side", "images") if k in info}
    timeline = {
        "title": script.get("title", a.project),
        "fps": fps, "width": width, "height": height, "format": fmt,
        "lipsync": "synthetic" if provider == "silent" else "audio",
        "theme": theme,
        "music": resolve_file(m, a.project) if (m := script.get("music", vcfg.get("music"))) else None,
        "musicVolume": script.get("musicVolume", vcfg.get("musicVolume", 0.07)),
        "watermark": script.get("watermark", vcfg.get("watermark")),
        # optional background image for the whole video (scenes can override with their own "background")
        "background": resolve_file(b, a.project) if (b := script.get("background")) else None,
        "backgroundDim": script.get("backgroundDim", 0.35),
        "sfx": script.get("sfx", vcfg.get("sfx", True)),
        "sfxVolume": script.get("sfxVolume", vcfg.get("sfxVolume", 1.0)),
        "characters": characters,
        "scenes": scenes_out,
        "durationInFrames": frame + fps,
    }
    (out_dir / "timeline.json").write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")
    subprocess.run(["node", str(ROOT / "scripts" / "tutorial_sources.mjs"), a.project], check=True)
    print(f"✅ timeline.json ready — {frame / fps:.1f}s, {n} lines, {fmt} {width}x{height}")


if __name__ == "__main__":
    main()
