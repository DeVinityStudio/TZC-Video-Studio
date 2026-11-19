# Voice samples (para sa sariling boses)

Ilagay dito ang recordings ng boses mo, isang folder kada character:

```
voice-samples/
└── kodi/
    ├── sample1.mp3
    ├── sample2.mp3
    └── sample3.m4a
```

Tips para maganda ang clone:
- 1–3 minuto total ay sapat na para sa ElevenLabs *Instant Voice Clone*. Mas mahaba = mas kahawig.
- Tahimik na kwarto, walang music o echo, isang tao lang ang nagsasalita.
- Magsalita nang natural sa **Taglish**, sa paraang gusto mong marinig sa video (halimbawa, basahin ang isang sample script).
- mp3, wav, m4a ay puwede.

Tapos patakbuhin:

```bash
npm run clone-voice -- kodi
```

**Mahalaga:** Boses mo lang (o ng taong pumayag) ang i-clone.
