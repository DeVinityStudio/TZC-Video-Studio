---
name: render-video
description: Pag-render at pag-preview ng video (Remotion). Use when the user wants to render, preview, export, or fix a rendering problem.
---
<!-- GENERATED mula sa .claude/skills/render-video/SKILL.md ng "npm run sync-skills". Huwag i-edit dito: i-edit ang .claude/skills/render-video/SKILL.md, tapos patakbuhin ang npm run sync-skills. -->

# Render

```bash
npm run studio                       # live preview sa browser (Remotion Studio), puwedeng i-scrub
npm run render -- <slug> --preview   # half-res, mabilis
npm run render -- <slug>             # final → out/<slug>.mp4
npm run make -- <slug>               # voice + render sa isang command
```
Sa Studio, palitan ang `project` prop sa right panel para makita ang ibang project.

## Test clip (para i-check ang camera, click, at sound bago ang full render)
```bash
npx remotion render src/index.ts Video out/test-clip.mp4 --frames=4800-5300 --props=out/.props/<slug>.json
```
(O `npm run render -- <slug> --preview` para sa buong video sa half-res.)

## Still frames (para i-check ang layout)
```bash
npm run still -- <slug> auto        # o: npm run still -- <slug> 120 480 900
```

## YouTube thumbnail
```bash
npm run thumbnail -- <slug>         # → out/<slug>-thumbnail.png (1280x720)
```
Ginagamit ang characters at theme ng project (kailangan muna ang `npm run voice -- <slug>`). Text options sa `projects/<slug>/thumbnail.json` (lahat optional):
```json
{"title": "SETUP
TUTORIAL", "brand": "TZC Video Studio", "terminal": ["> node scripts/bootstrap.mjs", "✅ Kumpleto na!"], "left": "kodi", "right": "isko", "bubble": "Ang dali pala!"}
```
Puwedeng gamitin ang eksena ng project bilang background ng characters: ilagay ang `"background"` (project asset path, hal. `"assets/bg-cityhall.svg"`, o buong `"projects/<slug>/files/..."` path). May dark scrim ito para readable pa rin ang title:
```json
{"title": "E-LIKAS
EVACUATION", "background": "assets/bg-cityhall.svg", "left": "bok", "right": "nok", "bubble": "Isang system!"}
```
TINGNAN ang PNG bago ibigay: siguraduhing hindi natatakpan ng characters o ng `bubble` ang title. Kapag mahaba ang title, huwag nang gamitin ang `bubble`.

## Troubleshooting
- **Bago ang lahat**: `npm run validate -- <slug>`. Karamihan ng render errors (walang file, maling visual type, sirang JSON) ay nahuhuli nito nang may malinaw na mensahe.
- **"Walang timeline"**: patakbuhin muna ang `npm run voice -- <slug>`.
- **Browser download fails / offline**: `export REMOTION_BROWSER=/path/to/chrome` (anumang Chrome o Chromium).
- **Mabagal**: idagdag ang `--concurrency=50%`, o gamitin ang `--preview` habang nag-e-edit.
- **Walang zoom sa highlight**: masyadong malapad ang highlight (hal. buong row). Paliitin ang `w` sa mismong label o button.
- **Sobrang lakas o hina ng sound effects**: `"sfxVolume": 0.5` sa script.json, o `"sfx": false` para i-off. Para gawin ulit ang SFX files: `node scripts/make_sfx.mjs`.
- **Mali ang puwesto ng highlight**: i-adjust ang `x,y,w,h` (fractions) sa script.json. Hindi kailangang mag-voice ulit, i-rerun lang ang `npm run voice` (naka-cache ang audio) para ma-update ang timeline.
