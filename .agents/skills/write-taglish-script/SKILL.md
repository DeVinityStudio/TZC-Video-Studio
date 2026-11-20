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
  "title": "Header text sa itaas ng video",
  "format": "vertical",            // o "horizontal"
  "tts": {"draft": "edge", "final": "azure"}, // optional: provider kada mode (o "edge" para iisa). Tingnan ang voice-over skill
  "pronunciation": {"E-LIKAS": "i-li-kas"},   // bigkas ng mga pangalan at acronym na wala sa dictionary
  "respell": true,                 // optional: false = huwag i-respell ang English terms (default true)
  "theme": {"accent": "#FFD43B"},  // optional
  "music": "assets/music/bg.mp3",  // optional
  "background": "assets/bakery-front.svg", // optional: image sa likod ng buong video (SVG/PNG/JPG, pinupuno ang frame)
  "backgroundDim": 0.35,           // optional: dilim ng background para mabasa ang captions (default 0.35)
  "cast": {"kodi": "left", "isko": "right"},  // optional: override kung saan nakapuwesto
  "sfx": true,                    // optional: click/scroll/whoosh sound effects (default on; false = off)
  "scenes": [
    {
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
          "step": 2                 // steps/flow: aling item ang ire-reveal ng linyang ito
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
| `steps` | `title?`, `steps[]` | recap, how-to list |
| `flow` | `title?`, `nodes[]` | paano gumagana ang system (A ➜ B ➜ C) |
| `product` | `image?`, `name`, `price?`, `oldPrice?`, `tagline?`, `badges[]?` | ads: produkto + presyo |
| `cta` | `headline`, `sub?`, `contacts[]?` (`{icon,text}`), `button?` | ads: call to action |
| `logo-intro` | `logo?`, `name`, `tagline?` | brand intro |
| `none` | | chibis at captions lang |

Ang file paths (`src`, `image`, `logo`, `music`) ay hinahanap muna sa `projects/<slug>/` (hal. `assets/logo.png`), tapos sa `public/`. Ang `video` at `screenshot` ay puwedeng may `zoom` at `highlight`: pan at zoom ang camera papunta sa highlight ng bawat linya. Ang highlight coordinates ay fractions ng image (0–1): `x,y` = top-left corner at `w,h` = laki. Tingnan muna ang screenshot bago maglagay ng coordinates.

### Screenshot camera, frame, at sound (para sa `screenshot`, `video`, `image`)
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

