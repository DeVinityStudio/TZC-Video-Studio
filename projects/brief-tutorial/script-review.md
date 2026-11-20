# Script review: Paano gamitin ang Brief at Handoff

Buong aprubadong script (~4:55), horizontal 16:9, Kodi at Isko. Virtual screens mula sa totoong repo files; generic chat at agent panel. Updated para sa docs/ at draft/final workflow.

## 1. Brief at Handoff

Visual: title

- **isko:** Kuya Kodi, tapos na ang *setup*! Paano ko ipapaliwanag ang gusto kong video?

- **kodi:** Gamit ang *brief*! Para ito sa lahat: may libre o bayad na *AI agent*, o walang AI.

## 2. Brief = plano ng video

Visual: flow

- **kodi:** Ang *brief.md* ay questionnaire: paksa, manonood, at gustong ipakita. Hindi pa ito ang mismong *script*.

- **isko:** Para isang malinaw na utos sa AI, o gabay kapag ako mismo ang gagawa?

- **kodi:** Tama! Nasa isang file ang detalye; magtatanong na lang ang agent kung may kulang.

- **isko:** Kung simple ang video, puwede rin palang direktang *prompt* sa agent, kahit walang brief!

## 3. Terminal — sa studio folder

Visual: code

```text
npm run new-project -- <slug>

# Halimbawa: palitan ang <slug>
npm run new-project -- unang-video

# Kung Usage ang lumabas kahit tama ang command:
node scripts/new_project.mjs unang-video
```

- **kodi:** Sa studio folder, buksan ang *Terminal → New Terminal* sa *VS Code*. Patakbuhin ang command sa screen.

- **isko:** Ano ang *slug*?

- **kodi:** Pangalan ng project, gaya ng *unang-video*. Maliliit na letra, numero, at gitling; huwag isama ang angle brackets.

- **isko:** Paano kung *Usage* ang lumabas kahit tama ang command?

- **kodi:** Puwedeng hindi naipasa ng *PowerShell* ang dalawang gitling. Gamitin ang direktang *node* command na alternatibo sa screen.

## 4. Bagong video project

Visual: file-tree

- **isko:** May bagong folder na sa *projects*! Dito ko bubuksan ang *brief.md*?

## 5. projects/unang-video/brief.md

Visual: editor ? projects/unang-video/brief.md

- **kodi:** Oo. Sa A: uri, layunin, audience, format, haba, characters, boses, at tono. Sagot pagkatapos ng colon.

## 6. projects/unang-video/brief.md

Visual: editor ? projects/unang-video/brief.md

- **kodi:** Sa B: ano ang system, problemang nilulutas, at gumagamit. Sa C: nasaan ang code at paano ito patakbuhin.

- **isko:** Paano kung ad lang, o hindi ko alam ang technical details?

- **kodi:** Isulat ang *wala* kung hindi kailangan, o *HINDI ALAM* kung hindi tiyak. Huwag manghula.

- **isko:** Kung nasa *htdocs* ng *XAMPP* o *www* ng *Laragon*, at doon lang gumagana?

## 7. C. Path at URL — DEMO

Visual: editor ? projects/brief-tutorial/assets/inventory-brief.md

- **kodi:** Huwag kopyahin ang project. Sa C, isulat lang ang kasalukuyang *path* at *URL*, gaya ng halimbawa sa screen.

## 8. projects/unang-video/brief.md

Visual: editor ? projects/unang-video/brief.md

- **kodi:** Sa D: unahin ang mahalagang features. Ilagay ang role, mga pipindutin, at inaasahang resulta.

- **isko:** Parang listahan ng eksenang gustong ipakita!

## 9. projects/unang-video/brief.md

Visual: editor ? projects/unang-video/brief.md

- **kodi:** Sa E: bawal ipakita, personal data, at hindi tapos na features. Sa F: tamang bigkas ng pangalan at acronym.

- **isko:** Sa G naman ang logo, screenshots, at gustong style?

- **kodi:** Oo! Ilagay ang lokasyon ng files para madaling mahanap.

## 10. Option A: AI chat + Handoff

Visual: title

- **isko:** Puwede bang ipasagot sa *ChatGPT*, *Claude*, o ibang AI chat?

- **kodi:** Oo. Buksan ang chat na tumulong sa system ninyo. Ang *Handoff* ang paglilipat ng alam nitong detalye papunta sa brief.

## 11. docs/HANDOFF-PROMPT.md

Visual: editor ? docs/HANDOFF-PROMPT.md

- **kodi:** Sa *docs/HANDOFF-PROMPT.md*, kopyahin ang buong prompt sa kahon, pati mga patakaran. I-paste sa chat.

- **isko:** Sa placeholder sa dulo, ipapalit ko ang buong laman ng sarili kong *brief.md*, tapos send?

## 12. Handoff — buong prompt + brief

Visual: chat

- **kodi:** Tama. Kung bagong chat, ibigay ang mahahalagang detalye; walang password, API key, o sikretong files.

## 13. Halimbawang sagot — Inventory System

Visual: chat

- **kodi:** Kopyahin ang napunang brief mula sa code block ng sagot. Palitan ang laman ng project mong *brief.md*, at i-save.

## 14. Napunang brief — DEMO Inventory System

Visual: editor ? projects/brief-tutorial/assets/inventory-brief.md

- **isko:** I-check ko muna ang features, buttons, at URL. Ayusin ang mali at *HINDI ALAM*.

## 15. AI agent mo

Visual: agent-panel

- **isko:** Option B: nasa computer ko ang code. Sino ang puwedeng bumasa?

- **kodi:** Ang *AI agent* mo, halimbawa *Claude Code*, *Codex*, o *OpenCode*. Ibigay ang tamang folder at ipapuno ang brief.

- **isko:** Babasa muna; hindi kailangang patakbuhin ang system. Susuriin ko rin ang sagot.

## 16. docs/MANUAL.md

Visual: editor ? docs/MANUAL.md

- **isko:** Option C: paano kung wala akong AI?

- **kodi:** Punan mismo ang brief. Sa *docs/MANUAL.md*, piliin ang *sample-bakery-ad*: may handang drawings, kaya walang screenshots na kailangang ihanda.

## 17. Option C — docs/MANUAL.md

Visual: code

```text
# BAGONG project mula sa sample
npm run new-project -- <slug> --from <sample>

# May handang drawings; walang screenshots na kailangan
npm run new-project -- unang-manual --from sample-bakery-ad
```

- **isko:** Bagong project name ang gamitin; hindi uulitin sa folder na mayroon na.

## 18. Manual workflow — pagkatapos i-edit at i-save

Visual: code

```text
# Palitan ang text at assets sa script.json
npm run validate -- <slug>

# Halimbawa
npm run validate -- unang-manual
npm run make -- unang-manual --draft --preview
# Kapag maayos na ang preview:
npm run make -- unang-manual --final
```

- **kodi:** Sa bagong project, ilagay ang plano sa brief. Palitan ang dialogue at larawan sa kinopyang *script.json*; sundin ang *docs/MANUAL.md*.

- **isko:** I-save, saka *validate*. Ayusin ang errors bago gumawa at manood ng *preview*; kapag maayos, final video na!

## 19. accounts.local.md — BLANKONG TEMPLATE

Visual: editor ? projects/_template/accounts.local.md

- **isko:** Kung kailangan ng login sa demo, saan ang test accounts?

- **kodi:** Sa project mong *accounts.local.md*. Naka-ignore sa Git, kaya hindi kasama sa normal na upload sa GitHub.

- **isko:** Test accounts lang. Walang password sa brief, chat, o screenshots.

## 20. docs/AI-AGENTS.md

Visual: editor ? docs/AI-AGENTS.md

- **kodi:** Kung hindi kusang binabasa ng agent ang instructions, sabihin: *Basahin mo muna ang AGENTS.md*. May gabay sa *docs/AI-AGENTS.md*.

## 21. Isahang prompt — hindi pa naipapadala

Visual: agent-panel

- **isko:** Tapos: *Gawa ng video gamit ang projects/unang-video/brief.md*.

- **kodi:** Oo! Palitan ang pangalan ayon sa project mo, at suriin ang plano at script bago ituloy.

## 22. Recap: mula plano hanggang video

Visual: steps

- **isko:** Project, brief, at pili ng paraan: AI chat, AI agent, o sariling sagot. I-check, at ihiwalay ang test accounts.

- **kodi:** Tapos, ibigay ang brief sa agent o sundin ang *docs/MANUAL.md*. May malinaw ka nang plano para sa video!
