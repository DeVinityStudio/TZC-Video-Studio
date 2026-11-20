> 👋 **Bagong clone? Basahin ang [SETUP.md](SETUP.md)**
>
> 🎥 **Setup video tutorial (5 min):** https://youtu.be/cCciYtC5tWU

# 🎬 TZC Video Studio

AI video workspace: mag-prompt ka lang, at ang AI agent mo (Claude Code, Codex, o iba pa) ang gagawa ng video. Dalawang chibi characters ang nag-uusap at nagpapaliwanag sa **Taglish**, may voice over, captions, at visuals.

**Mga puwedeng gawin:** system demo (capstone), tutorial, programming lesson, business ad, at kahit anong explainer.

> 📖 **Bago ka pa lang? Basahin ang [GUIDE.md](GUIDE.md).** Nandoon ang step-by-step sa Tagalog.
> 🤖 **Walang Claude subscription?** Puwede ang Codex (kasama sa ChatGPT, pati Free) at iba pang libreng AI agents: [AI-AGENTS.md](AI-AGENTS.md) · ✍️ **Walang AI?** [MANUAL.md](MANUAL.md)
> 🤝 [HANDOFF-PROMPT.md](HANDOFF-PROMPT.md): ipasagot ang brief sa ChatGPT, Claude, o Gemini chat · 🐘 [LARAGON.md](LARAGON.md): para sa Laravel at PHP systems

## Quick start
```bash
npm install
npx playwright install chromium
pip install -r requirements.txt
npm run check            # tinitingnan kung kumpleto ang requirements
npm run setup            # piliin ang format, boses, at character art
```
Kailangan: [Node.js LTS](https://nodejs.org), Python 3.13 (Windows: `winget install -e --id Python.Python.3.13`, tingnan ang [SETUP.md](SETUP.md#python-3-hakbang)), at ffmpeg (Windows: `winget install Gyan.FFmpeg`).

## Paano gamitin
Buksan ang folder sa **VS Code (Claude Code)**, sa **Claude desktop app**, o sa **ibang AI agent** gaya ng Codex, Antigravity CLI, o OpenCode ([AI-AGENTS.md](AI-AGENTS.md)), tapos mag-prompt:

- *"Gawa tayo ng system demo video ng project namin sa sources/E-LIKAS"*
- *"Gawa ng 30-second ad para sa milk tea shop ko, nasa projects/milktea/assets ang logo"*
- *"Programming lesson tungkol sa for loop sa Python, para sa beginners"*

## Mga feature
| Feature | Paano |
|---|---|
| 🤖 **Auto-demo** | Ilagay ang project sa `sources/`. Patatakbuhin ito ng AI agent, ire-record, at automatic ang highlights. |
| 🗣️ **Voice over** | Edge TTS (libre), Google TTS (libre), ElevenLabs (bayad), o **sarili mong boses** |
| 🧑‍🎨 **Characters** | Mula sa description o reference pic: SVG (libre), AI art (OpenAI/Gemini), o sariling drawings |
| 🎨 **Walang assets? Ayos lang** | Libreng SVG drawings ng AI agent: products, logo, background scenes, at mascot na nagsasalita. O AI images (may bayad), o sariling photos. |
| 🎥 **Smart camera** | Awtomatikong framing, scroll papunta sa target, zoom, focus dim, cursor + click, at sound effects (click, scroll, whoosh) |
| 🎞️ **Templates** | title, screenshot (pan/zoom + highlight), video, code, steps, flow, product, cta, logo-intro, at background image kada scene |
| 📐 **Formats** | Vertical 9:16 (TikTok/Reels) at horizontal 16:9 (YouTube) |

## Commands
| Command | Ginagawa |
|---|---|
| `npm run check` | I-check ang requirements |
| `npm run setup` | Setup wizard |
| `npm run new-project -- <slug>` | Bagong video project na may `brief.md` (questionnaire) at `accounts.local.md` (test accounts, local lang) |
| `npm run new-project -- <slug> --from sample-business-ad` | Bagong project na kopya ng isang sample (para sa paggawa nang walang AI, tingnan ang [MANUAL.md](MANUAL.md)) |
| `npm run import -- "<path>" [--zip]` | Ilagay ang project mo sa `sources/` nang walang node_modules, vendor, .git, at iba pang mabibigat |
| `npm run detect -- <folder>` | Alamin kung paano patakbuhin ang project sa sources/ |
| `npm run capture -- <slug>` | Auto-demo recording (Playwright) |
| `npm run validate -- <slug>` | I-check ang `script.json` bago mag-voice at mag-render (visual types, files, highlights, characters) |
| `npm run voice -- <slug>` | Gumawa ng voice over at timeline |
| `npm run still -- <slug> auto` | Preview images |
| `npm run render -- <slug> [--preview]` | I-render ang MP4 |
| `npm run thumbnail -- <slug>` | YouTube thumbnail (1280x720) gamit ang characters ng video → `out/<slug>-thumbnail.png` |
| `npm run make -- <slug>` | Voice + render |
| `npm run studio` | Live preview sa browser |
| `npm run character -- list / preview <id> / new <id>` | Characters |
| `npm run gen-character -- <id> ...` | AI o imported na character art |
| `npm run gen-image -- <slug> <name> --kind product\|logo\|background --prompt "..." --dry-run` | AI product photo, logo, o background (**may bayad**; `--dry-run` muna) |
| `npm run clone-voice -- <id>` | I-clone ang boses mo (ElevenLabs) |
| `npm run sync-skills [-- --check]` | Kopyahin ang `.claude/skills/` sa `.agents/skills/` para sa ibang AI agents (patakbuhin pagkatapos baguhin ang skills) |

## Mga sample
- `projects/sample-system-demo`: system showcase gamit ang screenshots
- `projects/sample-auto-demo`: auto-demo ng `sources/_example-stockwise`
- `projects/sample-business-ad`: business ad (milk tea shop)
- `projects/sample-bakery-ad`: business ad na **walang assets**: lahat ay libreng SVG drawings ng AI agent, may pandesal mascot (`characters/pandi`)

```bash
npm run make -- sample-business-ad --preview
```

## Ibang AI agent o walang AI
| Sitwasyon | Gamitin |
|---|---|
| May Claude Pro o Max | Claude Code ([SETUP.md](SETUP.md)) |
| May ChatGPT (kahit Free) | Codex: kusang binabasa ang `AGENTS.md` at `.agents/skills/` ([AI-AGENTS.md](AI-AGENTS.md)) |
| Walang subscription | Mga libreng AI agent at **lite mode** ([AI-AGENTS.md](AI-AGENTS.md)) |
| Walang AI | Ikaw ang mag-e-edit ng `script.json` ([MANUAL.md](MANUAL.md)) |

Para sa developers: ang instructions ay nasa `AGENTS.md` (lahat ng agents) at `CLAUDE.md` (Claude Code). Ang skills ay nasa `.claude/skills/` (source) at `.agents/skills/` (kopya, gawa ng `npm run sync-skills`).

### Tutorials na walang screenshots

May reusable `editor` (tunay na repo files + scroll/highlight), `chat` (generic demo conversation), `agent-panel` (unsent prompt), at `file-tree` visuals. Kapag nagbago ang source document, `npm run render` lang ulit; reread nito ang file. Tingnan ang [tutorial visuals guide](docs/tutorial-visuals.md) para sa schema at examples.
