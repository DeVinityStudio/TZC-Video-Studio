#!/usr/bin/env python3
"""
Ikumpara ang mga paraan para English ang tunog ng English words sa Taglish na boses.

  npm run english-test -- ["Buksan ang *VS Code* at i-install ang *Python 3*, tapos pumunta sa *Dashboard*."]
                          [--out out/pronounce/english-test] [--eleven-voice <voice_id>]

Gumagawa ng audio (lalaki = boses ni kodi, babae = boses ni pixie; "-female" sa pangalan ng file):
  A-respell.mp3               Tagalog voice + respelling ("vi-es kod", "pay-tan tri")
  B-multilingual.mp3          Isang multilingual voice (en-US ...MultilingualNeural) sa buong pangungusap, auto-detect
  B2-multilingual-split.mp3   Parehong multilingual voice, pero hiwa-hiwalay ang Tagalog at English na bahagi
  B-azure-ssml.xml            Azure SSML na may <lang xml:lang="fil-PH"> (kapag may AZURE_SPEECH_KEY: B-azure-lang.mp3)
  C-voice-switch.mp3          fil-PH voice sa Tagalog + en-PH voice sa English, pinagdugtong
  D-elevenlabs.mp3            ElevenLabs multilingual (kapag may key at voice ID; kung wala: D-elevenlabs-request.json)
  _lahat.mp3                  A, B, B2, C (lalaki) nang sunod-sunod, para madaling ikumpara
Wala sa mga ito ang default ng studio; pang-test lang.
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from xml.sax.saxutils import escape

sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio_lib import ROOT, load_config, load_env  # noqa: E402
from respell import Respeller  # noqa: E402
from tts_providers import TTSError, azure_ready, edge_save, elevenlabs_save  # noqa: E402

SENTENCE = "Buksan ang *VS Code* at i-install ang *Python 3*, tapos pumunta sa *Dashboard*."
VOICES = {
    "male": {"fil": "fil-PH-AngeloNeural", "en": "en-PH-JamesNeural", "multi": "en-US-AndrewMultilingualNeural", "who": "kodi"},
    "female": {"fil": "fil-PH-BlessicaNeural", "en": "en-PH-RosaNeural", "multi": "en-US-AvaMultilingualNeural", "who": "pixie"},
}


def ff(*args):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *args], check=True)


def trimmed_wav(text, voice, tmp: Path, name, cfg):
    """Edge TTS ng isang bahagi, tinanggalan ng katahimikan sa simula at dulo (gamit ang word timings), pantay na lakas."""
    mp3 = tmp / f"{name}.mp3"
    raw = edge_save(text, voice, mp3, cfg)
    items = (raw or {}).get("items") or []
    start = max(0.0, items[0][0] - 0.04) if items else 0.0
    end = items[-1][1] + 0.08 if items else None
    wav = tmp / f"{name}.wav"
    args = ["-i", str(mp3), "-ss", f"{start:.3f}"] + (["-to", f"{end:.3f}"] if end else [])
    ff(*args, "-af", "loudnorm=I=-18:TP=-1.5:LRA=11", "-ar", "24000", "-ac", "1", str(wav))
    return wav


def silence(tmp: Path, sec, name):
    wav = tmp / f"{name}.wav"
    ff("-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", f"{sec:.2f}", str(wav))
    return wav


def stitch(parts, out: Path, tmp: Path):
    lst = tmp / f"{out.stem}.txt"
    lst.write_text("".join(f"file '{p.as_posix()}'\n" for p in parts), encoding="utf-8")
    ff("-f", "concat", "-safe", "0", "-i", str(lst), "-ar", "24000", "-ac", "1", "-b:a", "96k", str(out))


def pause_after(text):
    t = text.rstrip()
    return 0.34 if t.endswith((".", "!", "?")) else 0.2 if t.endswith((",", ";", ":")) else 0.04


def segmented(segs, voice_for, out: Path, tmp: Path, cfg):
    parts = []
    for i, (en, text) in enumerate(segs):
        parts.append(trimmed_wav(text, voice_for(en), tmp, f"{out.stem}-{i}", cfg))
        parts.append(silence(tmp, pause_after(text), f"{out.stem}-gap{i}"))
    stitch(parts, out, tmp)


def azure_ssml(segs, voice):
    """Multilingual voice: default en-US (ayon sa docs), Tagalog na bahagi sa <lang xml:lang="fil-PH">."""
    body = " ".join(escape(text) if en else f'<lang xml:lang="fil-PH">{escape(text)}</lang>' for en, text in segs)
    return (f"<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xmlns:mstts='https://www.w3.org/2001/mstts' "
            f"xml:lang='en-US'><voice name='{voice}'>{body}</voice></speak>")


def main():
    load_env()
    ap = argparse.ArgumentParser()
    ap.add_argument("sentence", nargs="?", default=SENTENCE)
    ap.add_argument("--out", default="out/pronounce/english-test")
    ap.add_argument("--eleven-voice", default=None, help="ElevenLabs voice ID (default: voices.elevenlabs ni kodi)")
    a = ap.parse_args()

    if not shutil.which("ffmpeg"):
        sys.exit("Kailangan ang ffmpeg (tingnan ang SETUP.md).")
    cfg = load_config()["tts"]
    edge_cfg = cfg.get("edge", {})
    out_dir = ROOT / a.out
    out_dir.mkdir(parents=True, exist_ok=True)
    resp = Respeller(numbers=cfg.get("respell", {}).get("numbers"), words=cfg.get("respell", {}).get("words"),
                     pron=load_config().get("pronunciation"))
    spoken_a, _ = resp.build(a.sentence)
    segs = resp.segments(a.sentence)
    plain = a.sentence.replace("*", "")
    print(f"Pangungusap: {plain}\n")
    print(f"A  respelling:   {spoken_a}")
    print("C  mga bahagi:   " + " | ".join(f"[{'EN' if en else 'TL'}] {t}" for en, t in segs) + "\n")

    made = []
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        for gender, v in VOICES.items():
            sfx = "" if gender == "male" else "-female"
            print(f"▶ {gender} ({v['who']}): {v['fil']}, {v['en']}, {v['multi']}")
            try:
                f = out_dir / f"A-respell{sfx}.mp3"
                ff("-i", str(trimmed_wav(spoken_a, v["fil"], tmp, f"A{sfx}", edge_cfg)), "-b:a", "96k", str(f)); made.append(f)
                f = out_dir / f"B-multilingual{sfx}.mp3"
                ff("-i", str(trimmed_wav(plain, v["multi"], tmp, f"B{sfx}", edge_cfg)), "-b:a", "96k", str(f)); made.append(f)
                f = out_dir / f"B2-multilingual-split{sfx}.mp3"
                segmented(segs, lambda en: v["multi"], f, tmp, edge_cfg); made.append(f)
                f = out_dir / f"C-voice-switch{sfx}.mp3"
                segmented(segs, lambda en: v["en"] if en else v["fil"], f, tmp, edge_cfg); made.append(f)
            except TTSError as e:
                sys.exit(f"❌ {e}")

        # B (Azure): SSML <lang> — kailangan ng key
        ssml = azure_ssml(segs, VOICES["male"]["multi"])
        (out_dir / "B-azure-ssml.xml").write_text(ssml, encoding="utf-8")
        if azure_ready():
            import urllib.request
            region, key = os.environ["AZURE_SPEECH_REGION"], os.environ["AZURE_SPEECH_KEY"]
            req = urllib.request.Request(f"https://{region}.tts.speech.microsoft.com/cognitiveservices/v1", data=ssml.encode(),
                                         headers={"Ocp-Apim-Subscription-Key": key, "Content-Type": "application/ssml+xml",
                                                  "X-Microsoft-OutputFormat": "audio-24khz-96kbitrate-mono-mp3", "User-Agent": "tzc-video-studio"})
            with urllib.request.urlopen(req, timeout=120) as r:
                (out_dir / "B-azure-lang.mp3").write_bytes(r.read())
            made.append(out_dir / "B-azure-lang.mp3")
        else:
            print("ℹ️  Azure <lang>: walang AZURE_SPEECH_KEY/REGION, kaya SSML lang ang ginawa (B-azure-ssml.xml).")

        # D: ElevenLabs (orihinal na text, walang respelling)
        voice_id = a.eleven_voice
        if not voice_id:
            kodi = ROOT / "characters" / "kodi" / "character.json"
            voice_id = json.loads(kodi.read_text(encoding="utf-8")).get("voices", {}).get("elevenlabs") if kodi.exists() else None
        key = os.environ.get(cfg.get("elevenlabs", {}).get("apiKeyEnv", "ELEVENLABS_API_KEY"))
        if key and voice_id:
            f = out_dir / "D-elevenlabs.mp3"
            elevenlabs_save(plain, voice_id, f, cfg.get("elevenlabs", {})); made.append(f)
        else:
            req = {"endpoint": "POST https://api.elevenlabs.io/v1/text-to-speech/<voice_id>/with-timestamps",
                   "body": {"text": plain, "model_id": cfg.get("elevenlabs", {}).get("model", "eleven_multilingual_v2")}}
            (out_dir / "D-elevenlabs-request.json").write_text(json.dumps(req, indent=2, ensure_ascii=False), encoding="utf-8")
            print("ℹ️  ElevenLabs: walang " + ("ELEVENLABS_API_KEY" if not key else "voice ID") + " (dry-run lang: D-elevenlabs-request.json).")
            print("   Para masubukan: ilagay ang ELEVENLABS_API_KEY sa .env, tapos")
            print('   npm run english-test -- --eleven-voice <voice_id>   (voice ID mula sa ElevenLabs Voice Library mo)')

        # Lahat ng lalaki nang sunod-sunod, may maikling pagitan
        order = [out_dir / n for n in ("A-respell.mp3", "B-multilingual.mp3", "B2-multilingual-split.mp3", "C-voice-switch.mp3")]
        parts = []
        for i, f in enumerate(order):
            w = tmp / f"all{i}.wav"
            ff("-i", str(f), "-ar", "24000", "-ac", "1", str(w))
            parts += [w, silence(tmp, 0.9, f"allgap{i}")]
        stitch(parts, out_dir / "_lahat.mp3", tmp)
        made.append(out_dir / "_lahat.mp3")

    print("\n📁 " + a.out + "/")
    for f in made:
        print(f"   {f.name}")
    print("\nPakinggan at piliin ang pinakamaganda. Wala pang binago sa default ng studio.")


if __name__ == "__main__":
    main()
