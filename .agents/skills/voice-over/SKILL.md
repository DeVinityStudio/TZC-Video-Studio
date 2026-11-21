---
name: voice-over
description: Voice over / TTS para sa studio. Draft at final mode, pagpili ng provider (Edge libre, Azure official na may free tier, ElevenLabs bayad, MMS offline, Google libre), sariling boses (ElevenLabs voice clone), tamang bigkas ng English terms at pangalan (respelling, pronunciation map, npm run pronounce), at word timings. Use when the user asks about voices, TTS, voice cloning, "boses ko", pronunciation, or audio problems.
---
<!-- GENERATED mula sa .claude/skills/voice-over/SKILL.md ng "npm run sync-skills". Huwag i-edit dito: i-edit ang .claude/skills/voice-over/SKILL.md, tapos patakbuhin ang npm run sync-skills. -->

# Voice over

Ang provider settings ay nasa `studio.config.json → tts`. Ang boses ng bawat character ay nasa `characters/<id>/character.json → voices`. Paliwanag para sa user (presyo, license, paano kumuha ng Azure key): `docs/GUIDE.md` seksyon 4.

## Draft at final
```bash
npm run make -- <slug> --draft --preview   # tts.draftProvider (default edge): libre, pang-check
npm run make -- <slug> --final             # tts.finalProvider (default best): ElevenLabs kapag handa, kung hindi edge
npm run voice -- <slug> --final --dry-run  # provider, babasahin (may respelling), at dami ng characters; walang API call
```
- **Ipakita muna ang script at sabihin kung may bayad bago ang `--final`** kapag ElevenLabs o Azure (lampas sa free tier) ang lalabas. Gamitin ang `--dry-run` para malaman kung aling provider at ilang characters.
- Hiwalay ang cache kada provider (`public/projects/<slug>/audio/<provider>/`). Ligtas magpabalik-balik sa draft at final. Ang timing ng video ay laging galing sa totoong haba ng audio.
- Override kada project sa `script.json`: `"tts": {"draft": "edge", "final": "azure"}`, o `"tts": "edge"` para iisang provider. Kung may "Boses" sa `brief.md`, ilipat ito rito.
- Isang command lang ang `--provider <name>`: mas mataas ito sa lahat ng setting.

## Providers
| value | presyo | license | notes |
|---|---|---|---|
| `edge-multilingual` | Libre | ⚠️ Hindi official na API: personal at pag-aaral lang | Option (hindi default: tunog-English ang Tagalog). Multilingual voice kada character (`voices.multilingual`: Kodi Andrew, Pixie Ava, Isko Brian, Pandi Andrew na mataas ang pitch; `multilingualPitch`, `multilingualRate`). Hiwalay na binabasa ang Tagalog at English na bahagi (Taglish na pandiwa gaya ng "i-install" ay Tagalog), kaya English ang tunog ng English words. Naka-cache kada bahagi; eksakto ang word timings. Walang respelling (pero gumagana ang `pronunciation` para sa mga pangalan). |
| `edge-switch` | Libre | ⚠️ Pareho | fil-PH voice sa Tagalog + en-PH voice (`voices.en`, default James/Rosa ayon sa kasarian) sa English. |
| `edge` | Libre | ⚠️ Hindi official na API: personal at pag-aaral lang | **DEFAULT** (draft, at final kapag walang ElevenLabs). Tagalog ang tunog ng Tagalog; English words ay nire-respell. `fil-PH-AngeloNeural` (lalaki), `fil-PH-BlessicaNeural` (babae), `en-PH-JamesNeural`, `en-PH-RosaNeural`. May word timings. Kailangan ng internet. |
| `azure` | Libre hanggang 0.5M chars kada buwan (F0), tapos bayad | ✅ Official (Microsoft terms; sabihing synthetic ang boses) | `AZURE_SPEECH_KEY` + `AZURE_SPEECH_REGION` sa `.env`. Parehong voice names ng Edge (`voices.azure`, default ang `voices.edge`). Word timings kapag naka-install ang `azure-cognitiveservices-speech`; kung hindi, estimate. F0: 20 requests kada minuto (kusang naghihintay). |
| `elevenlabs` | Bayad (Free: 10k credits, walang commercial license) | ✅ Commercial sa Starter pataas | Pinaka-natural. `eleven_multilingual_v2` (may Filipino). Library voices o sariling boses. May word timings. **Hindi nire-respell ang text.** |
| `mms` | Libre, offline | ❌ CC-BY-NC 4.0 (non-commercial) | `facebook/mms-tts-tgl`. Optional install: `pip install -r requirements-offline.txt`. Isang boses; `voices.mms: "@1.15"` para ibahin ang pitch. Walang word timings. |
| `gtts` | Libre | ⚠️ Hindi official: personal at pag-aaral | Google Translate, `tl`. Isang boses: `"tl@0.88"` (mababa), `"tl@1.18"` (mataas). Backup kung down ang Edge. |
| `silent` | — | — | Walang tunog, tantiya ang haba. Pang-test ng visuals offline. |
| `best` / `auto` | — | — | ElevenLabs kapag may key at voice IDs ng lahat ng nagsasalita; kung hindi, `edge`. |

Para sa bayad na produkto o ad ng totoong negosyo: Azure o ElevenLabs (paid plan), hindi Edge, Google, o MMS. Sabihin ito sa user.

## Tamang bigkas (respelling)
Binabasa ng fil-PH voice ang English na parang Tagalog. Kaya sa `edge`, `azure`, `mms`, at `gtts`, kusang nire-respell ang mga naka-`*asterisk*` at ang mga kilalang English word (CMU Pronouncing Dictionary → Tagalog spelling): `*Homepage*` → "hom-peyj", `*OneDrive*` → "wan-drayb". Hindi nagbabago ang captions.

**Ikaw (ang agent) ang bahala sa mga pangalan at acronym na wala sa dictionary:**
1. Habang sinusulat ang script, ilista ang mga bagong pangalan ng system, brand, tao, at acronym (hal. E-LIKAS, StockWise, BDRRMO). Gamitin ang seksyon F ng `brief.md` kung meron.
2. Idagdag ang bigkas sa `"pronunciation"` ng `script.json` (Tagalog spelling na may gitling): `{"E-LIKAS": "i-li-kas", "BDRRMO": "bi-di-ar-ar-em-o"}`. Case-sensitive at buong salita. Puwede ang pangalang may espasyo (hal. `"VS Code": "vi-es kowd"`); hinahati ang bigkas sa bawat salita.
3. Suriin: `npm run voice -- <slug> --dry-run`. Nililista nito sa dulo ang "Hindi nire-respell". Ang English o pangalan doon ay dapat may entry (ayos lang ang Tagalog na salita).
4. Ipapakinig sa user ang mga duda: `npm run pronounce -- "E-LIKAS" "StockWise"` → `out/pronounce/*.mp3` (may `--provider`, `--project <slug>`, at `--dry-run`).
5. Para sa mga alternatibong bigkas, gamitin ang `"Label=bigkas"`: `npm run pronounce -- "Login-1=log-in" "Login-2=lag-in"` → `Login-1-edge.mp3`, ... Ipapili sa user, tapos ilagay ang napili sa `pronunciation`. May `--out <folder>` din.

Ang respelling ay sumusunod sa pantig ng English (closed syllables: `log-in`, `set-ings`, `ed-it`) at iniiwasan ang "gi"/"ge" sa simula ng pantig.

Iba pang ayos:
- Isang linya lang: `"say"` field (iba ang binabasa, pareho ang caption).
- Numero sa loob o katabi ng English term → English ("*Python 3*" → "three"). Presyo: `tts.respell.numbers.price` = `keep` (default) | `english` | `tagalog`.
- Paghahambing ng English na tono (pang-test, hindi default): `npm run english-test` → `out/pronounce/english-test/` (A respelling, B multilingual voice, C fil-PH + en-PH na palit-boses, D ElevenLabs).
- I-off ang respelling sa project: `"respell": false`. Dagdag o bawas na English words: `"respell": {"knownWords": ["checkout"], "skipWords": ["page"]}` (o sa `tts.respell` ng config).
- ElevenLabs: walang respelling. Kung may maling basa, `"pronunciationElevenlabs": {...}`.
- Mas mabagal o mabilis: `tts.edge.rate` o `tts.azure.rate` (hal. `"-5%"`).
- **Magkaibang boses kahit iisang Edge voice** (hal. dalawang lalaking character): sa `voices`, idagdag ang `"edgePitch": "+20Hz"` at/o `"edgeRate": "+10%"` (Azure: `azurePitch`, `azureRate`). Ganito ang ginawa kay `isko` para maiba siya kay `kodi`.

## Word timings
Bawat linya sa `timeline.json` ay may `words` (start/end kada caption word) at `wordTiming` (`edge`, `azure`, `elevenlabs`, o `estimate`). Ginagamit ito ng karaoke captions. Format: `docs/TIMELINE.md`.

## Sariling boses (ElevenLabs Instant Voice Clone)
1. Kailangan ang ElevenLabs paid plan (Starter pataas) at `ELEVENLABS_API_KEY` sa `.env`.
2. Ilagay ang 1–3 minutong malinis na recording sa `voice-samples/<character-id>/`.
3. `npm run clone-voice -- <character-id>`: ina-upload ito, at isinusulat ang `voice_id` sa `characters/<id>/character.json` na may `"voiceSource": "own"`.
4. `npm run make -- <slug> --final --provider elevenlabs` (o `npm run voice -- <slug> --provider elevenlabs --force`).

Para gumamit ng ibang ElevenLabs voice (hindi sariling boses): `npm run clone-voice -- --list`, tapos `npm run clone-voice -- kodi --use <voice_id>`.

Puwedeng magkaiba: halimbawa, si Kodi ay sariling boses mo at si Pixie ay library voice.

**Consent:** i-clone lang ang boses ng user mismo o ng taong malinaw na pumayag. Huwag mag-clone ng boses ng celebrity o ng ibang tao.

## Caching
Naka-cache ang audio kada provider ayon sa hash ng (provider, voice, binasang text). Ang binagong linya lang ang nire-regenerate, kaya nakakatipid ng ElevenLabs credits. Gamitin ang `--force` para ulitin lahat.

## Errors
- Walang key o hindi naka-install: malinaw ang mensahe ng `npm run voice` at `npm run pronounce` (kasama ang paano ayusin). Sabihin ito sa user; huwag ilagay ang key sa chat o sa script.
- Azure 401/403: mali ang key o region. Azure 429: rate limit ng F0 (kusang naghihintay at umuulit).
