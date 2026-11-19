#!/usr/bin/env python3
"""
Gawing voice over ang SARILI mong boses gamit ang ElevenLabs Instant Voice Clone.

  python3 scripts/clone_voice.py <character-id> [--name "My Voice"]
      → ina-upload ang voice-samples/<character-id>/*  sa ElevenLabs,
        tapos isinusulat ang bagong voice_id sa characters/<id>/character.json
  python3 scripts/clone_voice.py --list
      → ipinapakita ang mga voice sa ElevenLabs account mo (library + clones)
  python3 scripts/clone_voice.py <character-id> --use <voice_id>
      → gamitin ang existing voice (hindi sariling boses) para sa character

Kailangan: ELEVENLABS_API_KEY sa .env (ang voice cloning ay nasa paid plan ng ElevenLabs).
"""
import argparse, json, mimetypes, os, sys, urllib.request, urllib.error, uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio_lib import ROOT, load_env, load_characters, save_character  # noqa: E402

API = "https://api.elevenlabs.io/v1"


def key():
    k = os.environ.get("ELEVENLABS_API_KEY")
    if not k:
        sys.exit("Walang ELEVENLABS_API_KEY. Kopyahin ang .env.example → .env at ilagay ang key mo.")
    return k


def call(req):
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs error {e.code}: {e.read().decode(errors='ignore')[:400]}")


def multipart(fields, files):
    boundary = uuid.uuid4().hex
    body = b""
    for k, v in fields.items():
        body += f"--{boundary}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode()
    for p in files:
        mime = mimetypes.guess_type(p.name)[0] or "application/octet-stream"
        body += f"--{boundary}\r\nContent-Disposition: form-data; name=\"files\"; filename=\"{p.name}\"\r\nContent-Type: {mime}\r\n\r\n".encode()
        body += p.read_bytes() + b"\r\n"
    body += f"--{boundary}--\r\n".encode()
    return body, f"multipart/form-data; boundary={boundary}"


def set_voice(char, voice_id, source):
    chars = load_characters()
    if char not in chars:
        sys.exit(f"Walang character '{char}' sa characters/")
    chars[char].setdefault("voices", {})["elevenlabs"] = voice_id
    chars[char]["voiceSource"] = source
    save_character(char, chars[char])
    print(f"✅ {char} → ElevenLabs voice {voice_id} ({source}). Naka-save sa characters/{char}/character.json")


def main():
    load_env()
    ap = argparse.ArgumentParser()
    ap.add_argument("character", nargs="?")
    ap.add_argument("--name")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--use")
    a = ap.parse_args()

    if a.list:
        data = call(urllib.request.Request(f"{API}/voices", headers={"xi-api-key": key()}))
        for v in data.get("voices", []):
            print(f"{v['voice_id']}  {v.get('category', ''):10}  {v['name']}")
        return
    if not a.character:
        ap.error("Lagyan ng character id, hal. kodi")
    if a.use:
        set_voice(a.character, a.use, "library")
        return

    folder = ROOT / "voice-samples" / a.character
    files = sorted(p for p in folder.glob("*") if p.suffix.lower() in (".mp3", ".wav", ".m4a", ".ogg", ".flac", ".webm"))
    if not files:
        sys.exit(f"Walang audio sa {folder}. Tingnan ang voice-samples/README.md")
    print(f"⬆  Ina-upload ang {len(files)} sample(s) sa ElevenLabs...")
    body, ctype = multipart(
        {"name": a.name or f"video-studio-{a.character}", "description": "Cloned for video-studio voice over", "remove_background_noise": "true"},
        files,
    )
    req = urllib.request.Request(f"{API}/voices/add", data=body, method="POST", headers={"xi-api-key": key(), "Content-Type": ctype})
    res = call(req)
    set_voice(a.character, res["voice_id"], "own")
    print("Tip: gawing 'elevenlabs' o 'auto' ang tts.provider, tapos  npm run voice -- <project> --force")


if __name__ == "__main__":
    main()
