---
name: write-taglish-script
description: Paano sumulat ng Taglish dialogue script (projects/<slug>/script.json) para sa dalawang chibi characters na nag-uusap. Use when writing or editing any video script in this studio.
---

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
Kung mali ang bigkas ng TTS sa isang salita, gamitin ang `"say"` para sa TTS habang `"text"` ang lalabas sa caption:
```json
{"who": "kodi", "text": "I-type ang *SKU* ng produkto.", "say": "I-type ang es-key-yu ng produkto."}
```
Para sa paulit-ulit na salita, idagdag na lang sa `pronunciation` ng studio.config.json o ng script.

## Schema

```jsonc
{
  "title": "Header text sa itaas ng video",
  "format": "vertical",            // o "horizontal"
  "tts": "edge",                   // optional override ng provider para sa project na ito
  "theme": {"accent": "#FFD43B"},  // optional
  "music": "assets/music/bg.mp3",  // optional
  "cast": {"kodi": "left", "isko": "right"},  // optional: override kung saan nakapuwesto
  "scenes": [
    {
      "visual": { ...isa sa mga visual sa ibaba... },
      "seconds": 2,                // para lang sa scene na walang lines
      "lines": [
        {
          "who": "kodi",
          "text": "Caption na may *English Term*.",
          "say": "optional, iba ang babasahin ng TTS",
          "emotion": "happy",       // happy | excited | surprised | thinking | confused
          "highlight": {"x":0.3,"y":0.4,"w":0.4,"h":0.1,"label":"Sign In"},  // screenshot only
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
| `screenshot` | `src`, `url?`, `zoom?` (1.4–1.8 para sa vertical), `highlight?`, `cursor?`, `caption?` | showcase ng UI |
| `video` | `src`, `startFrom?` (frames), `muted?`, `url?` | screen recording ng system, AI-generated clip |
| `image` | `src`, `caption?` | diagram, photo, AI art |
| `code` | `code`, `filename?`, `highlightLines?` | programming lesson (typewriter effect) |
| `steps` | `title?`, `steps[]` | recap, how-to list |
| `flow` | `title?`, `nodes[]` | paano gumagana ang system (A ➜ B ➜ C) |
| `product` | `image?`, `name`, `price?`, `oldPrice?`, `tagline?`, `badges[]?` | ads: produkto + presyo |
| `cta` | `headline`, `sub?`, `contacts[]?` (`{icon,text}`), `button?` | ads: call to action |
| `logo-intro` | `logo?`, `name`, `tagline?` | brand intro |
| `none` | | chibis at captions lang |

Ang file paths (`src`, `image`, `logo`, `music`) ay hinahanap muna sa `projects/<slug>/` (hal. `assets/logo.png`), tapos sa `public/`. Ang `video` at `screenshot` ay puwedeng may `zoom` at `highlight`: pan at zoom ang camera papunta sa highlight ng bawat linya. Ang highlight coordinates ay fractions ng image (0–1): `x,y` = top-left corner at `w,h` = laki. Tingnan muna ang screenshot bago maglagay ng coordinates.
