#!/usr/bin/env python3
"""
Voice-over + timeline builder.

  python3 scripts/tts.py <project-slug> [--draft | --final] [--provider edge|azure|elevenlabs|mms|gtts|silent|auto|best]
                                        [--force] [--dry-run]

  --draft     mabilis at libreng boses para sa pag-check (tts.draftProvider, default: edge)
  --final     pinakamagandang boses (tts.finalProvider, default: best = ElevenLabs → Azure → Edge)
  --dry-run   ipakita lang ang provider at ang babasahin ng boses (may respelling); walang API call o bayad

Reads   projects/<slug>/script.json  +  studio.config.json
Writes  public/projects/<slug>/audio/<provider>/*.mp3 (+ .timing.json)  and  public/projects/<slug>/timeline.json

Hiwalay ang cache ng bawat provider, kaya ang paglipat mula draft papuntang final (at pabalik) ay hindi
nagbubura ng audio, at ang binagong linya lang ang nire-regenerate (para hindi masayang ang ElevenLabs credits).
Ang timing ng video ay laging galing sa totoong haba ng audio ng provider na ginamit.
Word timings (para sa captions): tingnan ang docs/TIMELINE.md.
"""
import argparse, hashlib, json, shutil, subprocess, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio_lib import ROOT, PUBLIC, load_env, load_config, load_characters, sync_character  # noqa: E402
from tts_providers import (TTSError, map_timings, preflight, requested_provider, resolve_provider,  # noqa: E402
                           respeller_for, synthesize, voice_for)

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
    import re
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


def audio_hash(provider, vkey, text, tts_cfg):
    # Parehong formula gaya ng dati, para magamit pa ang lumang cache (hal. ElevenLabs) nang walang bayad.
    return hashlib.sha1(f"{provider}|{vkey}|{text}|{json.dumps(tts_cfg.get(provider, {}), sort_keys=True)}".encode()).hexdigest()[:10]


def main():
    load_env()
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--provider", default=None)
    ap.add_argument("--mode", choices=["draft", "final"], default=None)
    ap.add_argument("--draft", action="store_const", const="draft", dest="mode")
    ap.add_argument("--final", action="store_const", const="final", dest="mode")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    cfg = load_config()
    script_path = ROOT / "projects" / a.project / "script.json"
    if not script_path.exists():
        sys.exit(f"Walang {script_path}")
    script = json.loads(script_path.read_text(encoding="utf-8"))

    tts_cfg, vcfg = cfg["tts"], cfg["video"]
    chars = load_characters()
    cast = sorted({l["who"] for s in script["scenes"] for l in s.get("lines", [])})
    for c in cast:
        if c not in chars:
            sys.exit(f"Unknown character '{c}'. Gumawa ng characters/{c}/character.json (tingnan ang create-character skill).")
    try:
        provider = resolve_provider(requested_provider(a.provider, a.mode, script, tts_cfg), tts_cfg, chars, cast)
    except TTSError as e:
        sys.exit(f"❌ {e}")
    respeller = respeller_for(provider, cfg, script)
    print(f"▶ TTS provider: {provider}{f'  (--{a.mode})' if a.mode else ''}"
          f"{'  · respelling: on' if respeller.enabled else ''}")

    problem = preflight(provider, tts_cfg, chars, cast)
    if a.dry_run:
        if problem:
            print(f"ℹ️  Hindi pa handa ang {provider} (ok lang sa --dry-run): {problem.splitlines()[0]}")
        return dry_run(script, provider, respeller, chars)
    if problem:
        sys.exit(f"❌ {problem}")

    out_dir = PUBLIC / "projects" / a.project
    audio_root = out_dir / "audio"
    audio_dir = audio_root / provider  # hiwalay na cache kada provider
    audio_dir.mkdir(parents=True, exist_ok=True)

    fps = vcfg.get("fps", 30)
    gap_line = vcfg.get("gapAfterLineSec", 0.25)
    gap_scene = vcfg.get("gapAfterSceneSec", 0.45)
    fmt = script.get("format", vcfg.get("defaultFormat", "vertical"))
    width, height = (1080, 1920) if fmt == "vertical" else (1920, 1080)

    frame = 0
    scenes_out = []
    n = 0
    timing_sources = {}
    legacy_names = set()  # mga pangalan ng lumang audio (bago ang respelling) ng provider na ito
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
            caption_text, words = respeller.build(line["text"])
            say_used = bool(line.get("say"))
            text = respeller.build(line["say"])[0] if say_used else caption_text
            voice = voice_for(provider, chars[who])
            # optional per-character tweaks (hal. mas batang boses): voices.edgePitch "+20Hz", voices.edgeRate "+10%"
            vopts = chars[who].get("voices", {})
            e_pitch, e_rate = ((vopts.get("edgePitch"), vopts.get("edgeRate")) if provider == "edge" else
                               (vopts.get("azurePitch"), vopts.get("azureRate")) if provider == "azure" else (None, None))
            vkey = voice + (f"@{e_pitch}" if e_pitch else "") + (f"@{e_rate}" if e_rate else "")  # same key as before when unset
            fname = f"{n:03d}-{who}-{audio_hash(provider, vkey, text, tts_cfg)}.mp3"
            path = audio_dir / fname
            timing_path = path.with_suffix(".timing.json")
            legacy = audio_root / fname  # lumang lokasyon (bago ang hiwalay na cache kada provider)
            if not path.exists() and legacy.exists() and not a.force:
                legacy.replace(path)
            # Libreng provider na may word timings (Edge): gawin ulit ang lumang audio na walang timing file.
            # Ang may bayad o limit (ElevenLabs, Azure) ay hindi inuulit; estimate ang timing para walang gastos.
            no_timing = provider == "edge" and path.exists() and not timing_path.exists()
            if a.force or no_timing or not path.exists() or path.stat().st_size == 0:
                print(f"  🎙  {n:03d} {who}: {text[:70]}")
                try:
                    raw = synthesize(provider, text, voice, path, tts_cfg, vopts)
                except TTSError as e:
                    path.unlink(missing_ok=True)
                    sys.exit(f"❌ {e}")
                timing_path.write_text(json.dumps({"spoken": text, "timing": raw}, ensure_ascii=False), encoding="utf-8")
            else:
                print(f"  ✓  {n:03d} cached")
            raw = None
            if timing_path.exists():
                raw = json.loads(timing_path.read_text(encoding="utf-8")).get("timing")
            seconds = ffprobe_duration(path)
            dur = int(round(seconds * fps))
            word_times, source = map_timings(words, text, raw, seconds, say_used)
            src_name = provider if source == "provider" else source
            timing_sources[src_name] = timing_sources.get(src_name, 0) + 1
            entry = {"who": who, "text": line["text"], "audio": f"projects/{a.project}/audio/{provider}/{fname}",
                     "startFrame": frame, "durationInFrames": dur, "words": word_times, "wordTiming": src_name}
            for k in ("emotion", "highlight", "step", "click", "focus", "message", "copy", "selectedPath"):
                if k in line:
                    entry[k] = line[k]
            lines_out.append(entry)
            legacy_names.add(f"{n:03d}-{who}-{audio_hash(provider, vkey, legacy_spoken(line, cfg, script), tts_cfg)}.mp3")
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

    # drop stale audio of THIS provider only (ang cache ng ibang provider ay iniiwan para sa draft ↔ final)
    used = {Path(l["audio"]).name for s in scenes_out for l in s["lines"]}
    for f in list(audio_dir.glob("*.mp3")) + list(audio_dir.glob("*.timing.json")):
        if f.name.replace(".timing.json", ".mp3") not in used:
            f.unlink()
    # lumang audio sa audio/ (bago ang hiwalay na cache) na sa provider na ito at hindi na tugma: burahin
    for f in audio_root.glob("*.mp3"):
        if f.name in legacy_names:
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
        "ttsProvider": provider,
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
    report_unknown(respeller)
    srcs = ", ".join(f"{k}: {v}" for k, v in timing_sources.items())
    print(f"✅ timeline.json ready — {frame / fps:.1f}s, {n} lines, {fmt} {width}x{height} · word timings ({srcs})")


def legacy_spoken(line, cfg, script):
    """Ang text na binabasa ng lumang bersyon (bago ang respelling), para makilala ang lumang cache files."""
    import re
    text = (line.get("say") or line["text"]).replace("*", "")
    pron = {**cfg.get("pronunciation", {}), **script.get("pronunciation", {})}
    for word, sub in pron.items():
        if not word.startswith("_"):
            text = re.sub(rf"(?<![\w-]){re.escape(word)}(?![\w-])", sub, text)
    return text


def report_unknown(respeller):
    if respeller.unknown:
        print("ℹ️  Hindi nire-respell (wala sa English dictionary, babasahin nang parang Tagalog): "
              + ", ".join(sorted(respeller.unknown)))
        print("   Ayos lang kung Tagalog ang mga ito. Kung English o pangalan na mali ang basa (hal. E-LIKAS), idagdag sa")
        print('   "pronunciation" ng script.json, hal. {"E-LIKAS": "i-li-kas"}. Pakinggan: npm run pronounce -- "<salita>"')


def dry_run(script, provider, respeller, chars):
    total, n = 0, 0
    for scene in script["scenes"]:
        for line in scene.get("lines", []):
            n += 1
            spoken = respeller.build(line["say"])[0] if line.get("say") else respeller.build(line["text"])[0]
            total += len(spoken)
            plain = line["text"].replace("*", "")
            mark = f"\n        🔊 {spoken}" if spoken != plain else ""
            print(f"  {n:03d} {line['who']:6} [{voice_for(provider, chars[line['who']]) or '-'}] {plain}{mark}")
    print(f"\n(--dry-run) {n} lines, {total:,} characters. Walang ginawang audio o API call.")
    if provider == "azure":
        print("   Azure Free (F0): 0.5 million characters kada buwan para sa neural voices (ayon sa Azure pricing page).")
    elif provider == "elevenlabs":
        print("   ElevenLabs: may bayad batay sa characters/credits ng plan mo. Tingnan ang dashboard ng account mo.")
    report_unknown(respeller)


if __name__ == "__main__":
    main()
