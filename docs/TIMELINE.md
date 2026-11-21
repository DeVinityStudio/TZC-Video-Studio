# 🧭 timeline.json at word timings (para sa developers)

Gawa ng `npm run voice -- <slug>` ang `public/projects/<slug>/timeline.json`.
Ito ang binabasa ng video engine (`src/`).
Huwag itong i-edit nang mano-mano: i-edit ang `projects/<slug>/script.json`, tapos patakbuhin ulit ang `npm run voice`.

Types: `src/types.ts` (`Timeline`, `TimelineLine`, `WordTiming`).

## Bawat linya ng dialogue

```json
{
  "who": "kodi",
  "text": "Una, pupunta tayo sa *Login* page.",
  "audio": "projects/sample-system-demo/audio/edge/003-kodi-1a2b3c4d5e.mp3",
  "startFrame": 400,
  "durationInFrames": 168,
  "wordTiming": "edge",
  "words": [
    {"text": "Una,",    "start": 0.18, "end": 0.36, "charStart": 0,  "charEnd": 4},
    {"text": "pupunta", "start": 0.55, "end": 0.87, "charStart": 5,  "charEnd": 12},
    {"text": "tayo",    "start": 0.90, "end": 1.11, "charStart": 13, "charEnd": 17},
    {"text": "sa",      "start": 1.11, "end": 1.23, "charStart": 18, "charEnd": 20},
    {"text": "Login",   "start": 1.23, "end": 1.55, "charStart": 21, "charEnd": 28},
    {"text": "page.",   "start": 1.57, "end": 1.81, "charStart": 29, "charEnd": 34}
  ]
}
```

- `text`:
  Ang caption, kasama ang `*English term*` markup.
  Ito rin ang batayan ng `charStart`/`charEnd`.
- `audio`:
  Path sa `public/`.
  May sariling folder ang bawat provider (`audio/edge/`, `audio/elevenlabs/`, ...).
- `startFrame`, `durationInFrames`:
  Kailan at gaano katagal ang linya sa video. Galing sa totoong haba ng audio.
- `words`:
  Isang entry kada caption word (bawat bahaging pinaghihiwalay ng espasyo sa `text`).
- `words[].text`:
  Ang orihinal na salita sa caption, walang `*`, kasama ang bantas. **Hindi** ang respelling na binasa ng boses.
- `words[].start`, `words[].end`:
  Segundo mula sa simula ng audio ng linya (hindi frame).
  Frame sa video = `startFrame + round(start × fps)`.
- `words[].charStart`, `words[].charEnd`:
  Posisyon ng salita sa `text` (kasama ang `*`), para ma-match sa markup at styling.
- `wordTiming`:
  Pinagmulan ng timings (tingnan sa ibaba).

### Pinagmulan ng timings (`wordTiming`)

Laging may `words` ang bawat linya, kahit estimate.
Lumang `timeline.json` (bago ang feature na ito): walang `words`, kaya bumabalik ang captions sa lumang paraan (proportional sa haba ng linya).

#### `edge`

- **Saan galing:** Edge TTS WordBoundary events
- **Gaano ka-eksakto:** Eksakto

#### `azure`

- **Saan galing:** Azure Speech SDK WordBoundary events (kapag naka-install ang SDK)
- **Gaano ka-eksakto:** Eksakto

#### `elevenlabs`

- **Saan galing:** ElevenLabs `with-timestamps` (per character, pinagsama kada salita)
- **Gaano ka-eksakto:** Eksakto

#### `provider-scaled`

- **Saan galing:** May `"say"` ang linya (iba ang binasa sa caption): estimate na in-scale sa totoong haba ng pagsasalita
- **Gaano ka-eksakto:** Tantiya

#### `estimate`

- **Saan galing:** MMS, Google TTS, silent, Azure REST, o lumang cache na walang timing: hinati ayon sa dami ng letra at bantas
- **Gaano ka-eksakto:** Tantiya

## Style 2.0 fields

Sa itaas ng `timeline.json` (galing sa `script.json` at `studio.config.json`, buo na ang mga value):

- `theme`:
  Buong kulay: `name` (`tzc-light`, `tzc-dark`, `brand`), `mode` (`light` o `dark`), `background`, `surface`, `text`, `muted`, `accent` (dilaw), `primary` (purple), `good`, `bad`.
  Gamitin sa React: `useTheme()` mula sa `src/theme.ts`.
- `captions`:
  `{"style": "chunk" | "bubble" | "subtitle", "maxWords": 4}`
- `mode`, `narrator`:
  `dialogue` o `narrator`; sa narrator mode, ang id ng character na ipapakita
- `series`:
  `{brand, handle, episode, total, next}` o wala
- `preset`:
  Uri ng video kung nakalagay sa script

Sa scene: `title` (beat title).
Sa linya: `title` (bagong beat title simula sa linyang ito) at `pose` (`idle`, `point`, `thumbs-up`, `think`, `explain`, `wave`, `hold`).
Kapag walang `pose`, `autoPose()` sa `src/poses.ts` ang pumipili.

### Chunk captions

`makeChunks(text, words, maxWords)` sa `src/chunks.ts`: hinahati ang `words` sa 2–4 na salita.
Humihinto sa `.!?`, sa kuwit o tutuldok kapag may 2+ salita na, o sa katahimikang lampas 0.35s.
Hindi hinahati ang `*multi-word term*`, sumasama ang mga marker gaya ng "sa", "ang", "ng" sa kasunod na salita, at walang naiiwang nag-iisang salita kung kaya.
Sa render, lumalabas ang bawat salita sa sarili nitong `start` (walang salitang nakikita bago sabihin).

### Paglabas ng items

`revealFrames(scene, cues, fps)` sa `src/reveal.ts`: para sa bawat item ng `pros-cons`, `ranking`, `checklist`, at iba pa, hinahanap ang `cue` (o ang unang salita ng item) sa `words` ng mga linya ng scene.
Ang frame ng salitang iyon ang paglabas ng item.
Kapag hindi nabanggit: ang linyang may `step` na iyon, o ang i-th na linya.

## Paano ito ginagamit ng captions

Bubble style (`src/Captions.tsx`, `BubbleCaption`): sa bawat frame, kinukuha ang `charEnd` ng huling salitang nagsimula na (`start ≤ oras ng linya + 0.04s`), at iniilawan ang lahat ng caption token bago ang posisyong iyon.
Para sa bagong caption style (hal. isang salita kada screen, bounce kada salita), gamitin ang `words[i].start`/`end` para sa animation, at ang `charStart`/`charEnd` para malaman kung English term ang salita (nasa loob ng `*...*` sa `text`).

## Cache

Sa tabi ng bawat audio ay may `.timing.json`: `{"spoken": "<text na binasa ng boses>", "timing": <raw timing ng provider>}`.
Dito galing ang `words` tuwing `npm run voice` (kahit naka-cache ang audio).
Raw formats:
- `{"kind": "words", "items": [[start, end, "salita"], ...]}` (Edge, Azure SDK)
- `{"kind": "chars", "chars": [...], "starts": [...], "ends": [...]}` (ElevenLabs)
- `null` (walang timings → estimate)

Ang code: `scripts/tts_providers.py` (`map_timings`) at `scripts/respell.py` (spoken text ↔ caption words).
