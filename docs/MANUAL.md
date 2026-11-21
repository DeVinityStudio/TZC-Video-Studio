# ✍️ MANUAL: Gumawa ng video nang WALANG AI

Puwedeng gumawa ng video kahit walang AI agent.
Ikaw mismo ang magsusulat ng script sa isang file (`script.json`), at ang studio ang gagawa ng boses, animation, at MP4.

**Pinakabagay ito sa:** simpleng **business ads** (logo, produkto, presyo, contact) at **lessons** (title, steps, code, flow).
Kaya rin ang system demo gamit ang sarili mong screenshots, pero mas matagal dahil mano-mano ang highlights.

**Kailangan:** tapos na ang [SETUP.md](../SETUP.md) (hindi kailangan ang AI agent), at VS Code para sa pag-edit (nagiging pula ang mali sa JSON, kaya madaling makita).

---

## Ang 5 hakbang

### 1. Kopyahin ang sample na pinakamalapit sa gusto mo

Sa terminal ng VS Code (**Terminal → New Terminal**):
```
npm run new-project -- juan-milktea --from sample-business-ad
```
Gagawa ito ng `projects/juan-milktea/` na may kopya ng `script.json` at `assets/` ng sample.
Maliliit na letra at gitling lang ang pangalan.

| Sample | Para sa |
|---|---|
| `sample-business-ad` | ad na may logo, product photo, presyo, at contacts |
| `sample-bakery-ad` | ad na walang photos (ready-made SVG drawings, may mascot) |
| `sample-system-demo` | system demo gamit ang screenshots at highlights |
| `sample-horizontal` | parehong demo pero pang-YouTube (16:9) |

### 2. Ilagay ang mga picture mo

Ilagay ang logo, product photos, o screenshots sa `projects/juan-milktea/assets/`.
Sa script, isusulat mo ito bilang `"assets/pangalan-ng-file.png"`.

### 3. I-edit ang `script.json`

Buksan ang `projects/juan-milktea/script.json` sa VS Code at palitan ang mga text.
Paliwanag ng bawat bahagi ay nasa [ibaba](#paliwanag-ng-scriptjson).

### 4. I-check

```
npm run validate -- juan-milktea
```
- ✅ = ayos, ituloy.
- ❌ = may mali.
  Sinasabi nito kung saang scene at line, at kung paano ayusin (hal. *"scene 2, line 1: walang character na "maria""*).
  Ayusin, i-save, at ulitin hanggang ✅.
- ⚠️ = paalala lang (hal. masyadong mahaba ang linya). Puwedeng ituloy.

### 5. Gawin ang video

```
npm run make -- juan-milktea --preview
```
Buksan ang `out/juan-milktea-preview.mp4`.
Kapag okay na, gawin ang final (mas malinaw, mas matagal):
```
npm run make -- juan-milktea
```
→ `out/juan-milktea.mp4`

💡 Mabilis na silip bago ang buong video: `npm run voice -- juan-milktea`, tapos `npm run still -- juan-milktea auto` (mga picture sa `out/stills/`).
O `npm run studio` para sa live preview sa browser.

---

## Paliwanag ng script.json

Ganito ang hitsura (pinaikli):
```json
{
  "title": "Kape ni Tala",
  "format": "vertical",
  "theme": {"background": "#3B1F14", "accent": "#F5B041"},
  "scenes": [
    {
      "visual": {"type": "title", "title": "Kape ni Tala", "subtitle": "Milk Tea & Coffee", "emoji": "🧋"},
      "lines": [
        {"who": "pixie", "text": "Kuya! Pagod ka na ba?", "emotion": "excited"},
        {"who": "kodi", "text": "Sobra! Kailangan ko ng *milk tea*.", "emotion": "happy"}
      ]
    }
  ]
}
```

### Sa itaas (para sa buong video)

#### `title`

- **Ibig sabihin:** Pangalan ng video (lalabas sa itaas sa vertical)
- **Halimbawa:** `"Kape ni Tala"`

#### `format`

- **Ibig sabihin:** `"vertical"` (TikTok, Reels) o `"horizontal"` (YouTube)
- **Halimbawa:** `"vertical"`

#### `theme`

- **Ibig sabihin:** Kulay ng background at accent (hex color). Optional.
- **Halimbawa:** `{"background": "#3B1F14", "accent": "#F5B041"}`

#### `background`

- **Ibig sabihin:** Picture sa likod ng buong video. Optional.
- **Halimbawa:** `"assets/tindahan.svg"`

#### `scenes`

- **Ibig sabihin:** Listahan ng mga eksena, sunod-sunod
- **Halimbawa:** `[ {...}, {...} ]`

### Bawat scene

Bawat scene ay may **`visual`** (ano ang nasa screen) at **`lines`** (sino ang nagsasalita at ano ang sinasabi).

### `lines`: ang usapan

- `who`:
  Sino ang nagsasalita: `kodi` (teacher), `pixie` (learner), `isko` (estudyante), o `pandi` (pandesal mascot).
  Dalawa lang ang ipapakita nang sabay.
- `text`:
  Ang sasabihin, na lalabas din bilang caption.
  **Tagalog**, at English ang UI labels at technical terms na nakapaloob sa `*asterisk*` (hal. `"I-click ang *Login*."`).
  Mga 25 salita pababa.
- `emotion`:
  Optional: `happy`, `excited`, `surprised`, `thinking`, o `confused`
- `say`:
  Optional: kapag mali ang bigkas ng boses, isulat dito ang tamang bigkas.
  Ang `text` pa rin ang caption.
  Hal. `"say": "es-kyu-el"` para sa SQL.
- `highlight`:
  Para lang sa screenshot: ang box na ituturo (tingnan ang [Highlight coordinates](#highlight-coordinates)).
- `click`:
  Para lang sa screenshot: `true` kung iki-click ng cursor ang highlight.
- `step`:
  Para lang sa `steps` at `flow`: aling item ang lilitaw (nagsisimula sa `0`).

### `visual`: ano ang nasa screen

Sa `code`, ang `\n` ay bagong linya.
Kumpletong listahan ng options: `.claude/skills/write-taglish-script/SKILL.md`.

Ang bawat heading sa ibaba ay value ng `type`.

#### `title`

- **Ilagay:** `title`, `subtitle`, `emoji`
- **Halimbawa:** `{"type": "title", "title": "For Loop", "subtitle": "Python basics", "emoji": "🔁"}`

#### `logo-intro`

- **Ilagay:** `name`, `logo`, `tagline`
- **Halimbawa:** `{"type": "logo-intro", "logo": "assets/logo.png", "name": "Kape ni Tala", "tagline": "Milk Tea"}`

#### `product`

- **Ilagay:** `name`, `image`, `price`, `oldPrice`, `tagline`, `badges`
- **Halimbawa:** `{"type": "product", "image": "assets/milktea.png", "name": "Brown Sugar", "price": "₱79", "oldPrice": "₱99", "badges": ["Large"]}`

#### `cta`

- **Ilagay:** `headline`, `sub`, `contacts`, `button`
- **Halimbawa:** `{"type": "cta", "headline": "Order na!", "contacts": [{"icon": "📍", "text": "Marikina"}], "button": "Message us!"}`

#### `steps`

- **Ilagay:** `title`, `steps` (listahan)
- **Halimbawa:** `{"type": "steps", "title": "Recap", "steps": ["Mag-login", "I-click ang Add", "I-save"]}`

#### `flow`

- **Ilagay:** `title`, `nodes` (listahan)
- **Halimbawa:** `{"type": "flow", "title": "Paano gumagana", "nodes": ["User", "App", "Database"]}`

#### `code`

- **Ilagay:** `code`, `filename`, `highlightLines`
- **Halimbawa:** `{"type": "code", "filename": "loop.py", "code": "for i in range(3):\n    print(i)", "highlightLines": [1]}`

#### `screenshot`

- **Ilagay:** `src`, `url`, `zoom`, `frame`
- **Halimbawa:** `{"type": "screenshot", "src": "assets/01-login.png", "url": "myapp.test/login", "zoom": 1.6}`

#### `image`

- **Ilagay:** `src`, `caption`
- **Halimbawa:** `{"type": "image", "src": "assets/diagram.png"}`

#### `video`

- **Ilagay:** `src`, `startFrom`
- **Halimbawa:** `{"type": "video", "src": "assets/demo.mp4"}`

#### `editor`

- **Ilagay:** `file`, optional `paths`, `focus`
- **Halimbawa:** Totoong repo file, line numbers, scroll at highlight

#### `chat`

- **Ilagay:** `messages`, optional `message`, `focus`
- **Halimbawa:** Generic demo chat at code block na may Copy

#### `agent-panel`

- **Ilagay:** `prompt` o `file`
- **Halimbawa:** Typed prompt na hindi pa naka-send

#### `file-tree`

- **Ilagay:** `paths`, optional `selectedPath`
- **Halimbawa:** File/folder list na may highlight

#### `none`

- **Ilagay:** wala
- **Halimbawa:** `{"type": "none"}` (characters at captions lang)

### Tutorials na walang screenshots

Para sa tutorial ng files at prompts, puwedeng gamitin ang `editor`, `chat`, `agent-panel`, at `file-tree` nang walang screenshots.
May code examples at heading/line highlights sa [Tutorial visuals](tutorial-visuals.md).
Ang editor ay kumukuha ng tunay na file sa repo; ang chat ay malinaw na demo, hindi tunay na AI request.

### Mga madalas na mali sa JSON

- Gumamit ng **double quotes** `"..."`, hindi single quotes.
- **Comma** sa pagitan ng items, pero **walang comma** pagkatapos ng huling item sa listahan o object.
- Bawal ang comments (`//`) sa `.json`.
- Kapag may `"` sa loob ng text, isulat bilang `\"`.
- Huwag kalimutan ang pansara: bawat `{` ay may `}`, at bawat `[` ay may `]`.

Huwag mag-alala: sasabihin ng `npm run validate` kung saan ang mali.

---

## Highlight coordinates

Ang highlight ay ang box na ituturo at ia-zoom ng camera sa isang screenshot.
Isinusulat ito bilang **fractions mula 0 hanggang 1** (hindi pixels), para gumana kahit anong laki ng screenshot:
- `x`, `y` = kaliwang-itaas na kanto ng box
- `w`, `h` = lapad at taas ng box
- `label` = text na lalabas sa tabi (optional)

### Paraan A: mano-mano gamit ang Paint (Windows)

1. Buksan ang screenshot sa **Paint**.
   Sa ibaba ng window, nakasulat ang **laki ng image** (hal. `1440 × 900px`).
2. Itapat ang mouse sa **kaliwang-itaas** ng button o lugar na ituturo.
   Isulat ang numero sa ibaba (hal. `446, 347px`).
3. Itapat sa **kanang-ibaba** ng parehong lugar (hal. `986, 437px`).
4. I-compute (puwede ang calculator):
   - `x` = 446 ÷ 1440 = **0.31**
   - `y` = 347 ÷ 900 = **0.385**
   - `w` = (986 − 446) ÷ 1440 = **0.375**
   - `h` = (437 − 347) ÷ 900 = **0.1**
5. Isulat sa line:
   ```json
   {"who": "kodi", "text": "Ilagay ang *Email* mo dito.", "highlight": {"x": 0.31, "y": 0.385, "w": 0.375, "h": 0.1, "label": "Email"}}
   ```
6. `npm run validate -- <slug>`, tapos `npm run voice -- <slug>` at `npm run still -- <slug> auto` para makita kung tama ang puwesto.
   Ayusin ang numero kung kailangan.

💡 Gawing **masikip** ang box (sa mismong button o label lang) para mas malapit ang zoom.

### Paraan B: automatic gamit ang `npm run capture` (para sa web system)

Kung web system ang ipapakita at tumatakbo ito sa laptop mo, puwedeng ang studio ang kumuha ng screenshots at highlights:
1. Gumawa ng `projects/<slug>/demo-flow.json`: listahan ng pupuntahan at iki-click.
   Tingnan ang halimbawa sa `projects/sample-auto-demo/demo-flow.json` at ang paliwanag sa `.claude/skills/auto-demo/SKILL.md` (seksyon 3).
2. `npm run capture -- <slug> --draft`
3. Lalabas ang `projects/<slug>/captures.json` na may **eksaktong highlight** ng bawat click, at isang `script.draft.json` na puwede mong simulan.
   Kopyahin ang mga `highlight` papunta sa `script.json`.

---

## Boses

- Habang nag-e-edit: `npm run make -- <slug> --draft --preview` (libre at mabilis).
  Pang-final: `npm run make -- <slug> --final`.
- Mali ang bigkas ng English o pangalan?
  Pakinggan muna: `npm run pronounce -- "E-LIKAS"`, tapos idagdag sa `pronunciation`.
  Lahat ng options: [GUIDE.md](GUIDE.md#4-boses).
- Mali ang bigkas: gamitin ang `say` sa line, o idagdag sa `pronunciation` ng `studio.config.json`.
- Pang-test ng visuals nang walang internet: `npm run make -- <slug> --preview --provider silent`.

## Kapag may error

### ❌ galing sa `npm run validate`

- Basahin ang mensahe: sinasabi nito ang scene, line, at ayos.

### "Walang file '...'"

- Mali ang pangalan ng file o wala sa `projects/<slug>/assets/`.
- Tingnan ang spelling at extension (`.png` vs `.jpg`).

### "Unknown character"

- Ang `who` ay dapat isa sa mga folder sa `characters/` (hal. `kodi`, `pixie`).

### Walang boses

- Kailangan ng internet ang Edge TTS.
- Patakbuhin ang `npm run check`.

### Lumalabas ang "Usage" kahit tama ang command

- Gumamit ng Command Prompt o ng [direktang command](../SETUP.md#direktang-commands-kapag-may-problema-ang-npm-run).

### Iba pa

- Tingnan ang [Mga karaniwang problema](../SETUP.md#mga-karaniwang-problema).
