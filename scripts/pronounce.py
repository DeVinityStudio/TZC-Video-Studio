#!/usr/bin/env python3
"""
Pakinggan ang bigkas ng mga salita bago gumawa ng buong video.

  npm run pronounce -- "OneDrive" "Homepage" "E-LIKAS" [--provider edge|azure|elevenlabs|mms|gtts]
                       [--voice fil-PH-AngeloNeural] [--sentence "Buksan ang {w}."] [--project <slug>] [--dry-run]

Para sa bawat salita: gumagawa ng maikling audio sa loob ng Taglish na pangungusap (default: "Buksan ang {w}.")
→ out/pronounce/<salita>-<provider>.mp3, at ipinapakita ang respelling na ginamit.
--project <slug>: gamitin din ang "pronunciation" ng script.json ng project na iyon.
--dry-run: respelling lang, walang audio (hal. kapag walang Azure o ElevenLabs key).
--out <folder>: ibang output folder (default: out/pronounce).
--character <id>: gamitin ang boses (at pitch/rate) ng character na iyon, hal. --character pixie.

Subukan ang sariling bigkas bago idagdag sa pronunciation: "Label=bigkas", hal.
  npm run pronounce -- "Login-1=log-in" "Login-2=lag-in"   → out/pronounce/Login-1-edge.mp3, Login-2-edge.mp3

Mali pa rin? Idagdag sa "pronunciation" ng studio.config.json o ng script.json, hal. {"E-LIKAS": "i-li-kas"},
tapos patakbuhin ulit.
"""
import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio_lib import ROOT, load_config, load_env  # noqa: E402
from tts_providers import (SEGMENTED, TTSError, preflight, respeller_for, synthesize,  # noqa: E402
                           synthesize_segments, voice_for)

DEFAULT_VOICE = {"edge": "fil-PH-BlessicaNeural", "azure": "fil-PH-BlessicaNeural", "gtts": "tl", "mms": "",
                 "edge-multilingual": "en-US-AvaMultilingualNeural", "edge-switch": "fil-PH-BlessicaNeural|en-PH-RosaNeural"}


def main():
    load_env()
    ap = argparse.ArgumentParser(description="Pakinggan ang bigkas ng mga salita.")
    ap.add_argument("words", nargs="+")
    ap.add_argument("--provider", default="edge-multilingual",
                    choices=["edge-multilingual", "edge-switch", "edge", "azure", "elevenlabs", "mms", "gtts"])
    ap.add_argument("--character", default=None, help="hal. kodi: boses, pitch, at rate ng character")
    ap.add_argument("--voice", default=None, help="hal. fil-PH-AngeloNeural, o ElevenLabs voice ID")
    ap.add_argument("--sentence", default="Buksan ang {w}.")
    ap.add_argument("--project", default=None)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--out", default=None, help="output folder (default: out/pronounce)")
    a = ap.parse_args()
    if "{w}" not in a.sentence:
        sys.exit('Kailangan ng {w} sa --sentence, hal. "I-click ang {w}."')

    cfg = load_config()
    script = {}
    if a.project:
        sp = ROOT / "projects" / a.project / "script.json"
        if not sp.exists():
            sys.exit(f"Walang {sp}")
        script = json.loads(sp.read_text(encoding="utf-8"))
    respeller = respeller_for(a.provider, cfg, script)

    voice = a.voice
    vopts = {}
    if a.character:
        cj = ROOT / "characters" / a.character / "character.json"
        if not cj.exists():
            sys.exit(f"Walang character na {a.character}")
        char = json.loads(cj.read_text(encoding="utf-8"))
        vopts = char.get("voices", {})
        voice = voice or voice_for(a.provider, char)
    if not voice and a.provider == "elevenlabs":
        chars_dir = ROOT / "characters"
        for f in sorted(chars_dir.glob("*/character.json")):
            v = json.loads(f.read_text(encoding="utf-8")).get("voices", {}).get("elevenlabs")
            if v:
                voice = v
                break
    voice = voice or DEFAULT_VOICE.get(a.provider, "")

    out_dir = (ROOT / a.out) if a.out else ROOT / "out" / "pronounce"
    if not a.dry_run:
        problem = preflight(a.provider, cfg["tts"], {}, [])
        if problem and a.provider == "elevenlabs" and not voice:
            problem = "Walang ElevenLabs voice ID. Idagdag ang --voice <voice_id> o voices.elevenlabs sa isang character."
        if problem:
            sys.exit(f"❌ {problem}\n   Respelling lang (walang audio): idagdag ang --dry-run")
        out_dir.mkdir(parents=True, exist_ok=True)
    print(f"▶ Provider: {a.provider}   Voice: {voice or '-'}   "
          f"Respelling: {'on' if respeller.enabled else 'off (orihinal na text)'}\n")
    for item in a.words:
        if "=" in item:  # "Label=bigkas": sariling respelling, walang dictionary
            w, custom = (s.strip() for s in item.split("=", 1))
            spelled = custom
            spoken = a.sentence.replace("{w}", custom)
            status = "  (sariling bigkas)"
            segs = [(False, spoken)] if a.provider in SEGMENTED else None
        else:
            w = item
            # Ituring na naka-*asterisk* ang salita, gaya ng English term sa script
            caption = a.sentence.replace("{w}", f"*{w}*")
            spoken, _ = respeller.build(caption)
            spelled = respeller.build(f"*{w.strip('*')}*")[0]
            segs = respeller.segment_plan(caption)[2] if a.provider in SEGMENTED else None
            status = "" if spelled != w else ("  ⚠️ walang bigkas sa dictionary: idagdag sa pronunciation" if respeller.enabled else "")
        print(f"  {w:18} → {spelled}{status}")
        print(f"  {'':18}   🔊 \"{spoken}\"")
        if segs:
            print(f"  {'':18}      " + " | ".join(f"[{'EN' if en else 'TL'}] {s}" for en, s in segs))
        if a.dry_run:
            continue
        safe = re.sub(r"[^\w.-]+", "_", w).strip("_") or "word"
        out = out_dir / f"{safe}-{a.provider}{'-' + a.character if a.character else ''}.mp3"
        try:
            if segs:
                synthesize_segments(a.provider, segs, voice, out, cfg["tts"], vopts, ROOT / ".cache" / "pronounce-segments")
            else:
                synthesize(a.provider, spoken, voice, out, cfg["tts"], vopts)
        except TTSError as e:
            sys.exit(f"\n❌ {e}")
        print(f"  {'':18}   📁 {out.relative_to(ROOT).as_posix()}")
    if a.dry_run:
        print("\n(--dry-run) Walang ginawang audio.")
    else:
        print("\nPakinggan ang mga file. Mali pa rin? Idagdag sa \"pronunciation\" (studio.config.json o script.json), "
              'hal. {"E-LIKAS": "i-li-kas"}, tapos patakbuhin ulit.')


if __name__ == "__main__":
    main()
