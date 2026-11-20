# TZC Video Studio: AI video workspace (Taglish, faceless chibi videos)

Workspace para gumawa ng videos gamit ang prompt: system demos (hal. capstone projects), tutorials, programming lessons, business ads, at iba pa. Dalawang chibi characters ang nag-uusap, may Taglish voice over, captions, at screenshots, screen recordings, o product visuals.

## Folder map
- `sources/`: mga project folder ng user (hal. capstone system). Babasahin at patatakbuhin para sa auto-demo.
- `projects/<slug>/`: isang folder kada video: `brief.md` (questionnaire A–G), `accounts.local.md` (test accounts, ignored, huwag i-print ang passwords), `assets/`, `references/`, `demo-flow.json`, `captures.json`, `script.json`. Gawa ng `npm run new-project -- <slug>` mula sa `projects/_template/`.
- `characters/<id>/`: reusable characters (`character.json` + optional PNGs).
- `public/assets/`: shared screenshots, recordings, at music. Ang `public/projects/` at `public/characters/` ay generated.
- `src/`: video engine (Remotion/React). `scripts/`: TTS, auto-demo, characters, at render.
- `out/`: final MP4s at stills.
- `docs/`: guides para sa users (GUIDE, AI-AGENTS, MANUAL, LARAGON, HANDOFF-PROMPT, COMMANDS). Sa root: README, SETUP, AGENTS, CLAUDE, at ang pointers na GEMINI at QWEN lang.

## Pipeline
`npm run new-project -- <slug>` → brief (basahin nang buo; ipakita ang plano bago magpatakbo) → (auto-demo: `npm run capture`) → `script.json` → `npm run validate -- <slug>` → `npm run make -- <slug> --draft --preview` (libreng boses, pang-check) → `npm run make -- <slug> --final`

Bagong clone o kulang ang install: `node scripts/bootstrap.mjs` (tingnan ang `SETUP.md`). Lahat ng commands: `docs/COMMANDS.md`.

## Skills (laging gamitin ang tamang skill)
- **new-video**: entry point para sa kahit anong video request. May presets: system-demo, tutorial, programming-lesson, business-ad.
- **auto-demo**: patakbuhin ang project sa `sources/` at i-record ang demo nang may automatic highlights.
- **write-taglish-script**: style guide at schema ng script.json (lahat ng visual types).
- **create-character**: character mula sa description o reference (SVG, AI art, o sariling drawings).
- **voice-over**: TTS providers, sariling boses (ElevenLabs clone), at pronunciation.
- **render-video**: preview, render, stills, at troubleshooting.
- **studio-setup**: install, settings, at theme.
- **add-template**: bagong visual o scene type.

## Ibang AI agents (Codex, OpenCode, Antigravity, at iba pa)
- `.claude/skills/` ang **iisang source of truth** ng skills. Ang `.agents/skills/` ay generated na kopya para sa ibang agents. **Kapag binago, dinagdagan, o binura ang anumang nasa `.claude/skills/`, patakbuhin ang `npm run sync-skills`** at i-commit ang dalawang folder nang sabay. Ang `npm run sync-skills -- --check` ay nagre-report kapag hindi naka-sync. Huwag i-edit ang `.agents/skills/` nang direkta.
- Ang `AGENTS.md` ang universal instructions para sa ibang agents (`GEMINI.md` at `QWEN.md` ay pointer lang dito). **Kapag binago ang folder map, pipeline, rules, o listahan ng skills dito sa CLAUDE.md, i-update din ang `AGENTS.md`** (at baligtad).
- Users guide: `docs/AI-AGENTS.md` (aling agent, libre o bayad) at `docs/MANUAL.md` (walang AI). Ang "Lite mode" (walang vision o mahinang model) ay nasa new-video, auto-demo, at write-taglish-script skills.

## Rules
- Main language ng dialogue ay **Tagalog**. Panatilihing English ang UI labels at technical terms (naka-`*asterisk*`) at ipaliwanag sa Tagalog.
- Mag-interview muna nang maikli: itanong lang ang kulang sa brief.
- **Ipakita ang script bago gumastos** (ElevenLabs, AI image generation). Sabihin kung may bayad ang isang hakbang.
- Laging TINGNAN ang screenshots at references (Read tool), at mag-render at tumingin ng stills (`npm run still -- <slug> auto`) bago sabihing tapos na.
- Magtanong bago mag-install ng malalaking bagay, gumalaw ng database, o magpatakbo ng project ng user.
- Huwag i-print, i-commit, o i-share ang `.env`. Sample at test data lang sa demos; walang totoong personal info.
- Voice cloning: boses lang ng user o ng taong pumayag. Characters: original lang, walang kopya ng copyrighted characters.
- Windows-friendly: gamitin ang `npm run ...` commands (cross-platform). Iwasan ang inline JSON sa command line.
- Git (shared repo ito): ang **collaborators** ay huwag mag-commit o mag-push direkta sa `main`. Para sa ambag, gumawa ng branch at Pull Request. Ang **may-ari ng repo (tiannzcris)** lang ang puwedeng mag-merge at mag-push sa `main`, at kapag sinabi lang niya. Huwag isama sa commit ang sariling videos o projects ng user (`projects/<slug>/`, captures sa `public/assets/`) maliban kung hiniling.
