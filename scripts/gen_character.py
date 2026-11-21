#!/usr/bin/env python3
"""
Gumawa ng chibi character art (idle / talk / blink PNG) mula sa description at/o reference picture.

  # AI-generated (kailangan ng API key; tingnan ang studio.config.json → imageGen)
  python3 scripts/gen_character.py maya --name "Maya" --describe "babaeng estudyante, maikling itim na buhok, salamin, naka-hoodie na dilaw" [--ref path/to/pic.jpg ...] [--provider openai|gemini] [--side right]

  # Sariling drawings (na-drawing mo o galing sa ibang AI tool): tatanggalin ang background at ia-align
  python3 scripts/gen_character.py maya --import idle.png talk.png [blink.png]

  # Tingnan lang ang prompts nang hindi gumagastos
  python3 scripts/gen_character.py maya --describe "..." --dry-run

  # Poses (Style 2.0): gawa mula sa iisang base image para pare-pareho ang itsura
  python3 scripts/gen_character.py maya --describe "..." --poses point,thumbs-up,think   (kasama ang bagong character)
  python3 scripts/gen_character.py maya --poses all --poses-only                          (dagdag sa existing na AI character)
  python3 scripts/gen_character.py maya --pose point --import point.png point-talk.png   (sariling drawing ng isang pose)

Output: characters/<id>/idle.png, talk.png, blink.png (+ poses/<pose>-idle.png, poses/<pose>-talk.png) + character.json
Tapos: npm run character -- preview <id>
"""
import argparse, base64, json, mimetypes, os, sys, urllib.request, urllib.error, uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio_lib import ROOT, CHAR_DIR, load_env, load_config, load_characters, save_character  # noqa: E402

POSES = {
    "idle": "mouth closed with a gentle smile, eyes open, looking at the viewer",
    "talk": "EXACT same character, same pose, same framing and same background, but the mouth is OPEN as if talking. Change nothing else",
    "blink": "EXACT same character, same pose, same framing and same background, but both eyes are CLOSED (blinking), mouth closed. Change nothing else",
}

# Poses: edit of the idle image, so the character stays the same. See src/poses.ts for the pose names.
POSE_PROMPTS = {
    "point": "pointing up and to the side with the index finger, as if showing something on a screen next to them",
    "thumbs-up": "giving a thumbs-up with one hand, smiling",
    "think": "thinking pose, one hand touching the chin, looking slightly up",
    "explain": "explaining, both hands open with palms up at waist level",
    "wave": "waving hello with one raised open hand",
    "hold": "holding a small tablet in front of the chest with both hands",
}
POSE_EDIT = "EXACT same character, same art style, same colours, same framing and same plain background, but now {what}. Mouth closed. Change nothing else"
POSE_TALK = "EXACT same character, same pose, same framing and same background, but the mouth is OPEN as if talking. Change nothing else"


# ---------------- background removal / alignment (Pillow) ----------------
def remove_bg(img, tol=48):
    """Flood-fill from the borders: pixels similar to the border colour become transparent."""
    from PIL import Image
    from collections import deque
    img = img.convert("RGBA")
    w, h = img.size
    px = img.load()
    if all(px[x, y][3] < 10 for x, y in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]):
        return img  # already transparent
    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    ref = [px[0, 0], px[w - 1, 0], px[0, h - 1], px[w - 1, h - 1]]
    def close(c):
        return any(abs(c[0] - r[0]) + abs(c[1] - r[1]) + abs(c[2] - r[2]) < tol * 3 for r in ref)
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i]:
            continue
        seen[i] = 1
        c = px[x, y]
        if not close(c):
            continue
        px[x, y] = (c[0], c[1], c[2], 0)
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))
    return img


def align_and_save(images: dict, out_dir: Path):
    """Same canvas for every pose, cropped to the union bounding box, so the character doesn't jump."""
    from PIL import Image
    size = max((im.size for im in images.values()), key=lambda s: s[0] * s[1])
    ims = {k: (im if im.size == size else im.resize(size)) for k, im in images.items()}
    box = None
    for im in ims.values():
        b = im.getbbox()
        if b:
            box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
    out_dir.mkdir(parents=True, exist_ok=True)
    saved = {}
    side = None
    for k, im in ims.items():
        im = im.crop(box) if box else im
        # square canvas (same for every image, including poses), character anchored to the bottom
        side = side or max(im.size)
        canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
        canvas.paste(im, ((side - im.width) // 2, side - im.height), im)
        name = f"poses/{k.replace('/', '-')}.png" if "/" in k else f"{k}.png"  # "point/talk" → poses/point-talk.png
        (out_dir / name).parent.mkdir(parents=True, exist_ok=True)
        canvas.save(out_dir / name)
        saved[k] = name
    return saved


def nest_poses(saved: dict):
    """{"idle": ..., "point/idle": ...} → {"idle": ..., "poses": {"point": {"idle": ...}}}"""
    out = {k: v for k, v in saved.items() if "/" not in k}
    poses = {}
    for k, v in saved.items():
        if "/" in k:
            pose, variant = k.split("/", 1)
            poses.setdefault(pose, {})[variant] = v
    if poses:
        out["poses"] = poses
    return out


def parse_poses(value):
    if not value:
        return []
    names = list(POSE_PROMPTS) if value == "all" else [x.strip() for x in value.split(",") if x.strip()]
    bad = [x for x in names if x not in POSE_PROMPTS]
    if bad:
        sys.exit(f"Hindi kilalang pose: {', '.join(bad)}. Puwede: {', '.join(POSE_PROMPTS)} o all")
    return names


# ---------------- providers ----------------
def _post(url, data, headers):
    req = urllib.request.Request(url, data=data, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        sys.exit(f"API error {e.code}: {e.read().decode(errors='ignore')[:500]}")


def _multipart(fields, files):
    boundary = uuid.uuid4().hex
    body = b""
    for k, v in fields.items():
        body += f"--{boundary}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode()
    for field, name, data in files:
        mime = mimetypes.guess_type(name)[0] or "image/png"
        body += f"--{boundary}\r\nContent-Disposition: form-data; name=\"{field}\"; filename=\"{name}\"\r\nContent-Type: {mime}\r\n\r\n".encode() + data + b"\r\n"
    body += f"--{boundary}--\r\n".encode()
    return body, f"multipart/form-data; boundary={boundary}"


def openai_image(prompt, refs, cfg):
    key = os.environ.get(cfg.get("apiKeyEnv", "OPENAI_API_KEY")) or sys.exit("Walang OPENAI_API_KEY sa .env")
    common = {"model": cfg.get("model", "gpt-image-1"), "prompt": prompt, "size": "1024x1024",
              "background": "transparent", "quality": cfg.get("quality", "medium")}
    if refs:
        body, ctype = _multipart(common, [("image[]", Path(n).name, d) for n, d in refs])
        res = _post("https://api.openai.com/v1/images/edits", body, {"Authorization": f"Bearer {key}", "Content-Type": ctype})
    else:
        res = _post("https://api.openai.com/v1/images/generations", json.dumps({**common, "n": 1}).encode(),
                    {"Authorization": f"Bearer {key}", "Content-Type": "application/json"})
    return base64.b64decode(res["data"][0]["b64_json"])


def gemini_image(prompt, refs, cfg):
    key = os.environ.get(cfg.get("apiKeyEnv", "GEMINI_API_KEY")) or sys.exit("Walang GEMINI_API_KEY sa .env")
    parts = [{"text": prompt + ". Plain solid pure white background, no shadows on the background."}]
    for name, data in refs:
        parts.append({"inline_data": {"mime_type": mimetypes.guess_type(name)[0] or "image/png", "data": base64.b64encode(data).decode()}})
    body = {"contents": [{"parts": parts}], "generationConfig": {"responseModalities": ["TEXT", "IMAGE"]}}
    model = cfg.get("model", "gemini-2.5-flash-image")
    res = _post(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent", json.dumps(body).encode(),
                {"x-goog-api-key": key, "Content-Type": "application/json"})
    for part in res.get("candidates", [{}])[0].get("content", {}).get("parts", []):
        blob = part.get("inlineData") or part.get("inline_data")
        if blob:
            return base64.b64decode(blob["data"])
    sys.exit(f"Walang image sa sagot ng Gemini: {json.dumps(res)[:400]}")


def main():
    load_env()
    ap = argparse.ArgumentParser()
    ap.add_argument("id")
    ap.add_argument("--name")
    ap.add_argument("--role", default="")
    ap.add_argument("--describe", default="")
    ap.add_argument("--ref", nargs="*", default=[])
    ap.add_argument("--provider")
    ap.add_argument("--side", choices=["left", "right"])
    ap.add_argument("--import", dest="imports", nargs="*")
    ap.add_argument("--poses", default="", help="point,thumbs-up,think,explain,wave,hold o all (AI; may bayad bawat image)")
    ap.add_argument("--poses-only", action="store_true", help="gamitin ang existing idle.png bilang base; poses lang ang gagawin")
    ap.add_argument("--pose", help="kasama ng --import: ang mga image ay para sa pose na ito (idle [talk])")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    pose_names = parse_poses(a.poses)

    try:
        from PIL import Image
    except ImportError:
        sys.exit("Kulang ang Pillow. I-install:  pip install Pillow")
    import io

    cfg = load_config()
    ig = cfg.get("imageGen", {})
    chars = load_characters()
    out_dir = CHAR_DIR / a.id

    def existing_images():
        """Ang kasalukuyang art ng character (para ma-align kasama ng bagong poses)."""
        imgs = (chars.get(a.id) or {}).get("images") or {}
        found = {}
        for k in ("idle", "talk", "blink"):
            if imgs.get(k) and (out_dir / imgs[k]).exists() and imgs[k].lower().endswith(".png"):
                found[k] = Image.open(out_dir / imgs[k]).convert("RGBA")
        for pose, s in (imgs.get("poses") or {}).items():
            for k, rel in (s or {}).items():
                if rel and (out_dir / rel).exists() and rel.lower().endswith(".png"):
                    found[f"{pose}/{k}"] = Image.open(out_dir / rel).convert("RGBA")
        return found

    if a.imports and a.pose:
        if a.pose not in POSE_PROMPTS:
            sys.exit(f"Hindi kilalang pose: {a.pose}. Puwede: {', '.join(POSE_PROMPTS)}")
        images = existing_images()
        if "idle" not in images:
            sys.exit(f"Walang base PNG ang {a.id} (idle.png). I-import muna: npm run gen-character -- {a.id} --import idle.png talk.png blink.png")
        for k, pth in zip(["idle", "talk"], a.imports):
            images[f"{a.pose}/{k}"] = remove_bg(Image.open(pth))
    elif a.imports:
        keys = ["idle", "talk", "blink"][: len(a.imports)]
        images = {k: remove_bg(Image.open(p)) for k, p in zip(keys, a.imports)}
    else:
        provider = a.provider or ig.get("provider", "none")
        if provider == "none" and not a.dry_run:
            sys.exit("imageGen.provider ay 'none'. Gumamit ng --provider openai|gemini, o gumawa ng SVG character (create-character skill).")
        style = ig.get("style", "cute chibi anime style")
        base = f"A single original chibi character, {style}. Character: {a.describe or 'friendly Filipino student'}."
        if a.ref:
            base += " Use the attached reference image(s) for the character's look (hair, colours, clothes, accessories), redrawn in the chibi style above. Do not copy any existing copyrighted character."
        prompts = {k: f"{base} {v}." for k, v in POSES.items()}
        for pn in pose_names:
            prompts[f"{pn}/idle"] = f"{base} {POSE_EDIT.format(what=POSE_PROMPTS[pn])}."
            prompts[f"{pn}/talk"] = f"{base} {POSE_TALK}."
        if a.poses_only:
            prompts = {k: v for k, v in prompts.items() if "/" in k}
        if a.dry_run:
            print(json.dumps(prompts, indent=2, ensure_ascii=False))
            print(f"\n(--dry-run) {len(prompts)} image(s) ang gagawin. May bayad ang bawat isa sa {provider}. Walang API call.")
            return
        refs = [(p, Path(p).read_bytes()) for p in a.ref]
        gen = openai_image if provider == "openai" else gemini_image
        pcfg = ig.get(provider, {})
        if a.poses_only:
            images = existing_images()
            base_file = out_dir / ((chars.get(a.id) or {}).get("images") or {}).get("idle", "idle.png")
            if "idle" not in images or not base_file.exists():
                sys.exit(f"Walang idle.png ang {a.id}. Gumawa muna ng character (walang --poses-only).")
            idle_png = base_file.read_bytes()
        else:
            images = {}
            print("🎨 idle..."); idle_png = gen(prompts["idle"], refs, pcfg)
            images["idle"] = remove_bg(Image.open(io.BytesIO(idle_png)))
            for pose in ("talk", "blink"):
                print(f"🎨 {pose}...")
                png = gen(prompts[pose], [("idle.png", idle_png)], pcfg)  # edit the idle image → consistent look
                images[pose] = remove_bg(Image.open(io.BytesIO(png)))
        for pn in pose_names:  # each pose is an edit of the base idle image; its talk frame an edit of the pose
            print(f"🎨 pose {pn}...")
            pose_png = gen(prompts[f"{pn}/idle"], [("idle.png", idle_png)], pcfg)
            images[f"{pn}/idle"] = remove_bg(Image.open(io.BytesIO(pose_png)))
            print(f"🎨 pose {pn} (talk)...")
            talk_png = gen(prompts[f"{pn}/talk"], [(f"{pn}.png", pose_png)], pcfg)
            images[f"{pn}/talk"] = remove_bg(Image.open(io.BytesIO(talk_png)))

    saved = nest_poses(align_and_save(images, out_dir))
    info = chars.get(a.id) or json.loads(json.dumps(chars.get("kodi", {})))
    info.update({"name": a.name or info.get("name") or a.id.capitalize(), "images": saved})
    if a.role:
        info["role"] = a.role
    if a.side:
        info["side"] = a.side
    if a.id not in chars:
        info.setdefault("voices", {})["elevenlabs"] = ""
        info["role"] = a.role or a.describe
    save_character(a.id, info)
    files = [v for k, v in saved.items() if k != "poses"] + [f for s in saved.get("poses", {}).values() for f in s.values()]
    print(f"✅ characters/{a.id}/: {', '.join(files)}\n   Tingnan:  npm run character -- preview {a.id}")


if __name__ == "__main__":
    main()
