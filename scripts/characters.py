#!/usr/bin/env python3
"""
Character tools.

  python3 scripts/characters.py list
  python3 scripts/characters.py preview <id|all>   → characters/<id>/preview.png (tingnan ang itsura)
  python3 scripts/characters.py new <id> --name "Maya" [--from kodi]   → bagong character (kopya ng template)

Para sa AI-generated art mula sa description/reference picture: scripts/gen_character.py
"""
import argparse, json, subprocess, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio_lib import ROOT, CHAR_DIR, load_characters, save_character, sync_character  # noqa: E402


def preview(cid, info):
    sync_character(cid, info)
    out = CHAR_DIR / cid / "preview.png"
    props = ROOT / "out" / ".props" / f"character-{cid}.json"
    props.parent.mkdir(parents=True, exist_ok=True)
    props.write_text(json.dumps({"id": cid}), encoding="utf-8")
    cli = ROOT / "node_modules" / "@remotion" / "cli" / "remotion-cli.js"
    cmd = ["node", str(cli), "still", "src/index.ts", "Character", str(out), f"--props={props}", "--log=error"]
    r = subprocess.run(cmd, cwd=ROOT)
    if r.returncode == 0:
        print(f"✅ {out.relative_to(ROOT)}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["list", "preview", "new"])
    ap.add_argument("id", nargs="?")
    ap.add_argument("--name")
    ap.add_argument("--from", dest="template", default="kodi")
    a = ap.parse_args()
    chars = load_characters()

    if a.cmd == "list":
        for cid, c in chars.items():
            art = "image" if c.get("images") else "svg"
            print(f"{cid:12} {c['name']:16} {art:6} side={c.get('side')}  {c.get('role', '')}")
    elif a.cmd == "preview":
        ids = list(chars) if a.id in (None, "all") else [a.id]
        for cid in ids:
            if cid not in chars:
                sys.exit(f"Walang character '{cid}'")
            preview(cid, chars[cid])
    elif a.cmd == "new":
        if not a.id:
            ap.error("Lagyan ng id")
        if a.id in chars:
            sys.exit(f"May character na '{a.id}'")
        base = json.loads(json.dumps(chars[a.template]))
        base["name"] = a.name or a.id.capitalize()
        base["voices"]["elevenlabs"] = ""
        base["images"] = None
        save_character(a.id, base)
        print(f"✅ characters/{a.id}/character.json: i-edit ang 'look', 'role' at 'voices'")


if __name__ == "__main__":
    main()
