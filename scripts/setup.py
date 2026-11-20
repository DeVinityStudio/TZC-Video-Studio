#!/usr/bin/env python3
"""
Interactive setup wizard:  npm run setup
Pipiliin mo dito: video format, TTS provider, at kung anong boses ang gagamitin
ng bawat character (library voice o SARILI mong boses via ElevenLabs).
Lahat ng sagot ay naka-save sa studio.config.json (puwede mong i-edit mano-mano ulit).
"""
import json, os, subprocess, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio_lib import ROOT, CONFIG, load_characters, save_character, load_env, set_env_key  # noqa: E402

EDGE_VOICES = [
    ("fil-PH-AngeloNeural", "Tagalog, lalaki"),
    ("fil-PH-BlessicaNeural", "Tagalog, babae"),
    ("en-PH-JamesNeural", "Filipino-English accent, lalaki"),
    ("en-PH-RosaNeural", "Filipino-English accent, babae"),
]


def ask(q, options=None, default=None):
    if options:
        print(f"\n{q}")
        for i, (val, desc) in enumerate(options, 1):
            mark = " (default)" if val == default else ""
            print(f"  {i}. {desc}{mark}")
        while True:
            a = input("  Piliin ang number: ").strip()
            if not a and default is not None:
                return default
            if a.isdigit() and 1 <= int(a) <= len(options):
                return options[int(a) - 1][0]
    a = input(f"\n{q}" + (f" [{default}]" if default else "") + ": ").strip()
    return a or default


def main():
    load_env()
    cfg = json.loads(CONFIG.read_text(encoding="utf-8"))
    print("🎬  VIDEO STUDIO SETUP\n" + "=" * 40)

    cfg["video"]["defaultFormat"] = ask("Default na video format?", [
        ("vertical", "Vertical 9:16 (TikTok / Reels / Shorts)"),
        ("horizontal", "Horizontal 16:9 (YouTube / presentation)"),
    ], cfg["video"].get("defaultFormat", "vertical"))

    provider = ask("Anong TTS (voice over) ang gagamitin?", [
        ("auto", "AUTO: libre (Edge) muna, automatic na ElevenLabs kapag may API key at voice IDs"),
        ("edge", "Edge TTS: LIBRE, natural na Tagalog voices (kailangan ng internet)"),
        ("gtts", "Google TTS: LIBRE, medyo robotic, backup option"),
        ("elevenlabs", "ElevenLabs: BAYAD, pinaka-natural, puwede ang SARILI MONG BOSES"),
    ], cfg["tts"].get("provider", "auto"))
    cfg["tts"]["provider"] = provider

    if provider in ("auto", "elevenlabs") and not os.environ.get("ELEVENLABS_API_KEY"):
        key = ask("ElevenLabs API key (Enter para skip muna)", default="")
        if key:
            set_env_key("ELEVENLABS_API_KEY", key)
            print("  ✓ Naka-save sa .env (huwag itong i-commit o i-share)")

    img = ask("Character art: paano gagawin ang chibi characters?", [
        ("none", "SVG drawing (gawa ng AI agent o ng studio): LIBRE"),
        ("openai", "AI image (OpenAI): may bayad, kailangan ng OPENAI_API_KEY"),
        ("gemini", "AI image (Google Gemini): may bayad o free tier, kailangan ng GEMINI_API_KEY"),
    ], cfg.get("imageGen", {}).get("provider", "none"))
    cfg.setdefault("imageGen", {})["provider"] = img
    if img != "none":
        env_name = "OPENAI_API_KEY" if img == "openai" else "GEMINI_API_KEY"
        if not os.environ.get(env_name):
            key = ask(f"{env_name} (Enter para skip muna)", default="")
            if key:
                set_env_key(env_name, key)
                print("  ✓ Naka-save sa .env (huwag itong i-commit o i-share)")

    chars = load_characters()
    for cid, ch in chars.items():
        print(f"\n--- Character: {ch['name']} ({cid}) ---")
        ch["name"] = ask("Pangalan sa video", default=ch["name"])
        ch["voices"]["edge"] = ask(f"Libreng boses (Edge) para kay {ch['name']}?",
                                   [(v, f"{v}: {d}") for v, d in EDGE_VOICES], ch["voices"].get("edge"))
        if provider in ("auto", "elevenlabs"):
            src = ask(f"ElevenLabs boses para kay {ch['name']}?", [
                ("own", "SARILI KONG BOSES (i-clone mula sa recordings ko)"),
                ("library", "Boses mula sa ElevenLabs Voice Library (may voice ID ako)"),
                ("skip", "Mamaya na lang"),
            ], "skip")
            if src == "own":
                ch["voiceSource"] = "own"
                folder = ROOT / "voice-samples" / cid
                folder.mkdir(parents=True, exist_ok=True)
                print(f"  → Ilagay ang recordings mo (1-3 min) sa: voice-samples/{cid}/")
                print(f"  → Tapos patakbuhin:  npm run clone-voice -- {cid}")
                if any(folder.iterdir()) and ask("  May files na. I-clone na ngayon? (y/n)", default="n").lower() == "y":
                    save_character(cid, ch)
                    subprocess.run([sys.executable, str(ROOT / "scripts" / "clone_voice.py"), cid])
                    ch = load_characters()[cid]
            elif src == "library":
                vid = ask("  ElevenLabs voice ID (makikita sa website, o  npm run clone-voice -- --list)", default=ch["voices"].get("elevenlabs", ""))
                ch["voices"]["elevenlabs"] = vid
                ch["voiceSource"] = "library"
        save_character(cid, ch)

    CONFIG.write_text(json.dumps(cfg, indent=2, ensure_ascii=False), encoding="utf-8")
    print("\n✅ Setup saved sa studio.config.json at characters/")
    print("Susunod: buksan ang AI agent mo dito sa folder (Claude Code, Codex, at iba pa; tingnan ang docs/AI-AGENTS.md) at sabihin, halimbawa:")
    print('   "Gawa tayo ng video tungkol sa <system/topic mo>"')


if __name__ == "__main__":
    main()
