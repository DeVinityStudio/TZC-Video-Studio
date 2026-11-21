"""Shared helpers for the studio scripts."""
import json, os, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
CHAR_DIR = ROOT / "characters"
CONFIG = ROOT / "studio.config.json"


def load_env():
    env = ROOT / ".env"
    if env.exists():
        for line in env.read_text(encoding="utf-8").splitlines():
            if "=" in line and not line.strip().startswith("#"):
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def set_env_key(name, value):
    """Isulat ang NAME=value sa .env: papalitan ang dating linya kung meron, kung wala idadagdag. Hindi ginagalaw ang ibang keys."""
    env = ROOT / ".env"
    lines = env.read_text(encoding="utf-8").splitlines() if env.exists() else []
    out, found = [], False
    for line in lines:
        if not line.strip().startswith("#") and line.split("=", 1)[0].strip() == name:
            if not found:
                out.append(f"{name}={value}")
            found = True
        else:
            out.append(line)
    if not found:
        out.append(f"{name}={value}")
    env.write_text("\n".join(out) + "\n", encoding="utf-8")
    os.environ[name] = value


def load_config():
    return json.loads(CONFIG.read_text(encoding="utf-8"))


def save_json(path: Path, data):
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")


def load_characters():
    """Character library: characters/<id>/character.json"""
    chars = {}
    for f in sorted(CHAR_DIR.glob("*/character.json")):
        chars[f.parent.name] = json.loads(f.read_text(encoding="utf-8"))
    return chars


def save_character(cid, data):
    (CHAR_DIR / cid).mkdir(parents=True, exist_ok=True)
    save_json(CHAR_DIR / cid / "character.json", data)


def sync_character(cid, info):
    """Copy a character's art into public/ so the video engine can load it.
    Returns the info dict with image paths rewritten relative to public/."""
    out = dict(info)
    dst = PUBLIC / "characters" / cid
    dst.mkdir(parents=True, exist_ok=True)
    imgs = info.get("images") or None

    def copy_set(d):  # {"idle": "idle.png", "talk": ..., "blink": ...} → paths in public/
        res = {}
        for k, rel in d.items():
            if not rel or not isinstance(rel, str) or k.startswith("_"):
                continue
            src = CHAR_DIR / cid / rel
            if not src.exists():
                raise SystemExit(f"Walang file: characters/{cid}/{rel}")
            shutil.copy2(src, dst / src.name)
            res[k] = f"characters/{cid}/{src.name}"
        return res

    if imgs:
        new = copy_set(imgs)
        # optional poses: "images": {"idle": ..., "poses": {"point": {"idle": "point.png", "talk": "point-talk.png"}}}
        if isinstance(imgs.get("poses"), dict):
            poses = {name: copy_set(s) for name, s in imgs["poses"].items() if isinstance(s, dict)}
            if poses:
                new["poses"] = poses
        out["images"] = new or None
    save_json(dst / "character.json", out)
    return out
