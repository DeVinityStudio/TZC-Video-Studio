# Brief: studio-tutorial

- **Uri ng video:** tutorial (Tutorial #1 ng serye; ang Tutorial #2 ay `brief-tutorial`)
- **Tungkol saan:** Paano i-setup at gamitin ang TZC Video Studio, mula install hanggang unang video, kahit anong AI agent o kahit walang AI
- **Source project (kung meron):** wala (ang studio mismo)
- **Audience (para kanino):** bagong user, hindi programmer, Windows
- **Format:** horizontal (YouTube)
- **Haba:** 5–7 minuto, `pacing: detailed`, may chapters para sa YouTube
- **Characters:** kodi (teacher, left) + isko (bagong user na nagtatanong, right)
- **Boses:** default (Filipino `edge`), may pronunciation overrides para sa English words at file names
- **Tono:** friendly, malinaw, step-by-step
- **Style:** Style 2.0 (`tzc-light`, chunk captions, beat titles, poses, components) at virtual screens (`editor`, `agent-panel`, `terminal`) imbes na screenshots ng studio files. Series card sa dulo (EP 1, "Next: Paano sagutan ang brief"), walang handle at walang link.
- **Mga dapat banggitin (facts mula LANG sa SETUP.md, docs/AI-AGENTS.md, docs/MANUAL.md, docs/GUIDE.md):**
  1. Ano ang TZC Video Studio (maikli)
  2. Setup: Git, Node.js LTS, VS Code, GitHub account → invite at clone (huwag sa OneDrive) → `node scripts/bootstrap.mjs` (nag-i-install ng Python at ffmpeg gamit ang winget) → `npm run check` → sample video. O ipagawa sa AI agent gamit ang setup prompt.
  3. Pagpili ng AI: Claude Pro/Max → Claude Code; ChatGPT (kahit Free) → Codex; walang subscription → Codex Free, Antigravity, OpenCode/Freebuff (lite mode); walang AI → docs/MANUAL.md. Walang eksaktong limits; "i-check ang docs/AI-AGENTS.md".
  4. Unang video: `npm run new-project -- aking-video` → prompt sa AI agent → `--draft --preview` → `--final` na ang user mismo ang nagpapatakbo (zero AI usage)
  5. Tips: direktang command kapag kinain ng PowerShell ang `--`; Ctrl + Shift + V para sa .md files
  6. Sa dulo: Tutorial #2 ang susunod (paano sagutan ang brief). Walang link sa video; nasa description.
- **Slug sa video:** `aking-video` (ang `unang-video` ay nasa repo na, ginagamit ng brief-tutorial)
- **Assets:** screenshots ng user na ginamit ulit: 01 (Node.js LTS), 03 (Claude Code extension), 05 (Git: Clone), 10 (App execution aliases). Bagong stills mula sa renders: `style2-horizontal.png` (brief-tutorial), `style2-vertical.png` (sample-style2). Hindi na ginagamit: 06, 07, 08, 09, `characters-lineup.png`, `sample-vertical-trio.png`, `sample-youtube.png`.
- **Output:** draft muna (`--draft --preview`); ang user ang magpapatakbo ng final. Huwag i-commit ang MP4.
