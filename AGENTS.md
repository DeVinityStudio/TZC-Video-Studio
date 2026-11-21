# TZC Video Studio: instructions para sa AI coding agents

Para ito sa **kahit anong AI coding agent** (Codex, OpenCode, Antigravity CLI, Kilo Code, Cline, Qwen Code, Goose, Freebuff, Codewhale, Crush, at iba pa). Ang Claude Code ay may sariling `CLAUDE.md` na pareho ang laman.

Workspace ito para gumawa ng videos gamit ang prompt: system demos (hal. capstone projects), tutorials, programming lessons, business ads, at iba pa. Dalawang chibi characters ang nag-uusap, may Taglish voice over, captions, at screenshots, screen recordings, o product visuals. Ang video engine ay Remotion (React); ang TTS, auto-demo, at render ay mga `npm run ...` command.

## ⚠️ Basahin muna ang tamang skill bago gumawa
Ang detalyadong instructions ay nasa **skills** (`SKILL.md` files). May agents na kusang naglo-load nito; may hindi. **Kahit ano pa ang agent mo: bago gawin ang task, basahin muna ang SKILL.md na nakalista sa ibaba, at sundin ito.** Kapag may binanggit na ibang skill sa loob nito (hal. "tingnan ang **write-taglish-script**"), basahin din iyon.

| Bago gawin ang task na ito... | Basahin muna |
|---|---|
| Gumawa ng **kahit anong video** (demo, tutorial, lesson, ad, explainer). Entry point ito. | `.agents/skills/new-video/SKILL.md`, tapos ang preset sa `.agents/skills/new-video/presets/` (`system-demo.md`, `tutorial.md`, `programming-lesson.md`, `business-ad.md`) |
| Patakbuhin o i-record ang project na nasa `sources/` (auto-demo, Playwright) | `.agents/skills/auto-demo/SKILL.md` |
| Sumulat o mag-edit ng `projects/<slug>/script.json` (Taglish style + schema ng lahat ng visual types) | `.agents/skills/write-taglish-script/SKILL.md` |
| Gumawa o magbago ng character (SVG, AI art, sariling drawings, mascot) | `.agents/skills/create-character/SKILL.md` |
| Boses, TTS provider, sariling boses (ElevenLabs clone), pronunciation | `.agents/skills/voice-over/SKILL.md` |
| Render, preview, stills, thumbnail, at render errors | `.agents/skills/render-video/SKILL.md` |
| Install, setup, settings, theme | `.agents/skills/studio-setup/SKILL.md` (at `SETUP.md`) |
| Bagong visual o scene type sa engine | `.agents/skills/add-template/SKILL.md` |

Pareho ang laman ng `.agents/skills/` at `.claude/skills/` (kopya ang una ng pangalawa).

## 🪶 Lite mode
Kapag **hindi mo kayang tingnan ang images** (walang vision, o error kapag binubuksan ang PNG), **o** sinabi ng user na **libre o mahina ang model** niya: sundin ang seksyong **"Lite mode"** sa `new-video`, `auto-demo`, at `write-taglish-script` skills. Sa madaling sabi: screenshots mula sa user imbes na auto-demo, simpleng visuals (title, steps, code, flow), ready-made assets imbes na bagong komplikadong SVG, walang hinuhulaang highlight coordinates (gamitin ang `captures.json` o itanong sa user), at `npm run validate -- <slug>` pagkatapos ng bawat edit ng script.

## Folder map
- `sources/`: mga project folder ng user (hal. capstone system). Babasahin at patatakbuhin para sa auto-demo.
- `projects/<slug>/`: isang folder kada video: `brief.md` (questionnaire A–G), `accounts.local.md` (test accounts, ignored, **huwag i-print ang passwords**), `assets/`, `references/`, `demo-flow.json`, `captures.json`, `script.json`. Gawa ng `npm run new-project -- <slug>` mula sa `projects/_template/`.
- `characters/<id>/`: reusable characters (`character.json` + optional PNGs o SVGs).
- `public/assets/`: shared screenshots, recordings, at music. Ang `public/projects/` at `public/characters/` ay generated.
- `src/`: video engine (Remotion/React). `scripts/`: TTS, auto-demo, characters, validate, at render.
- `out/`: final MP4s at stills (`out/stills/`).
- `docs/`: guides para sa users (GUIDE, AI-AGENTS, MANUAL, LARAGON, HANDOFF-PROMPT, COMMANDS). Sa root: README, SETUP, AGENTS, CLAUDE, at ang pointers na GEMINI at QWEN lang.

## Pipeline
`npm run new-project -- <slug>` → brief (basahin nang buo; ipakita ang plano bago magpatakbo) → (auto-demo: `npm run capture -- <slug>`) → `script.json` → `npm run validate -- <slug>` → `npm run make -- <slug> --draft --preview` (libreng boses, pang-check) → `npm run make -- <slug> --final`

Bagong clone o kulang ang install: `node scripts/bootstrap.mjs` (tingnan ang `SETUP.md`). Lahat ng commands: `docs/COMMANDS.md`. Requirements check: `npm run check`.

### Mga command na madalas gamitin
| Command | Ginagawa |
|---|---|
| `npm run validate -- <slug>` | I-check ang script.json (visual types, files, highlights 0–1, characters). Gamitin bago ang voice at render. |
| `npm run voice -- <slug> [--draft\|--final] [--dry-run]` | Voice over + timeline (naka-cache kada provider). `--dry-run`: ipakita ang babasahin at characters, walang bayad. |
| `npm run pronounce -- "E-LIKAS" [--provider azure]` | Pakinggan ang bigkas ng mga salita (`out/pronounce/`) at ang respelling |
| `npm run still -- <slug> auto` | Preview images sa `out/stills/` |
| `npm run render -- <slug> [--preview]` | MP4 sa `out/` |
| `npm run make -- <slug> --draft --preview` | Voice (libreng Edge) + render, pang-check |
| `npm run make -- <slug> --final` | Voice (ElevenLabs kapag may key at voice IDs, kung wala Edge multilingual) + render. Ipakita muna ang script kung may bayad. |
| `npm run capture -- <slug> --draft` | Auto-demo recording (Playwright) |
| `npm run sync-skills [-- --check]` | Kopyahin ang `.claude/skills/` sa `.agents/skills/` |

## Rules
- Main language ng dialogue ay **Tagalog**. Panatilihing English ang UI labels at technical terms (naka-`*asterisk*`) at ipaliwanag sa Tagalog.
- Mag-interview muna nang maikli: itanong lang ang kulang sa brief.
- **Ipakita ang script bago gumastos** (ElevenLabs, AI image generation). Sabihin kung may bayad ang isang hakbang, at hintayin ang OK.
- Laging TINGNAN ang screenshots at references (buksan ang images gamit ang file o image tool mo), at mag-render at tumingin ng stills (`npm run still -- <slug> auto`) bago sabihing tapos na. **Kung hindi mo kayang tingnan ang images:** lite mode, at hilingin sa user na tingnan ang `out/stills/`.
- Magtanong bago mag-install ng malalaking bagay, gumalaw ng database, o magpatakbo ng project ng user.
- Huwag i-print, i-commit, o i-share ang `.env`. Sample at test data lang sa demos; walang totoong personal info.
- Voice cloning: boses lang ng user o ng taong pumayag. Characters: original lang, walang kopya ng copyrighted characters.
- Windows-friendly: gamitin ang `npm run ...` commands (cross-platform). Iwasan ang inline JSON sa command line; isulat sa file.
- Git (shared repo ito): ang **collaborators** ay huwag mag-commit o mag-push direkta sa `main`. Para sa ambag, gumawa ng branch at Pull Request. Ang **may-ari ng repo (tiannzcris)** lang ang puwedeng mag-merge at mag-push sa `main`, at kapag sinabi lang niya. **Huwag mag-commit o mag-push nang walang OK ng user.** Huwag isama sa commit ang sariling videos o projects ng user (`projects/<slug>/`, captures sa `public/assets/`) maliban kung hiniling.

## Pag-edit ng skills at instructions
- **Source of truth ng skills: `.claude/skills/`.** Doon mag-edit, hindi sa `.agents/skills/` (generated). Pagkatapos baguhin, dagdagan, o burahin ang anumang skill, **patakbuhin ang `npm run sync-skills`** at i-commit ang dalawang folder nang sabay.
- Ang `AGENTS.md` (ito) at `CLAUDE.md` ay dapat pareho ang folder map, pipeline, rules, at listahan ng skills. Kapag binago ang isa, i-update ang isa pa. Ang `GEMINI.md` at `QWEN.md` ay pointer lang dito.
- Users guide: `docs/AI-AGENTS.md` (aling AI agent ang gagamitin) at `docs/MANUAL.md` (paggawa ng video nang walang AI).
