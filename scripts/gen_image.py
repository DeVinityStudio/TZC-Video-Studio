#!/usr/bin/env python3
"""
AI images para sa video (MAY BAYAD): product photos, logo, at backgrounds mula sa prompt.

  npm run gen-image -- <slug> <pangalan> --kind product --prompt "pandesal sa bilao" --dry-run
  npm run gen-image -- <slug> <pangalan> --kind background --prompt "harap ng maliit na panaderya" --yes

  --kind      product | logo | background
  --style     illustration (default, tugma sa chibi style) | photo (mukhang totoo; tingnan ang paalala)
  --provider  openai | gemini (default: imageGen.provider sa studio.config.json)
  --format    vertical | horizontal (para sa background; default: video.defaultFormat)
  --dry-run   ipakita lang ang prompt at settings; WALANG bayad, walang API call
  --yes       huwag nang magtanong (gamitin lang kapag pumayag na ang user sa bayad)

Output: projects/<slug>/assets/<pangalan>.png
LIBRE na alternatibo: hayaang mag-drawing ang AI agent ng SVG (tingnan ang write-taglish-script skill).
"""
import argparse, base64, io, json, os, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio_lib import ROOT, load_env, load_config  # noqa: E402
from gen_character import _post, gemini_image, remove_bg  # noqa: E402

STYLE = {
    "illustration": "cute flat cartoon illustration for a chibi explainer video: clean thick dark-brown outlines, flat cel shading, "
                    "soft warm colors, simple shapes, friendly look",
    "photo": "realistic photo, soft natural lighting, appetizing and clean, shallow depth of field",
}
KIND = {
    "product": "a single product, centered, whole item visible, nothing else in the frame, no text, no logo, no hands, "
               "isolated on a transparent background",
    "logo": "a simple round badge logo for a small business, flat vector style, centered, few colors, readable at small size, "
            "isolated on a transparent background. If there is text, keep it short and spelled exactly",
    "background": "a full scene background with no people and no text, the center area kept calm and uncluttered "
                  "(characters and captions will be placed on top), edge to edge, no border",
}


def build_prompt(kind, style, subject, fmt):
    shape = ""
    if kind == "background":
        shape = " Tall portrait composition (9:16)." if fmt == "vertical" else " Wide landscape composition (16:9)."
    return f"{subject}. {KIND[kind]}. Style: {STYLE[style]}.{shape}"


def openai_generate(prompt, cfg, size, transparent):
    key = os.environ.get(cfg.get("apiKeyEnv", "OPENAI_API_KEY")) or sys.exit("Walang OPENAI_API_KEY sa .env")
    body = {"model": cfg.get("model", "gpt-image-1"), "prompt": prompt, "size": size, "n": 1, "quality": cfg.get("quality", "medium")}
    if transparent:
        body["background"] = "transparent"
    res = _post("https://api.openai.com/v1/images/generations", json.dumps(body).encode(),
                {"Authorization": f"Bearer {key}", "Content-Type": "application/json"})
    return base64.b64decode(res["data"][0]["b64_json"])


def main():
    load_env()
    ap = argparse.ArgumentParser(description="AI images (may bayad) para sa video")
    ap.add_argument("slug")
    ap.add_argument("name", help="pangalan ng file, hal. pandesal → assets/pandesal.png")
    ap.add_argument("--kind", required=True, choices=list(KIND))
    ap.add_argument("--prompt", required=True, help="ano ang ilalarawan, hal. 'pandesal sa bilao'")
    ap.add_argument("--style", default="illustration", choices=list(STYLE))
    ap.add_argument("--provider", choices=["openai", "gemini"])
    ap.add_argument("--format", choices=["vertical", "horizontal"])
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--yes", action="store_true")
    a = ap.parse_args()

    cfg_all = load_config()
    img_cfg = cfg_all.get("imageGen", {})
    provider = a.provider or img_cfg.get("provider", "none")
    if provider not in ("openai", "gemini"):
        sys.exit("Walang AI image provider. Idagdag ang --provider openai|gemini, o i-set ang imageGen.provider sa studio.config.json.\n"
                 "Libre na alternatibo: SVG drawings ng AI agent, o ang ready-made SVGs sa projects/sample-bakery-ad/assets/.")
    cfg = img_cfg.get(provider, {})
    fmt = a.format or cfg_all.get("video", {}).get("defaultFormat", "vertical")
    proj = ROOT / "projects" / a.slug
    if not proj.exists():
        sys.exit(f"Walang projects/{a.slug}. Gumawa muna: npm run new-project -- {a.slug}")
    out = proj / "assets" / f"{a.name}.png"
    transparent = a.kind in ("product", "logo")
    size = "1024x1024" if a.kind != "background" else ("1024x1536" if fmt == "vertical" else "1536x1024")
    prompt = build_prompt(a.kind, a.style, a.prompt, fmt)

    print("🖼️  AI image (MAY BAYAD kada image; tingnan ang pricing ng provider)")
    print(f"   Provider: {provider} ({cfg.get('model', 'default model')})   Size: {size if provider == 'openai' else 'ayon sa prompt'}")
    print(f"   Output:   {out.relative_to(ROOT)}")
    print(f"   Prompt:   {prompt}")
    if a.style == "photo":
        print("\n   ⚠️  'photo' style: para sa TOTOONG negosyo, mas mabuti ang totoong litrato ng produkto. Huwag gumamit ng AI photo\n"
              "      na mukhang totoo pero iba sa tunay na produkto (puwedeng makapanlinlang sa customer).")
    if a.dry_run:
        print("\n   --dry-run: walang API call at walang bayad.")
        return
    if not a.yes:
        if not sys.stdin.isatty():
            sys.exit("\n   Kailangan ng pahintulot ng user bago gumastos. Patakbuhin ulit na may --yes kapag pumayag na ang user.")
        try:
            answer = input("\n   May bayad ito. Ituloy? (y/N) ").strip().lower()
        except EOFError:  # walang makakasagot (hal. NUL sa Windows, na nagmumukhang terminal)
            answer = ""
        if answer not in ("y", "yes", "oo"):
            sys.exit("   Hindi itinuloy. (Kapag pumayag na ang user sa bayad: idagdag ang --yes)")

    if provider == "openai":
        data = openai_generate(prompt, cfg, size, transparent)
    else:
        data = gemini_image(prompt, [], cfg)
    from PIL import Image
    img = Image.open(io.BytesIO(data))
    if transparent:
        img = remove_bg(img)  # Gemini returns a plain background; OpenAI is already transparent
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out)
    print(f"✅ {out.relative_to(ROOT)}  ({img.size[0]}x{img.size[1]})\n   TINGNAN muna bago gamitin sa video.")


if __name__ == "__main__":
    main()
