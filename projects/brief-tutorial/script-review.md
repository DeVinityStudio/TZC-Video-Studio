# Script review: Paano gamitin ang Brief at Handoff

Draft na may requested revisions. Horizontal 16:9; Kodi sa kaliwa, Isko sa kanan; kaparehong style ng studio-tutorial. Target 3–4 minuto; susukatin sa actual audio. Wala pang voice over o render. Text cards muna habang hinihintay ang screenshots.

## 1. Brief at Handoff

- **Isko:** Kuya Kodi, tapos na ang *setup*! Paano ko ipapaliwanag ang gusto kong video?
- **Kodi:** Gamit ang *brief*! Para ito sa lahat: may libre o bayad na *AI agent*, o walang AI.

## 2. Brief = plano ng video

- **Kodi:** Ang *brief.md* ay questionnaire: paksa, manonood, at gustong ipakita. Hindi pa ito ang mismong *script*.
- **Isko:** Para isang malinaw na utos sa AI, o gabay kapag ako mismo ang gagawa?
- **Kodi:** Tama! Nasa isang file ang detalye; magtatanong na lang ang agent kung may kulang.
- **Isko:** Kung simple ang video, puwede rin palang direktang *prompt* sa agent, kahit walang brief!

## 3. Terminal — sa studio folder

Sa screen:

```text
npm run new-project -- <slug>

# Halimbawa: palitan ang <slug>
npm run new-project -- unang-video

# Kung Usage ang lumabas kahit tama ang command:
node scripts/new_project.mjs unang-video
```

- **Kodi:** Sa studio folder, buksan ang *Terminal → New Terminal* sa *VS Code*. Patakbuhin ang command sa screen.
- **Isko:** Ano ang *slug*?
- **Kodi:** Pangalan ng project, gaya ng *unang-video*. Maliliit na letra, numero, at gitling; huwag isama ang angle brackets.
- **Isko:** Paano kung *Usage* ang lumabas kahit tama ang command?
- **Kodi:** Puwedeng hindi naipasa ng *PowerShell* ang dalawang gitling. Gamitin ang direktang *node* command na alternatibo sa screen.

## 4. projects/unang-video/brief.md

- **Isko:** May bagong folder na sa *projects*! Dito ko bubuksan ang *brief.md*?
- **Kodi:** Oo. Sa A: uri, layunin, audience, format, haba, characters, boses, at tono. Sagot pagkatapos ng colon.

## 5. Brief: B at C

Dagdag sa screen: HUWAG kopyahin ang project kung doon lang gumagana.

```text
Path: C:\xampp\htdocs\inventory
URL: http://localhost/inventory
```

- **Kodi:** Sa B: ano ang system, problemang nilulutas, at gumagamit. Sa C: nasaan ang code at paano ito patakbuhin.
- **Isko:** Paano kung ad lang, o hindi ko alam ang technical details?
- **Kodi:** Isulat ang *wala* kung hindi kailangan, o *HINDI ALAM* kung hindi tiyak. Huwag manghula.
- **Isko:** Kung nasa *htdocs* ng *XAMPP* o *www* ng *Laragon*, at doon lang gumagana?
- **Kodi:** Huwag kopyahin ang project. Sa C, isulat lang ang kasalukuyang *path* at *URL*, gaya ng halimbawa sa screen.

## 6. D. Features na ipapakita

- **Kodi:** Sa D: unahin ang mahalagang features. Ilagay ang role, mga pipindutin, at inaasahang resulta.
- **Isko:** Parang listahan ng eksenang gustong ipakita!

## 7. Brief: E hanggang G

- **Kodi:** Sa E: bawal ipakita, personal data, at hindi tapos na features. Sa F: tamang bigkas ng pangalan at acronym.
- **Isko:** Sa G naman ang logo, screenshots, at gustong style?
- **Kodi:** Oo! Ilagay ang lokasyon ng files para madaling mahanap.

## 8. Option A: AI chat + Handoff

- **Isko:** Puwede bang ipasagot sa *ChatGPT*, *Claude*, o ibang AI chat?
- **Kodi:** Oo. Buksan ang chat na tumulong sa system ninyo. Ang *Handoff* ang paglilipat ng alam nitong detalye papunta sa brief.

## 9. HANDOFF-PROMPT.md

- **Kodi:** Sa *HANDOFF-PROMPT.md*, kopyahin ang buong prompt sa kahon, pati mga patakaran. I-paste sa chat.
- **Isko:** Sa placeholder sa dulo, ipapalit ko ang buong laman ng sarili kong *brief.md*, tapos send?
- **Kodi:** Tama. Kung bagong chat, ibigay ang mahahalagang detalye; walang password, API key, o sikretong files.

## 10. Ibalik at suriin ang sagot

- **Kodi:** Kopyahin ang napunang brief mula sa code block ng sagot. Palitan ang laman ng project mong *brief.md*, at i-save.
- **Isko:** I-check ko muna ang features, buttons, at URL. Ayusin ang mali at *HINDI ALAM*.

## 11. Option B — prompt sa AI agent mo

Sa screen:

```text
Basahin mo muna ang AGENTS.md.
Basahin ang README at code sa <path ng project>.
Punan ang projects/unang-video/brief.md.
Huwag manghula; HINDI ALAM kung hindi tiyak.
Huwag basahin ang secrets o .env.
Huwag munang patakbuhin o baguhin ang system.
```

- **Isko:** Option B: nasa computer ko ang code. Sino ang puwedeng bumasa?
- **Kodi:** Ang *AI agent* mo, halimbawa *Claude Code*, *Codex*, o *OpenCode*. Ibigay ang tamang folder at ipapuno ang brief.
- **Isko:** Babasa muna; hindi kailangang patakbuhin ang system. Susuriin ko rin ang sagot.

## 12. Option C — MANUAL.md

Sa screen:

```text
# BAGONG project mula sa sample
npm run new-project -- <slug> --from <sample>

# May handang drawings; walang screenshots na kailangan
npm run new-project -- unang-manual --from sample-bakery-ad
```

- **Isko:** Option C: paano kung wala akong AI?
- **Kodi:** Punan mismo ang brief. Sa *MANUAL.md*, piliin ang *sample-bakery-ad*: may handang drawings, kaya walang screenshots na kailangang ihanda.
- **Isko:** Bagong project name ang gamitin; hindi uulitin sa folder na mayroon na.

## 13. Manual workflow — pagkatapos i-edit at i-save

Sa screen:

```text
# Palitan ang text at assets sa script.json
npm run validate -- <slug>

# Halimbawa
npm run validate -- unang-manual
npm run make -- unang-manual --preview
# Kapag maayos na ang preview:
npm run make -- unang-manual
```

- **Kodi:** Sa bagong project, ilagay ang plano sa brief. Palitan ang dialogue at larawan sa kinopyang *script.json*; sundin ang *MANUAL.md*.
- **Isko:** I-save, saka *validate*. Ayusin ang errors bago gumawa at manood ng *preview*; kapag maayos, final video na!

## 14. accounts.local.md — test accounts lang

- **Isko:** Kung kailangan ng login sa demo, saan ang test accounts?
- **Kodi:** Sa project mong *accounts.local.md*. Naka-ignore sa Git, kaya hindi kasama sa normal na upload sa GitHub.
- **Isko:** Test accounts lang. Walang password sa brief, chat, o screenshots.

## 15. Para sa kahit anong AI agent — tingnan ang AI-AGENTS.md

Sa screen:

```text
# Kung hindi kusang binabasa ang instructions:
Basahin mo muna ang AGENTS.md

# Kapag kumpleto na ang brief:
Gawa ng video gamit ang projects/<slug>/brief.md

# Halimbawa:
Gawa ng video gamit ang projects/unang-video/brief.md
```

- **Kodi:** Kung hindi kusang binabasa ng agent ang instructions, sabihin: *Basahin mo muna ang AGENTS.md*. May gabay sa *AI-AGENTS.md*.
- **Isko:** Tapos: *Gawa ng video gamit ang projects/unang-video/brief.md*.
- **Kodi:** Oo! Palitan ang pangalan ayon sa project mo, at suriin ang plano at script bago ituloy.

## 16. Recap: mula plano hanggang video

- **Isko:** Project, brief, at pili ng paraan: AI chat, AI agent, o sariling sagot. I-check, at ihiwalay ang test accounts.
- **Kodi:** Tapos, ibigay ang brief sa agent o sundin ang *MANUAL.md*. May malinaw ka nang plano para sa video!

Screenshot plan: screenshots.md. Wala pang voice over habang hinihintay ang screenshots. Walang commit/push o MP4 commit.
