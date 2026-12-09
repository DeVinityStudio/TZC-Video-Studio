---
name: write-taglish-script
description: Paano sumulat ng Taglish dialogue script (projects/<slug>/script.json) para sa dalawang chibi characters na nag-uusap. Use when writing or editing any video script in this studio.
---
<!-- GENERATED mula sa .claude/skills/write-taglish-script/SKILL.md ng "npm run sync-skills". Huwag i-edit dito: i-edit ang .claude/skills/write-taglish-script/SKILL.md, tapos patakbuhin ang npm run sync-skills. -->

# Writing a Taglish chibi script

## Wika at tono
- **Tagalog ang main language.** English lang para sa: UI labels na nakikita sa screen, technical terms na walang natural na Tagalog (database, API, login, dashboard, function), at mga salitang mas natural sa English sa Pinoy tech talk.
- **Kapag English ang nasa screen, sabihin ang eksaktong label tapos ipaliwanag sa Tagalog.**
  ✅ `"I-click ang *Add Product*. Dito ka magdadagdag ng bagong paninda."`
  ❌ `"Click the Add Product button to add a new item."` (puro English)
  ❌ `"Pindutin ang Magdagdag ng Produkto."` (isinalin ang label na English naman sa screen)
- Lagyan ng `*asterisks*` ang English UI labels at key terms. Naka-highlight ito sa caption, at awtomatikong tinatanggal ang `*` bago i-TTS.
- Conversational, parang magkaibigang nag-uusap: "'Yan", "Tara", "Ayan", "Gets mo?", "Ah, kaya pala!"
- Max ~25 salita kada linya. Mas maikli, mas maganda sa captions at sa TTS.

## Mga character (tingnan ang characters/*/character.json at ang `role` ng bawat isa)
- **Teacher** (default `kodi`): nagpapaliwanag, gumagamit ng analogies, kalmado.
- **Learner** (default `pixie`): nagtatanong ng tanong na nasa isip ng viewer, nagre-react ("Wow!", "Teka lang..."), at nagre-recap.
- Mga 60/40 ang hatian ng linya, pabor sa teacher. Iwasan ang 3+ magkakasunod na linya ng iisang character, maliban sa recap.

## Structure
1. **Hook (1–2 lines):** problema o tanong. `title` visual.
2. **Overview:** ano ang system/topic.
3. **Walkthrough:** isang `screenshot`/`video` scene kada screen, at isang `highlight` kada linya na tumuturo sa pinag-uusapan.
4. **Paano gumagana (optional):** `flow` visual para sa behind-the-scenes logic.
5. **Code (programming lessons):** `code` visual na may `highlightLines`.
6. **Recap:** `steps` visual, isang linya kada step.
7. **CTA:** isang linya (follow, try it, link sa description).

## Pronunciation
Kusang binabasa nang tama ng Tagalog voice ang English terms na naka-`*asterisk*` (respelling mula sa English dictionary: `*Homepage*` → "hom-peyj"). Kaya **lagyan ng asterisk ang bawat English UI label at term**. Hindi nagbabago ang caption.

**Pangalan at acronym na wala sa dictionary** (pangalan ng system, brand, lugar, acronym gaya ng E-LIKAS, StockWise, BDRRMO): habang sinusulat ang script, idagdag ang bigkas sa `"pronunciation"` ng `script.json`, sa Tagalog spelling na may gitling:
```json
"pronunciation": {"E-LIKAS": "i-li-kas", "BDRRMO": "bi-di-ar-ar-em-o"}
```
- Gamitin ang seksyon F ng `brief.md` kung meron.
- Suriin: `npm run voice -- <slug> --dry-run`. Ang English o pangalan sa listahang "Hindi nire-respell" ay dapat may entry (ayos lang ang Tagalog).
- Kapag duda: `npm run pronounce -- "E-LIKAS"` para mapakinggan ng user.
- Isang linya lang ang mali? Gamitin ang `"say"` para sa boses habang `"text"` ang caption:
  ```json
  {"who": "kodi", "text": "I-type ang *SKU* ng produkto.", "say": "I-type ang es-key-yu ng produkto."}
  ```
- Detalye (ElevenLabs, pag-off ng respelling): **voice-over** skill.

## Schema

```jsonc
{
  "title": "Header text sa itaas ng video (kapag walang beat titles)",
  "format": "vertical",            // o "horizontal"
  "preset": "tutorial",            // tutorial | programming-lesson | system-demo | business-ad (pumipili ng default na theme)
  "theme": "tzc-light",            // tzc-light (default) | tzc-dark | brand: {"name": "brand", "background": "#3B1F14", "accent": "#F5B041"}
  "captions": {"style": "chunk"},  // chunk (default: 2–4 salita habang binibigkas) | bubble (luma) | subtitle (malinis sa ibaba)
  "mode": "dialogue",              // dialogue (dalawang character) | narrator (isang mas malaking character)
  "narrator": "kodi",              // narrator mode lang (default: ang unang nagsasalita)
  "pacing": "detailed",            // detailed (lessons, tutorials) | quick (ads, teasers)
  "series": {"brand": "TZC", "handle": "@tzc.studio", "episode": 2, "total": 5, "next": "Branches at merge"}, // optional
  "tts": {"draft": "edge", "final": "azure"}, // optional: provider kada mode (o "edge" para iisa). Tingnan ang voice-over skill
  "pronunciation": {"E-LIKAS": "i-li-kas"},   // bigkas ng mga pangalan at acronym na wala sa dictionary
  "respell": true,                 // optional: false = huwag i-respell ang English terms (default true)
  "music": "assets/music/bg.mp3",  // optional
  "background": "assets/bakery-front.svg", // optional: image sa likod ng buong video (SVG/PNG/JPG, pinupuno ang frame)
  "backgroundDim": 0.35,           // optional: dilim ng background para mabasa ang captions (default 0.35)
  "cast": {"kodi": "left", "isko": "right"},  // optional: override kung saan nakapuwesto
  "sfx": true,                    // optional: click/scroll/whoosh sound effects (default on; false = off)
  "scenes": [
    {
      "title": "Ano ang brief?",     // beat title sa itaas habang nasa scene na ito (2–4 salita)
      "background": "assets/kitchen.svg", // optional: ibang background para sa scene na ito ("none" = wala)
      "backgroundDim": 0.6,        // optional: mas madilim para sa scene na maraming text (hal. cta)
      "visual": { ...isa sa mga visual sa ibaba... },
      "seconds": 2,                // para lang sa scene na walang lines
      "lines": [
        {
          "who": "kodi",
          "text": "Caption na may *English Term*.",
          "say": "optional, iba ang babasahin ng TTS",
          "emotion": "happy",       // happy | excited | surprised | thinking | confused
          "highlight": {"x":0.3,"y":0.4,"w":0.4,"h":0.1,"label":"Sign In"},  // screenshot only
          "click": true,            // screenshot: cursor clicks the highlight (ripple + click sound)
          "step": 2,                // steps/flow: aling item ang ire-reveal ng linyang ito
          "pose": "point",          // idle | point | thumbs-up | think | explain | wave | hold (kapag wala: automatic)
          "title": "Option A"       // palitan ang beat title simula sa linyang ito
        }
      ]
    }
  ]
}
```

### Visual types
| type | fields | gamit |
|---|---|---|
| `title` | `title`, `subtitle?`, `emoji?` | intro, section break |
| `screenshot` | `src`, `frame?`, `fit?`, `url?`, `zoom?` (1.4–1.8), `highlight?`, `cursor?`, `caption?` | showcase ng UI |
| `video` | `src`, `frame?`, `fit?`, `startFrom?` (frames), `muted?`, `url?` | screen recording ng system, AI-generated clip |
| `image` | `src`, `frame?` (default `none`), `fit?` (default `contain`), `caption?` | diagram, photo, AI art |
| `code` | `code`, `filename?`, `highlightLines?` | programming lesson (typewriter effect) |
| `editor` | `file`, `paths[]?`, `focus?`, `title?`, `fontSize?` | tunay na repo text file, file tree, line numbers, auto-scroll |
| `chat` | `messages[]`, `message?`, `focus?`, `title?`, `fontSize?` | generic demo chat, user/assistant, code block at Copy |
| `agent-panel` | `prompt` o `file`, `focus?`, `title?`, `fontSize?` | generic typed prompt, laging draft/unsent |
| `file-tree` | `paths[]`, `selectedPath?`, `title?`, `fontSize?` | tunay na repo file/folder paths, highlighted selection |
| `steps` | `title?`, `steps[]` | recap, how-to list |
| `flow` | `title?`, `nodes[]` | paano gumagana ang system (A ➜ B ➜ C) |
| `product` | `image?`, `name`, `price?`, `oldPrice?`, `tagline?`, `badges[]?` | ads: produkto + presyo |
| `cta` | `headline`, `sub?`, `contacts[]?` (`{icon,text}`), `button?` | ads: call to action |
| `logo-intro` | `logo?`, `name`, `tagline?` | brand intro |
| `none` | | chibis at captions lang |
| `pros-cons` | `pros[]`, `cons[]`, `title?`, `prosLabel?`, `consLabel?` | berdeng PROS, pulang CONS |
| `ranking` | `items[]` (`{name, icon?, image?, note?}`), `title?` | top list na may #1, #2... |
| `chips` | `chips[]`, `title?` | maliliit na tags (tools, features) |
| `comparison` | `columns[]`, `rows[]` (`{label, values[]}`), `highlight?` (column index), `title?` | table ng mga option |
| `checklist` | `items[]`, `title?` | nache-check isa-isa |
| `timeline` | `nodes[]` (`{label, text?}`), `title?` | mga yugto o daloy |
| `bar-chart` | `bars[]` (`{label, value, display?, color?}`), `unit?`, `max?`, `title?` | simpleng bars na may numero |
| `strike` | `from`, `to`, `before?`, `after?`, `cue?`, `title?` | ~~from~~ → to (hal. "perfect" → "consistent") |
| `cta-button` | `label`, `icon?`, `sub?`, `cue?` | malaking button sa dulo ("Follow", "I-comment!") |
| `terminal` | `lines[]` (`{cmd, highlight?, cue?}` o `{out}`), `prompt?`, `title?` | typing ng command, cursor, highlight ng isang bahagi |
| `story` | `src` (background, 1920x1080 o 1080x1920), `label?`, `sub?`, `walk?` (`"in"`) | story scene: buong frame ang larawan, mas malalaking character na naglalakad papasok |
| `phone` | `src?` (screenshot/video sa loob), `notification?` (`{title, body, app?, when?}`), `cue?`, `appIcon?`, `time?`, `date?`, `layout?` (`callout`/`center`) | phone mockup na may bumababang push notification (ping) kapag binanggit ang `cue` |
| `desktop-window` | `src?`, `title?`, `url?`, `states[]?` (`{label, tone, cue?}`), `noInternet?` (`{cue}`) | app window na may sync chip: hal. "Offline · 3 records waiting" → "Sending…" → "All sent" (chime) |
| `paper-chat` | `messages[]` (`{text?, photo?, from?, cue?}`), `papers?`, `title?` | nagpapatong-patong na papel + generic chat bubbles (walang brand o logo) |
| `kinetic` | `lines[]` (items; `*term*` = highlight), `sub?` | kinetic typography: salita-por-salita ang labas |

### Raw recording inside an animated phone

Use `phone` with `layout: "demo"` in **every scene** for a recording-only tutorial (no character or duplicate screenshot cards). The real video is the sole screen content. Add `recording: {start, end, actions}` with absolute source **seconds**. Each action has `{from, to, box: {x,y,w,h}, point?: [x,y], zoom?: 1..2.5, at?: sourceClickSeconds, cue?: "spokenWord"}`. `at` produces an arrow/ripple and click sound; omit it for a look-only spotlight. Intervals must not overlap. Inspect the recording first; never guess taps.

The area outside `box` dims while the original target stays bright. The entire phone pans/zooms; no recreated UI. A `cue` anchors the recorded click just after that narration word, so changing Edge to ElevenLabs retimes footage, highlights and sound together. `seconds` is a minimum scene duration in this layout. Keep ranges continuous, and stop before any personal credentials appear. English narration is allowed when explicitly requested by the user.

### Phone + text sa gilid (`layout: "side"`)

Para sa app-install o phone tutorial na **phone, text, at voice over lang** (walang character o captions): `phone` na may `layout: "side"` sa **bawat scene**. Malaking phone sa kaliwa, step text sa kanan. Halimbawa: `projects/idsc-app-install-v2/`.
- `src`: video recording (kasama ang `recording`, pareho ng "demo" sa itaas: spotlight, arrow, click, at cue) **o** full-page screenshot ng website (`.png`), na nag-i-scroll sa scene.
- Screenshot: `url`, `browser: "chrome" | "safari"` (Android o iOS na frame; sa Safari, umiilaw ang Share button pagbanggit ng "Share"), at `scroll: {start, end, focus?}` (bahagi ng scene na 0–1, at highlight box sa page pagkatapos mag-scroll).
- Text sa kanan: `step` (numero, may progress bar), `label` (`*salita*` = gold), `kicker` (chip kapag walang step), `sub`. Header: `appIcon` (logo) at `platform` (chip, default "ANDROID").
- Opening: `hero: true` (malaking logo, walang header) at `chips: ["Android", "iOS"]` (lumilitaw pagbanggit). `camera: "still"` = walang push-in sa scene (float at tilt lang).
- Galaw: laging buo ang phone. Kapag walang target, nagsi-sway ito pakaliwa at pakanan sa 3D at lumulutang. Sa bawat action, lumalapit ang phone (mga 1.35x, nakagitna ang target), tapos lumalayo. Sa action: `spotlight: false` = zoom lang (walang box o arrow); `outline: false` = walang box o dim, arrow at click lang.
- `watermarkLogo` (sa script): logo sa kanang-ibaba ng buong video.

### Story mode (higit sa 2 character, cinematic)
Mga field kada **scene** (hindi sa visual):
- `"cast": {"left": "bok", "right": "liza"}`: sino ang nasa eksena (puwedeng isa lang, o `{}` para walang tao). Ang scene na walang `cast` ay sumusunod sa nauna. Naglalakad papasok at palabas ang characters kapag nagbago ang cast, ang layout (story ↔ panel), o ang lugar ng `story`. May name tag sa unang labas: ilagay ang role sa `"tags"` ng script (hal. `{"liza": "CSWDO"}`). Kapag may `cast` ang kahit isang scene, ang cast lang ang ipinapakita (hindi na lahat ng nagsasalita).
- `"weather": {"rain": 0.8, "wind": 0.5, "dark": 0.7, "lightning": 2, "signal": "fade"}`: ulan (0–1), hangin, dilim, kidlat (`true` o bilang; may kulog), at "No signal" icon (`full`, `fade`, `none`, `back`). Unti-unting nagbabago mula sa naunang scene.
- `"ambience": "rain" | "storm"`: tunog ng ulan sa ilalim ng eksena.
- Ang music (`"music"`) ay kusang humihina habang may nagsasalita.

**Paglabas ng items (Style 2.0):** ang bawat item ng `pros-cons`, `ranking`, `chips`, `comparison`, `checklist`, `timeline`, at `bar-chart` ay lumalabas kapag **binanggit** na ito sa dialogue (word timings). Ang hinahanap ay ang unang salita ng item; kapag iba ang sasabihin, ilagay ang `"cue"`: `{"text": "Madaling ibalik", "cue": "ibalik"}`. Sa `terminal`, nagta-type ang command na may `cue` kapag binanggit ito; ang walang `cue` ay sunod-sunod. Siguraduhing binabanggit sa linya ang bawat item, sa parehong pagkakasunod-sunod.

Ang file paths (`src`, `image`, `logo`, `music`) ay hinahanap muna sa `projects/<slug>/` (hal. `assets/logo.png`), tapos sa `public/`. Ang `video` at `screenshot` ay puwedeng may `zoom` at `highlight`: pan at zoom ang camera papunta sa highlight ng bawat linya. Ang highlight coordinates ay fractions ng image (0–1): `x,y` = top-left corner at `w,h` = laki. Tingnan muna ang screenshot bago maglagay ng coordinates.

### File-based tutorial visuals (walang screenshots)

Para sa walkthrough ng studio docs, gamitin ang `editor` kaysa screenshot. Ang `file` at `paths` ay **repo-root relative**, gumagamit ng `/` (iba sa project-relative media `src`). Binabasa muli ang tunay na file sa bawat `npm run render`, `still`, at `thumbnail`; file-content edits lang ay hindi nangangailangan ng panibagong voice. Pagkatapos baguhin ang script/scene structure, patakbuhin ulit ang voice (cached) para i-update ang timeline. Para sa live Studio, i-refresh muna gamit ang `node scripts/tutorial_sources.mjs <slug>` at i-reload. Ang direct Remotion CLI ay kailangan din ng refresh na iyon.

```json
{"visual":{"type":"editor","file":"docs/MANUAL.md","paths":["docs/MANUAL.md","docs/HANDOFF-PROMPT.md"],"focus":{"heading":"Ang 5 hakbang"},"fontSize":26},
 "lines":[{"who":"kodi","text":"Dito ang unang hakbang.","focus":{"heading":"1. Kopyahin ang sample na pinakamalapit sa gusto mo"}},
          {"who":"isko","text":"Kita ko ang mga command!","focus":{"lines":[20,24]}}]}
```

- `focus`: **isa lang** sa `{ "heading": "eksaktong heading" }` o `{ "lines": [start, end] }`. Inclusive at **1-based** ang lines. Optional ang `#` sa heading. Dapat unique ang heading. Per-dialogue `focus` ang scroll/highlight; nananatili ang huling focus kung walang kasunod.
- `paths`: explicit list ng umiiral na files/folders; `/` sa dulo ng folder. Hindi ini-scan ang buong repo. Sa `file-tree`, `selectedPath` sa visual o dialogue ang pagpili.
- `chat.messages`: `{ "role": "user" | "assistant", "text": "...", "file": "repo/path.md", "code": true }`. Puwedeng text, file, o pareho (text muna, saka file). `message` sa visual/dialogue ang **0-based** message index; `focus` para sa napiling message; `copy: true` sa dialogue para sa visual Copy → Copied animation. **DEMO** ang label: huwag ipresenta bilang tunay na AI response.
- `agent-panel`: exactly one of `prompt` o `file`. Typed animation at “Hindi pa naipapadala”; walang totoong send, network request, o brand logo.
- `showAs` (editor, file-tree, agent-panel): palitan ang ipinapakitang text habang binabasa pa rin ang totoong file, hal. `"showAs": {"unang-video": "aking-video"}` para sa demo brief na iba ang folder sa itinuturo ng video. Ang `focus.heading` ay ayon sa ipinapakitang text.
- Font default 25–27px; `fontSize` 18–40. Panatilihing 25+ sa tutorial, mag-scroll sa mahahalagang linya kaysa paliitin ang buong dokumento. Tingnan ang horizontal **at** vertical stills.
- Text-only files hanggang 500 KB. Bawal ang paths sa labas ng repo, `.env*`, private/config directories at `*.local.*`. Ang blankong `projects/_template/accounts.local.md` lang ang exception; huwag punan iyon. Para sa napunang demo, gumawa ng hiwalay na malinaw na sample fixture, walang tunay na data.
- Nasa `docs/tutorial-visuals.md` ang kumpletong workflow. Test clip: `npm run render -- <slug> --frames=0-149 --preview` → `out/<slug>-test.mp4`. Full-size stills: `npm run still -- <slug> auto --scale=1`.

### Screenshot camera settings
Awtomatiko ang camera, kaya highlights lang ang ilalagay mo kada linya:

| Option | Saan | Ginagawa |
|---|---|---|
| `frame` | visual | `"browser"` (may URL bar, para lang sa **websites**), `"window"` (app window: VS Code, Settings, installer), `"none"` (walang chrome; para sa screenshot na may sarili nang browser/window UI, o images). Default: `browser` kapag may `url`, `none` sa `image`, `window` sa iba. |
| `fit` | visual | `"smart"` (default sa screenshot/video): pinupuno ang frame, at kapag matangkad o malaki ang image, ang bahaging may kinalaman lang ang ipinapakita. `"contain"` (default sa image): buong image, walang crop. |
| `zoom` | visual | Max zoom papunta sa highlight (hal. `1.5`). Hindi lalampas sa laki na buo pa ring kita ang highlight, kaya **gawing masikip ang highlight** (hal. pangalan lang ng file, hindi buong row) para may zoom. |
| `highlight` | line | Ang tinuturo. Kapag nasa labas ng view: magsisimula ang camera sa itaas, dahan-dahang mag-i-scroll papunta roon, tapos mag-zoom. May focus dim (35%, walang blur) sa paligid. |
| `highlight.cursor` | line | Optional `[x, y]` (fractions) kung saan mismo ituturo o iki-click ng cursor sa loob ng highlight, hal. ang toggle sa dulo ng isang row. Default: gitna. |
| `click` | line | `true` = iki-click ng cursor ang highlight (ripple + click sound). Para lang sa totoong click o pagpili; huwag sa "tingnan mo ito". |
| `cursor` | visual | `false` = walang cursor. |
| `sfx` | script | `false` = walang sound effects sa project. `sfxVolume` (default `1`) para hinaan o lakasan. |

Sound effects (synthesized, nasa `public/assets/sfx/`, gawa ng `node scripts/make_sfx.mjs`): **click** sa bawat `click`, **scroll** kapag nag-scroll ang camera, at mahinang **whoosh** kapag lumipat ng scene.

Halimbawa: tall na VS Code Explorer screenshot na nasa ibaba ang target:
```json
{"visual": {"type": "screenshot", "src": "assets/07-explorer.png", "frame": "window", "zoom": 1.5},
 "lines": [{"who": "kodi", "text": "Buksan ang *SETUP.md*.", "highlight": {"x": 0.085, "y": 0.814, "w": 0.35, "h": 0.021, "label": "SETUP.md"}, "click": true}]}
```

### Walang assets? Libreng SVG illustrations (ikaw ang gagawa)
Kapag walang logo, product photos, o background (at pinili ng user ang libreng drawings), **ikaw mismo ang magsusulat ng SVG files** sa `projects/<slug>/assets/`. Gumagana ang SVG sa `product.image`, `logo-intro.logo`, `image.src`, at `background`. Halimbawa: `projects/sample-bakery-ad/`.

| Asset | viewBox | Tips |
|---|---|---|
| Product (`pandesal.svg`) | `0 0 512 512` | Transparent na background. Isang produkto, gitna, may kaunting anino sa ilalim. Walang text. |
| Logo (`logo.svg`) | `0 0 512 512` | Bilog na badge (ilalagay sa puting bilog ng `logo-intro`). Maikling text lang, puwede ang `<textPath>` sa paikot. |
| Background (`store.svg`) | `0 0 1080 1920` (vertical) o `0 0 1920 1080` (horizontal) | Buong eksena (harap ng tindahan, kusina). Ilagay ang detalye sa itaas at ibaba; nasa gitna ang panel at captions. Walang tao. |

**Style (para tugma sa chibi characters):** flat, makapal na outline (`stroke="#3B2A20"`, 6–12px), malinis na hugis, mainit at makulay na palette, isang `radialGradient` o highlight stroke lang para sa "shine". Gumamit ng `<defs>` at `<use>` para sa paulit-ulit na hugis (tinapay sa estante, tiles, bricks). Font: `Arial Black, Arial, sans-serif`.

**Proseso:** isulat ang SVG → i-render bilang preview (still o contact sheet) at **TINGNAN** → ayusin kung may sablay (hal. linyang lumalabas sa hugis) → saka gamitin. Para sa **pekeng negosyo o sample**, lagyan ng "DEMO" ang logo, title, at CTA, at walang totoong numero o address.

**Mascot** (hal. pandesal na may mukha) na nagsasalita gaya nina Kodi at Pixie: tingnan ang "Mascot" sa **create-character** skill (`characters/pandi/`).

## Pacing
Ilagay sa `script.json` (at sa brief, seksyon A):
- `"pacing": "detailed"`: **default para sa lessons at tutorials.** Bawat konsepto: ano ito → bakit mahalaga → halimbawa → recap. Mas maraming paliwanag at halimbawa; huwag isiksik ang maraming konsepto. Bahagyang mas mahaba rin ang pahinga sa pagitan ng mga linya at eksena (para may oras umintindi ang manonood).
- `"pacing": "quick"`: para sa ads at teasers. Maiikling linya, mabilis na palitan ng eksena.
- Kapag masyadong maikli ang hinihinging haba para sa topic, **sabihin sa user** at magmungkahi ng mas mahabang video o series. Ang `projects/sample-style2` ay showcase (`quick`), hindi halimbawa ng totoong lesson.

## Style 2.0 (default): malinis at madaling panoorin
- **Maraming maliliit na eksena.** Isang ideya kada scene, 1–2 linya. Mas mabuti ang 10 maiikling scene kaysa 4 na mahaba.
- **Beat titles:** lagyan ng `"title"` (2–4 salita) ang bawat scene, hal. "Ano ang brief?", "Option A", "Malinis na!". Puwedeng palitan sa gitna gamit ang `"title"` sa line.
- **Chunk captions:** maiikling linya ang bagay (≤ 20 salita). Kusang hinahati sa 2–4 salita, at lumalabas lang habang binibigkas. Hindi hinahati ang `*multi-word term*`.
- **Poses:** automatic (`point` kapag may highlight, `thumbs-up` sa "Tama!/Oo!", `think` sa tanong, `wave` sa unang "Hi/Uy", `explain` sa lists at mahahabang linya). Ilagay ang `"pose"` kapag gusto mo ng iba, hal. `"hold"` habang may ipinapakitang data.
- **Theme:** kusang pinipili ayon sa `preset` (tutorial, programming-lesson, system-demo → `tzc-light`; business-ad → `brand`, kaya ilagay ang kulay ng negosyo). May background image ang scene? Kusang puti ang text.
- **Narrator mode:** isang character (mas malaki, ibabang kaliwa). Bagay sa lessons at ads. Isang `who` lang sa buong script.
- **Series:** `"series"` para sa brand chip, `EP` badge, at "Next: ..." card sa dulo (may progress dots kung may `total`).
- Para sa lumang itsura: `"theme": "tzc-dark"` at `"captions": {"style": "bubble"}`.
- Halimbawa ng lahat: `projects/sample-style2/script.json`.

## I-validate bago mag-voice
```bash
npm run validate -- <slug>
```
Tinitingnan nito ang JSON, visual types at required fields, kung umiiral ang files, highlight coordinates (0–1, nasa loob ng image), `step` numbers, at kung umiiral ang characters. Ayusin ang bawat ❌ bago ang `npm run voice`. Ang ⚠️ ay paalala lang (hal. mahabang linya).

## Lite mode (walang vision o mahinang model)
Gamitin kapag hindi mo kayang tingnan ang images, o sinabi ng user na libre o mahina ang model niya.
- **Kopyahin ang sample na pinakamalapit** at palitan ang laman, imbes na sumulat mula sa wala: `projects/sample-business-ad/script.json` (ad), `projects/sample-system-demo/script.json` (screenshots + highlights), `projects/sample-bakery-ad/script.json` (ad na SVG lang).
- **Mga ligtas na visual** (hindi kailangang makita ang image): `title`, `steps`, `flow`, `code`, `product`, `cta`, `logo-intro`, `none`.
  ```json
  {"visual": {"type": "steps", "title": "Recap", "steps": ["Mag-login", "I-click ang *Add*", "I-save"]},
   "lines": [{"who": "pixie", "text": "Una, mag-login.", "step": 0}, {"who": "pixie", "text": "Tapos *Add*.", "step": 1}]}
  ```
- **`screenshot` + `highlight`:** kopyahin lang ang `src` at `highlight` mula sa `captures.json`, o ang ibinigay ng user. Kung wala, walang `highlight` (buong screen lang).
- **Mga file:** gamitin lang ang files na nakalista ng `dir projects\<slug>\assets` (o `ls`). Huwag mag-imbento ng filename.
- **JSON rules na madalas masira:** double quotes (`"`) lang, walang comma pagkatapos ng huling item, walang `//` comments sa `.json`, at ang `step` ay nagsisimula sa `0`.
- **Mas maikli:** ≤ 20 salita kada linya, 4–8 scenes, magkapares ang `*asterisks*`.
- **Pagkatapos ng bawat edit:** `npm run validate -- <slug>` hanggang ✅, tapos ipa-check sa user ang `out/stills/` mula sa `npm run still -- <slug> auto`.

