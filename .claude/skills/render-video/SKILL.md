---
name: render-video
description: Pag-render at pag-preview ng video (Remotion). Use when the user wants to render, preview, export, or fix a rendering problem.
---

# Render

```bash
npm run studio                       # live preview sa browser (Remotion Studio), puwedeng i-scrub
npm run render -- <slug> --preview   # half-res, mabilis
npm run render -- <slug>             # final → out/<slug>.mp4
npm run make -- <slug>               # voice + render sa isang command
```
Sa Studio, palitan ang `project` prop sa right panel para makita ang ibang project.

## Still frames (para i-check ang layout)
```bash
npm run still -- <slug> auto        # o: npm run still -- <slug> 120 480 900
```

## Troubleshooting
- **"Walang timeline"**: patakbuhin muna ang `npm run voice -- <slug>`.
- **Browser download fails / offline**: `export REMOTION_BROWSER=/path/to/chrome` (anumang Chrome o Chromium).
- **Mabagal**: idagdag ang `--concurrency=50%`, o gamitin ang `--preview` habang nag-e-edit.
- **Mali ang puwesto ng highlight**: i-adjust ang `x,y,w,h` (fractions) sa script.json. Hindi kailangang mag-voice ulit, i-rerun lang ang `npm run voice` (naka-cache ang audio) para ma-update ang timeline.
