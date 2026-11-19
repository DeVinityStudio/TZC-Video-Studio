---
name: add-template
description: Paano magdagdag ng bagong visual type o template (hal. comparison table, quiz, chart, terminal) sa video engine. Use when the user wants a new kind of scene that the existing visual types can't do.
---
<!-- GENERATED mula sa .claude/skills/add-template/SKILL.md ng "npm run sync-skills". Huwag i-edit dito: i-edit ang .claude/skills/add-template/SKILL.md, tapos patakbuhin ang npm run sync-skills. -->

# Adding a visual type

1. `src/types.ts`: idagdag ang bagong variant sa `Visual` union.
2. `src/visuals/<Name>View.tsx`: React component na tumatanggap ng `w`, `h` (panel size), at `accent`. Gamitin ang `useCurrentFrame()` (local sa scene) at `spring`/`interpolate` para sa animation. Para mag-reveal kasabay ng dialogue, gamitin ang `revealAt`/`activeStep` pattern mula sa `StepsView.tsx`.
3. `src/ChibiVideo.tsx` → `SceneVisual` switch: idagdag ang case.
4. Kung may file `src`, i-validate sa `scripts/tts.py` (tingnan ang screenshot handling).
5. `scripts/validate_script.mjs` → `VISUALS`: idagdag ang type, ang required fields, at ang optional fields (kung hindi, mare-reject ito ng `npm run validate`).
6. Idagdag sa visual types table sa `.claude/skills/write-taglish-script/SKILL.md` (ito ang source; huwag i-edit ang kopya sa `.agents/skills/`).
7. **Patakbuhin ang `npm run sync-skills`** para makopya ang binagong skill sa `.agents/skills/` (para sa Codex at ibang agents). I-commit ang dalawang folder nang sabay.
8. `npx tsc -p .`, `npm run validate -- <slug>`, tapos `npm run still -- <slug> auto` para i-check sa parehong vertical at horizontal.

Ang layout (posisyon ng panel, captions, at chibis) ay nasa `src/layout.ts` para sa parehong format.

> **Rule:** kapag binago, dinagdagan, o binura ang anumang nasa `.claude/skills/`, patakbuhin ang `npm run sync-skills`. Ang `npm run sync-skills -- --check` ay nagsasabi kung may hindi pa naka-sync.
