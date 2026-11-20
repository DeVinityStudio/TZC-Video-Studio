# 🧭 timeline.json at word timings (para sa developers)

Gawa ng `npm run voice -- <slug>` ang `public/projects/<slug>/timeline.json`. Ito ang binabasa ng video engine (`src/`). Huwag itong i-edit nang mano-mano: i-edit ang `projects/<slug>/script.json`, tapos patakbuhin ulit ang `npm run voice`.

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

| Field | Ibig sabihin |
|---|---|
| `text` | Ang caption, kasama ang `*English term*` markup. Ito rin ang batayan ng `charStart`/`charEnd`. |
| `audio` | Path sa `public/`. May sariling folder ang bawat provider (`audio/edge/`, `audio/elevenlabs/`, ...). |
| `startFrame`, `durationInFrames` | Kailan at gaano katagal ang linya sa video. Galing sa totoong haba ng audio. |
| `words` | Isang entry kada caption word (bawat bahaging pinaghihiwalay ng espasyo sa `text`). |
| `words[].text` | Ang orihinal na salita sa caption, walang `*`, kasama ang bantas. **Hindi** ang respelling na binasa ng boses. |
| `words[].start`, `words[].end` | Segundo mula sa simula ng audio ng linya (hindi frame). Frame sa video = `startFrame + round(start × fps)`. |
| `words[].charStart`, `words[].charEnd` | Posisyon ng salita sa `text` (kasama ang `*`), para ma-match sa markup at styling. |
| `wordTiming` | Pinagmulan ng timings (tingnan sa ibaba). |

### Pinagmulan ng timings (`wordTiming`)

| Value | Saan galing | Gaano ka-eksakto |
|---|---|---|
| `edge` | Edge TTS WordBoundary events | Eksakto |
| `azure` | Azure Speech SDK WordBoundary events (kapag naka-install ang SDK) | Eksakto |
| `elevenlabs` | ElevenLabs `with-timestamps` (per character, pinagsama kada salita) | Eksakto |
| `provider-scaled` | May `"say"` ang linya (iba ang binasa sa caption): estimate na in-scale sa totoong haba ng pagsasalita | Tantiya |
| `estimate` | MMS, Google TTS, silent, Azure REST, o lumang cache na walang timing: hinati ayon sa dami ng letra at bantas | Tantiya |

Laging may `words` ang bawat linya, kahit estimate. Lumang `timeline.json` (bago ang feature na ito): walang `words`, kaya bumabalik ang captions sa lumang paraan (proportional sa haba ng linya).

## Paano ito ginagamit ng captions
`src/Captions.tsx`: sa bawat frame, kinukuha ang `charEnd` ng huling salitang nagsimula na (`start ≤ oras ng linya + 0.04s`), at iniilawan ang lahat ng caption token bago ang posisyong iyon. Para sa bagong caption style (hal. isang salita kada screen, bounce kada salita), gamitin ang `words[i].start`/`end` para sa animation, at ang `charStart`/`charEnd` para malaman kung English term ang salita (nasa loob ng `*...*` sa `text`).

## Cache
Sa tabi ng bawat audio ay may `.timing.json`: `{"spoken": "<text na binasa ng boses>", "timing": <raw timing ng provider>}`. Dito galing ang `words` tuwing `npm run voice` (kahit naka-cache ang audio). Raw formats:
- `{"kind": "words", "items": [[start, end, "salita"], ...]}` (Edge, Azure SDK)
- `{"kind": "chars", "chars": [...], "starts": [...], "ends": [...]}` (ElevenLabs)
- `null` (walang timings → estimate)

Ang code: `scripts/tts_providers.py` (`map_timings`) at `scripts/respell.py` (spoken text ↔ caption words).
