# 🎬 TZC Video Studio

> 💡 Tip: Sa VS Code, pindutin ang Ctrl + Shift + V para makita ang file na ito nang maayos (Markdown Preview).

Gumawa ng explainer video sa pamamagitan ng prompt.
Dalawang chibi characters ang nag-uusap sa **Taglish**, may boses, captions, at visuals.
Bagay sa capstone system demo, tutorial, programming lesson, at business ad.

🎥 Tutorial #1: [Setup video tutorial (7 min)](https://youtu.be/THPAfkr-uHE)

🎥 Tutorial #2: [Paano sagutan ang brief (5 min)](https://youtu.be/BQm8zafzyNs)

## Saan ako magsisimula?

- **Bago ka pa lang dito:** [SETUP.md](SETUP.md)
- **May Claude Pro o Max:** [Claude Code](docs/AI-AGENTS.md#1-may-claude-subscription-pro-o-max)
- **May ChatGPT o Codex (kahit Free):** [Codex](docs/AI-AGENTS.md#2-may-chatgpt-kahit-free)
- **Walang subscription:** [Libreng AI agents](docs/AI-AGENTS.md#3-walang-subscription)
- **Ayaw o walang AI:** [Manual na paggawa](docs/MANUAL.md)
- **Laravel o PHP ang system mo:** [Laragon](docs/LARAGON.md)
- **May ChatGPT o Claude chat na alam ang system mo:** [Handoff prompt](docs/HANDOFF-PROMPT.md)
- **Handa nang gumawa ng video:** [Gabay](docs/GUIDE.md)
- **Gusto mong makatipid sa AI usage:** [💡 Makatipid sa AI usage](docs/GUIDE.md#-makatipid-sa-ai-usage)

## Quick start

1. I-clone ang repo (tingnan ang [SETUP.md](SETUP.md#hakbang-3-i-clone-ang-studio)).
2. Sa terminal ng studio folder:
   ```
   node scripts/bootstrap.mjs
   ```
3. Subukan ang sample:
   ```
   npm run make -- sample-business-ad --preview
   ```
   Buksan ang `out/sample-business-ad-preview.mp4`.

## Features

- **Auto-demo:** patatakbuhin at ire-record ng AI agent ang system mo, may automatic highlights.
- **Boses:** libreng draft (Edge), official na Azure (may libreng tier), ElevenLabs (bayad), offline, o sarili mong boses.
  Tama ang bigkas ng English terms sa Tagalog voice.
- **Characters:** gamitin ang meron o gumawa ng bago mula sa description o picture.
- **Walang assets?** Libreng SVG drawings ng produkto, logo, at background.
- **Smart camera:** zoom, scroll, cursor clicks, at sound effects.
- **Formats:** vertical 9:16 (TikTok, Reels) at horizontal 16:9 (YouTube).

Lahat ng commands: [docs/COMMANDS.md](docs/COMMANDS.md).

## Mga sample

| Sample | Ano ito |
|---|---|
| `projects/sample-business-ad` | Ad ng milk tea shop (logo at product photo) |
| `projects/sample-bakery-ad` | Ad na walang photos: SVG drawings at pandesal mascot |
| `projects/sample-system-demo` | System demo gamit ang screenshots |
| `projects/sample-auto-demo` | Auto-demo ng `sources/_example-stockwise` |
| `projects/sample-horizontal` | System demo pang-YouTube (16:9) |

### Tutorials na walang screenshots

May reusable `editor` (tunay na repo files + scroll/highlight), `chat` (generic demo conversation), `agent-panel` (unsent prompt), at `file-tree` visuals.
Kapag nagbago ang source document, `npm run render` lang ulit; reread nito ang file.
Tingnan ang [tutorial visuals guide](docs/tutorial-visuals.md) para sa schema at examples.

<details>
<summary>Para sa developers at AI agents</summary>

- Instructions: `AGENTS.md` (lahat ng AI agents) at `CLAUDE.md` (Claude Code).
  Pointers: `GEMINI.md`, `QWEN.md`.
- Skills: `.claude/skills/` ang source.
  Ang `.agents/skills/` ay kopya na gawa ng `npm run sync-skills`.
- Engine: Remotion (React) sa `src/`. Scripts sa `scripts/`.
- Docs check: `npm run check-links`.

</details>
