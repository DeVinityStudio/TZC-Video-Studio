---
name: voice-over
description: Voice over / TTS para sa studio. Paano pumili ng provider (Edge libre, Google libre, ElevenLabs bayad), paano gamitin ang sariling boses (ElevenLabs voice clone), at pag-ayos ng pronunciation. Use when the user asks about voices, TTS, voice cloning, "boses ko", or audio problems.
---
<!-- GENERATED mula sa .claude/skills/voice-over/SKILL.md ng "npm run sync-skills". Huwag i-edit dito: i-edit ang .claude/skills/voice-over/SKILL.md, tapos patakbuhin ang npm run sync-skills. -->

# Voice over

Ang provider settings ay nasa `studio.config.json → tts`. Ang boses ng bawat character ay nasa `characters/<id>/character.json → voices`.

## Providers (`tts.provider`)
| value | presyo | notes |
|---|---|---|
| `auto` | — | ElevenLabs kung may `ELEVENLABS_API_KEY` **at** lahat ng characters ay may `voices.elevenlabs`. Kung kulang, Edge. **Default.** |
| `edge` | Libre | Microsoft neural voices: `fil-PH-AngeloNeural` (lalaki), `fil-PH-BlessicaNeural` (babae), `en-PH-JamesNeural`, `en-PH-RosaNeural`. Kailangan ng internet. |
| `gtts` | Libre | Google Translate TTS, `tl`. Isang boses lang kaya may pitch suffix para mag-iba: `"tl@0.88"` (mababa), `"tl@1.18"` (mataas). Backup kung down ang Edge. |
| `elevenlabs` | Bayad | Pinaka-natural. Model: `eleven_multilingual_v2` (may Filipino). Puwede ang library voices o **sariling boses**. |
| `silent` | — | Walang tunog, tinatantya ang haba. Pang-test ng visuals offline. |

Per-project override: `"tts": "elevenlabs"` sa script.json, o `npm run voice -- <slug> --provider edge`.

## Sariling boses (ElevenLabs Instant Voice Clone)
1. Kailangan ang ElevenLabs paid plan (Starter pataas) at `ELEVENLABS_API_KEY` sa `.env`.
2. Ilagay ang 1–3 minutong malinis na recording sa `voice-samples/<character-id>/`.
3. `npm run clone-voice -- <character-id>`: ina-upload ito, at isinusulat ang `voice_id` sa `characters/<id>/character.json` na may `"voiceSource": "own"`.
4. `npm run voice -- <slug> --force` para i-regenerate gamit ang bagong boses.

Para gumamit ng ibang ElevenLabs voice (hindi sariling boses): `npm run clone-voice -- --list`, tapos `npm run clone-voice -- kodi --use <voice_id>`.

Puwedeng magkaiba: halimbawa, si Kodi ay sariling boses mo at si Pixie ay library voice.

**Consent:** i-clone lang ang boses ng user mismo o ng taong malinaw na pumayag. Huwag mag-clone ng boses ng celebrity o ng ibang tao.

## Caching
Naka-cache ang audio ayon sa hash ng (provider, voice, text). Ang binagong linya lang ang nire-regenerate, kaya nakakatipid ng ElevenLabs credits. Gamitin ang `--force` para ulitin lahat.

## Pronunciation fixes
- Isang beses lang: `"say"` field sa line.
- Paulit-ulit: `pronunciation` map sa config (`"SQL": "es-kyu-el"`). Case-sensitive at buong salita lang.
- Mas mabagal o mabilis: `tts.edge.rate` (hal. `"-5%"`, `"+10%"`).
- **Magkaibang boses kahit iisang Edge voice** (hal. dalawang lalaking character): sa `characters/<id>/character.json`, idagdag sa `voices` ang `"edgePitch": "+20Hz"` (mas mataas, mas bata) at/o `"edgeRate": "+10%"`. Ganito ang ginawa kay `isko` para maiba siya kay `kodi`.
