---
name: add-template
description: Paano magdagdag ng bagong visual type o template (hal. comparison table, quiz, chart, terminal) sa video engine. Use when the user wants a new kind of scene that the existing visual types can't do.
---

# Adding a visual type

1. `src/types.ts`: idagdag ang bagong variant sa `Visual` union.
2. `src/visuals/<Name>View.tsx`: React component na tumatanggap ng `w`, `h` (panel size), at `accent`. Gamitin ang `useCurrentFrame()` (local sa scene) at `spring`/`interpolate` para sa animation. Para mag-reveal kasabay ng dialogue, gamitin ang `revealAt`/`activeStep` pattern mula sa `StepsView.tsx`.
3. `src/ChibiVideo.tsx` → `SceneVisual` switch: idagdag ang case.
4. Kung may file `src`, i-validate sa `scripts/tts.py` (tingnan ang screenshot handling).
5. Idagdag sa visual types table sa `.claude/skills/write-taglish-script/SKILL.md`.
6. `npx tsc -p .`, tapos `npm run still -- <slug> auto` para i-check sa parehong vertical at horizontal.

Ang layout (posisyon ng panel, captions, at chibis) ay nasa `src/layout.ts` para sa parehong format.
