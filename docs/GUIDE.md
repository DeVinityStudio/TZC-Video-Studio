# 📖 GUIDE: Paano gumawa ng video

> 💡 Tip: Sa VS Code, pindutin ang Ctrl + Shift + V para makita ang file na ito nang maayos (Markdown Preview).

Bago ito, tapusin muna ang [SETUP.md](../SETUP.md) at pumili ng AI agent ([AI-AGENTS.md](AI-AGENTS.md)).
Walang AI?
Basahin ang [MANUAL.md](MANUAL.md).

## 1. Video ng system (hal. capstone)

### Gumawa ng project

Sa terminal ng VS Code (maliliit na letra at gitling lang ang pangalan):
```
npm run new-project -- juan-inventory-demo
```
Gagawa ito ng `projects/juan-inventory-demo/` na may `brief.md` at `accounts.local.md`.
Gumamit ng sariling pangalan para hindi magka-conflict sa updates.

### Sagutan ang brief

🎥 Video: [Tutorial #2: Paano sagutan ang brief (5 min)](https://youtu.be/BQm8zafzyNs)

- Sagutan ang `brief.md`: tungkol sa video, sa system, paano ito patakbuhin, at ang features na ipapakita.
  May halimbawa sa bawat tanong.
- Mas mabilis: kung may ChatGPT, Claude, o Gemini chat na tumulong gumawa ng system ninyo, ipasagot doon gamit ang [HANDOFF-PROMPT.md](HANDOFF-PROMPT.md).
  I-check ang sagot, dahil puwedeng magkamali ang AI.
- Ilagay ang test accounts sa `accounts.local.md`, isang block kada role.
  Hindi ito napupunta sa GitHub.
  Test accounts lang, hindi totoong account.

### Ilagay ang code ng system

Kung nasa ibang folder ang code (Desktop, Downloads, at iba pa), i-import ito sa `sources/`:

1. Sa File Explorer, right-click ang folder → **Copy as path** (Windows 10: Shift + right-click).
2. Sa terminal, i-paste sa loob ng `" "`:
   ```
   npm run import -- "C:\Users\juan\Desktop\Inventory System"
   ```

Hindi kinokopya ang mabibigat na files (node_modules, vendor, .git, build, logs, at video na lampas 50MB).

- Laravel o PHP?
  Tingnan ang [LARAGON.md](LARAGON.md).
  Kung nasa `C:\laragon\www\` na ang project, hindi na kailangang i-import.
- XAMPP project sa `C:\xampp\htdocs\`?
  Hindi na rin kailangang i-import.
  Isulat lang ang path at URL sa brief.

<details>
<summary>Ipapasa sa ka-grupo? (--zip at .env)</summary>

Kinokopya ng import ang `.env` ng project dahil kailangan ito para tumakbo, pero local lang ito sa laptop mo.
Idagdag ang `--zip` para sa malinis na `sources/<pangalan>.zip` na walang `.env`, na puwedeng ipasa.

</details>

### Mag-prompt

Sa AI agent mo:
> Gawa ng video gamit ang projects/juan-inventory-demo/brief.md

Ito ang gagawin ng agent:
1. Babasahin ang brief, ang accounts, at ang code. Itatanong lang ang kulang.
2. Ipapakita muna ang plano (features, paano patakbuhin, mga iiwasan) bago magpatakbo ng kahit ano.
3. Patatakbuhin ang system at ire-record ang demo (screenshots, video, at automatic na highlights).
4. Isusulat ang Taglish script at ipapakita sa iyo.
   Dito ka mag-request ng pagbabago.
5. Gagawin ang boses at ang video → `out/<project>.mp4`.

Mobile app o hindi mapatakbo ang system?
Mag-screen record sa phone o emulator, at ilagay sa `projects/<slug>/assets/`.

## 2. Ibang klase ng video

Isang prompt lang, kahit walang brief.
Ang agent ang magtatanong ng kulang at magpapakita muna ng script.

- **Business ad:** *"Gawa ng 30-second TikTok ad para sa milk tea shop ko na 'Sip ni Ana'. Brown sugar milk tea ₱79. Nasa projects/sipniana/assets ang logo."*
- **Tutorial:** *"Tutorial kung paano mag-reset ng password sa system namin."*
- **Programming lesson:** *"Lesson tungkol sa for loop sa Python para sa 1st year IT students. Vertical, mga 1 minute."*
- **Walang logo o photos:** *"Gawa ng ad para sa karinderya ko. Wala akong logo o litrato, ikaw na ang mag-drawing, may mascot na adobo."*
- **May gustong gayahin:** Ilagay ang picture o video sa `projects/<slug>/references/`, tapos: *"Gayahin ang style nito."*

Libre ang SVG drawings.
May AI images din (may bayad), pero para sa totoong negosyo, mas mabuti ang totoong litrato.
Halimbawa: `projects/sample-bakery-ad`.

Libre o mahina ang AI model mo (hal. hindi nito nakikita ang screenshots)?
Sabihin: *"Gamitin ang lite mode."* Detalye sa [AI-AGENTS.md](AI-AGENTS.md#-lite-mode).

## 💡 Makatipid sa AI usage

Ang AI agent ay para sa **paggawa at pag-aayos ng script**.
Ang final na video ay isang command lang na kaya mong patakbuhin mismo, kaya **zero AI usage** ito:
```
npm run make -- <slug> --final
```
Lumalabas ang "Usage" sa PowerShell (kinakain ang `--`)?
Gamitin ang direktang command:
```
node scripts/make.mjs <slug> --final
```

**Ang daloy:**
1. Ipagawa sa AI agent ang script at ang draft (`--draft`, libreng boses).
2. Panoorin ang draft at sabihin sa AI ang dapat ayusin.
   Ulitin hanggang okay na.
3. Ikaw mismo ang magpatakbo ng `--final` (ang command sa itaas).
4. Buksan ang `out/<slug>.mp4`.

### Iba pang command na kaya mo nang walang AI

#### Tingnan ang ilang frame

- **Command:** `npm run still -- <slug> auto`
- **Direktang command:** `node scripts/still.mjs <slug> auto`

#### Mabilis na preview

- **Command:** `npm run render -- <slug> --preview`
- **Direktang command:** `node scripts/render.mjs <slug> --preview`

#### I-check ang script

- **Command:** `npm run validate -- <slug>`
- **Direktang command:** `node scripts/validate_script.mjs <slug>`

#### Pakinggan ang bigkas

- **Command:** `npm run pronounce -- "E-LIKAS"`
- **Direktang command:** `node scripts/py.mjs scripts/pronounce.py "E-LIKAS"`

### Mga tip

- Kumpletuhin ang `brief.md`. Mas kaunti ang tanong ng AI, mas kaunti ang usage.
- Gamitin ang AI sa mahihirap na bahagi: pagsulat ng script, auto-demo, at pag-check ng stills.
  Ang pagpapatakbo ng commands ay kaya mo na.
- Isang mensahe na may lahat ng ayos ("Palitan ang linya 3, paikliin ang scene 5, ayusin ang highlight sa scene 7") ay mas tipid kaysa tatlong magkakahiwalay na mensahe.

**ElevenLabs credits:** sa `--final` lang ito nagagastos (libre ang `--draft`).
Naka-cache ang audio, kaya ang binagong linya lang ang muling ginagawa.
Huwag gumamit ng `--force` maliban kung kailangan, dahil uulitin nito ang lahat ng linya (at gagastos ulit).

## Style ng video (Style 2.0)

Ang default: maliwanag na background, maiikling captions na lumalabas habang binibigkas, maikling title sa itaas na nagbabago, at mga character na kumikilos.
Sabihin lang sa AI agent kung iba ang gusto mo, o ilagay sa `script.json`.

- **Kulay:** `"theme": "tzc-light"` (default), `"tzc-dark"` (ang lumang purple), o kulay ng negosyo: `{"name": "brand", "background": "#3B1F14", "accent": "#F5B041"}`
- **Captions:** `"captions": {"style": "chunk"}` (default: 2–4 salita), `"bubble"` (buong pangungusap, ang luma), o `"subtitle"` (malinis na text sa ibaba, bagay sa defense)
- **Bilis ng paliwanag:** `"pacing": "detailed"` (lessons at tutorials: bawat konsepto may ano, bakit, halimbawa, at recap) o `"quick"` (ads at teasers).
  Kapag maikli ang haba para sa topic, magmumungkahi ang AI agent ng mas mahabang video o series.
- **Isa o dalawang character:** `"mode": "dialogue"` (default) o `"narrator"` (isang mas malaking character; bagay sa lessons at ads)
- **Title sa itaas:** `"title": "Ano ang brief?"` sa bawat scene (2–4 salita)
- **Kilos ng character:** `"pose"` sa linya: `point`, `thumbs-up`, `think`, `explain`, `wave`, `hold`.
  Kapag wala, ang engine ang pipili.
- **Series:** `"series": {"handle": "@tzc.studio", "episode": 2, "total": 5, "next": "Branches at merge"}` → brand chip, "EP 2", at "Next" card sa dulo

Kusang pinipili ang kulay ayon sa uri ng video (`"preset"`): light para sa tutorial, lesson, at system demo; kulay ng negosyo para sa ad.

<details>
<summary>Mga bagong visual (pros-cons, ranking, checklist, at iba pa)</summary>

Lumalabas ang bawat item kapag binanggit na sa usapan.

| Visual | Para saan |
|---|---|
| `pros-cons` | Berdeng PROS at pulang CONS |
| `ranking` | Top list: #1, #2, #3 na may icon |
| `chips` | Maliliit na tags (tools, features) |
| `comparison` | Table ng mga option |
| `checklist` | Mga item na nache-check isa-isa |
| `timeline` | Mga yugto o daloy |
| `bar-chart` | Simpleng bars na may numero |
| `strike` | ~~mali~~ → tama |
| `cta-button` | Malaking button sa dulo ("Follow", "I-comment!") |
| `terminal` | Command na tina-type, may highlight sa isang bahagi |

Halimbawa ng lahat: `projects/sample-style2` (`npm run make -- sample-style2 --draft --preview`).
Schema: `.claude/skills/write-taglish-script/SKILL.md`.

</details>

## 3. Characters

- **Gamitin ang meron:** `kodi` (teacher), `pixie` (learner), `isko` (estudyante), `pandi` (pandesal mascot).
- **Bago mula sa description:** *"Gawa ng bagong character: si Maya, babaeng nurse, mahabang buhok, naka-blue na uniform."*
- **Mula sa picture:** ilagay sa `characters/refs/`, tapos: *"Gawin mong chibi character ito."* Sariling picture o drawing lang.
  Bawal ang kopya ng sikat na anime o cartoon.
- **AI art (may bayad):** kailangan ng [API key](#api-keys-optional).
  Sabihin: *"Gamitin natin ang AI art para sa characters."*
- **Poses:** may 7 kilos ang bawat character (idle, point, thumbs-up, think, explain, wave, hold).
  Tingnan: `npm run character -- preview kodi` → `characters/kodi/preview.png`.
  Gumagana agad sa SVG characters.
  Para sa image characters (AI art o sariling drawing), kailangan ng hiwalay na image kada pose.

<details>
<summary>Libreng tools para sa character art at poses</summary>

Na-check sa official pages noong 2026-11-20.
Pabago-bago ang libreng limits, kaya i-check ulit sa site.
Hindi na-verify (hindi ma-access ang official pages): ChatGPT, Adobe Firefly, Canva, at Leonardo.

### [Gemini app](https://support.google.com/gemini/answer/14286560) (Google)

- **Libre:** Oo, "standard limits" (may daily limit sa images, hindi nakasulat ang bilang).
  18 pataas lang.
- **Pare-parehong character:** Oo: mag-upload ng image at ipa-edit ("subject consistency")
- **Background:** Hindi na-verify.
  Ang studio ang nagtatanggal ng plain background sa import.
- **Gamit sa bayad na proyekto:** Walang malinaw na pahayag ("use discretion before you rely on, publish...").
  May invisible na SynthID watermark.

### [Bing Image Creator](https://www.bing.com/images/create) (Microsoft)

- **Libre:** Oo, gamit ang personal Microsoft account (hindi work o school account).
  15 fast creations kada araw.
- **Pare-parehong character:** May upload at edit ng sariling image
- **Background:** May Background Remover
- **Gamit sa bayad na proyekto:** Hindi tahasang sinabi.
  "Microsoft does not claim ownership" ng gawa mo.

### [Krita](https://krita.org/en/)

- **Libre:** Oo, open source (GPL v3)
- **Pare-parehong character:** Ikaw ang magdo-drawing o mag-e-edit (hal. ibang braso)
- **Background:** PNG na may transparency
- **Gamit sa bayad na proyekto:** Oo: "free to use Krita for any purpose, including the creation of commercial work"

### Paano gumawa ng pose

1. Gamitin ang `idle.png` ng character bilang base.
2. Sa Gemini o Bing: i-upload ito at sabihin, hal. *"Same character, same art style and colours, plain white background. Now pointing up and to the side with the index finger."*
3. I-download ang PNG.
   Optional: ipa-edit ulit na bukas ang bibig, para sa talking version.
4. I-import (tinatanggal ang background at inaayon sa base):
   ```
   npm run gen-character -- maya --pose point --import point.png point-talk.png
   ```
5. Tingnan: `npm run character -- preview maya`

May API key (OpenAI o Gemini) at handang magbayad?
Ang studio na ang gagawa ng poses mula sa base: `npm run gen-character -- maya --poses all --poses-only --dry-run` (tingnan muna kung ilang image ang may bayad).

</details>

## 4. Boses

### Draft at final

Dalawang mode para hindi masayang ang pera habang nag-e-edit:
```
npm run make -- <slug> --draft --preview   # mabilis at libre (Edge, Tagalog voice): pang-check ng script at visuals
npm run make -- <slug> --final             # pinakamagandang boses na available sa iyo
```
- `--final` = ElevenLabs (kung may key at voice IDs); kung wala, Edge (Tagalog voice) din.
  Para sa Azure: `"tts": {"final": "azure"}`.
- Hiwalay ang cache ng bawat provider.
  Ligtas magpabalik-balik: hindi nabubura ang final audio kapag nag-draft ka ulit, at ang binagong linya lang ang ginagawa ulit.
- Laging tama ang timing ng video, dahil kinukuha ito sa totoong haba ng boses ng provider na ginamit.
- Gusto mong makita muna ang babasahin at ang dami ng characters nang walang bayad?
  `npm run voice -- <slug> --final --dry-run`

<details>
<summary>Palitan ang default (studio.config.json o kada project)</summary>

- Para sa lahat: `tts.draftProvider` at `tts.finalProvider` sa `studio.config.json`.
- Kada project, sa `script.json`: `"tts": {"draft": "edge", "final": "azure"}`.
  O `"tts": "edge"` para iisang provider lang.
- Puwede ring isulat sa `brief.md` (Boses).
  Ang AI agent ang maglilipat nito sa `script.json`.
- Mga value: `edge`, `edge-multilingual`, `edge-switch`, `azure`, `elevenlabs`, `mms`, `gtts`, `silent`, `best` at `auto` (ElevenLabs kapag handa, kung hindi `edge`).

</details>

### Mga provider

#### Edge multilingual (`edge-multilingual`)

- **Presyo:** Libre
- **Kalidad:** English ang tunog ng English words, pero tunog-English din ang Tagalog
- **Tagalog:** ⚠️ Multilingual voices (Andrew, Ava, Brian)
- **License:** ⚠️ Personal at pag-aaral lang
- **Kailan gagamitin:** Option

#### Edge palit-boses (`edge-switch`)

- **Presyo:** Libre
- **Kalidad:** fil-PH sa Tagalog, en-PH (James, Rosa) sa English
- **Tagalog:** ✅ Angelo, Blessica
- **License:** ⚠️ Personal at pag-aaral lang
- **Kailan gagamitin:** Option

#### Edge Tagalog (`edge`)

- **Presyo:** Libre
- **Kalidad:** fil-PH voice + respelling ng English
- **Tagalog:** ✅ Angelo, Blessica
- **License:** ⚠️ Personal at pag-aaral lang
- **Kailan gagamitin:** **Default** (draft, at final kapag walang ElevenLabs)

#### Azure AI Speech (`azure`)

- **Presyo:** Libre hanggang 0.5M characters kada buwan (F0), tapos bayad
- **Kalidad:** Maganda (parehong voices ng Edge, official)
- **Tagalog:** ✅ Angelo, Blessica
- **License:** ✅ Official na serbisyo, may terms ng Microsoft
- **Kailan gagamitin:** Libreng final, o kung kailangan ng official na serbisyo

#### ElevenLabs (`elevenlabs`)

- **Presyo:** Bayad (may libreng 10k credits kada buwan)
- **Kalidad:** Pinaka-natural, puwede ang sariling boses
- **Tagalog:** ✅ Filipino
- **License:** ✅ Commercial sa Starter pataas
- **Kailan gagamitin:** Final ng mahalagang video

#### MMS offline (`mms`)

- **Presyo:** Libre, offline
- **Kalidad:** Simple, isang boses lang
- **Tagalog:** ✅ Tagalog
- **License:** ❌ Non-commercial (CC-BY-NC 4.0)
- **Kailan gagamitin:** Walang internet

#### Google TTS (`gtts`)

- **Presyo:** Libre
- **Kalidad:** Medyo robotic, isang boses
- **Tagalog:** ✅ `tl`
- **License:** ⚠️ Personal at pag-aaral lang
- **Kailan gagamitin:** Backup kung down ang Edge

> ⚠️ **Hindi official na API ang Edge TTS at Google TTS.** Ginagamit ng Edge TTS ang online text-to-speech ng Microsoft Edge browser.
> Ayos ito sa pag-aaral, school projects, at personal na videos, pero hindi para sa bayad na produkto o ad ng kliyente.
> Para doon, Azure o ElevenLabs (paid plan).

<details>
<summary>Detalye ng license at presyo (na-check 2026-11-20)</summary>

- **Azure:** Free (F0) = "0.5 million characters free per month" para sa neural voices ([pricing](https://azure.microsoft.com/en-us/pricing/details/cognitive-services/speech-services/)).
  Limit ng F0: 20 requests kada 60 segundo (kusang naghihintay ang studio kapag naabot).
  Ayon sa [Transparency Note](https://learn.microsoft.com/en-us/legal/cognitive-services/speech-service/text-to-speech/transparency-note) ng Microsoft, puwedeng gamitin ang prebuilt neural voices sa mga use case na sumusunod sa Azure Acceptable Use Policy at sa [Code of Conduct](https://learn.microsoft.com/en-us/legal/ai-code-of-conduct), nang walang registration.
  Kailangang sabihin sa viewers na AI (synthetic) ang boses, at bawal manggaya ng totoong tao.
  Hindi ko nabasa ang Microsoft Product Terms.
  Para sa bayad na proyekto, basahin ito.
- **ElevenLabs:** ayon sa [pricing page](https://elevenlabs.io/pricing), may 10k credits kada buwan ang Free plan pero walang "Commercial License".
  Kasama ito simula sa Starter.
  May Filipino ang `eleven_multilingual_v2` ([models](https://elevenlabs.io/docs/models)).
- **MMS (`facebook/mms-tts-tgl`):** "The model is licensed as CC-BY-NC 4.0" ([model card](https://huggingface.co/facebook/mms-tts-tgl)).
  Isang boses (puwedeng ibahin ang pitch kada character).
- **Edge TTS:** gamit ang [edge-tts](https://github.com/rany2/edge-tts), na kumokonekta sa online TTS ng Microsoft Edge.
  Walang key at walang opisyal na terms para sa ganitong gamit.

</details>

### Tamang bigkas ng English terms

Binabasa ng Tagalog voice ang English na parang Tagalog ("Homepage" → "ho-me-pa-ge").
Kaya kusang nire-respell ng studio ang English terms bago ipabasa:

| Sa caption | Babasahin ng boses |
|---|---|
| `*OneDrive*` | wan-drayb |
| `*Homepage*` | hom-peyj |
| `*Dashboard*` | dash-bord |
| `*Save*` | seyb |

- Ang naka-`*asterisk*` sa script at ilang siguradong English (login, dashboard, password, at iba pa) ang nire-respell.
  Hindi nagbabago ang captions.
- Galing ang bigkas sa [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict) (Carnegie Mellon University).
  Ida-download ito sa `.cache/` sa unang gamit (~3.6 MB).
- **Pangalan at acronym na wala sa dictionary** (hal. E-LIKAS): idagdag sa `"pronunciation"` ng `script.json` o `studio.config.json`, hal. `{"E-LIKAS": "i-li-kas"}`.
  Sinasabi ng `npm run voice` kung alin ang walang bigkas.
- **Pakinggan muna** bago gumawa ng buong video:
  ```
  npm run pronounce -- "OneDrive" "Homepage" "E-LIKAS"
  ```
  Gagawa ito ng maikling audio ("Buksan ang OneDrive.") sa `out/pronounce/` at ipapakita ang respelling.
  Idagdag ang `--provider azure` (o iba pa) para sa ibang boses.
  Subukan ang sariling bigkas bago idagdag sa `pronunciation`: `npm run pronounce -- "Login-1=log-in" "Login-2=lag-in"`.
- **Numero sa English:** ang numerong nasa loob o katabi ng English term ay binabasa sa English ("*Python 3*" → "Python three", "*Windows* 11" → "eleven").
  Ang presyo (₱79) ay bahala ang boses; para baguhin: `tts.respell.numbers.price` = `"english"` ("seventy-nine pesos") o `"tagalog"` ("pitumpu't siyam na piso").
- **Ikumpara ang mga paraan ng English na tono** (respelling, multilingual voice, palit-boses, ElevenLabs): `npm run english-test` → `out/pronounce/english-test/`.
- **ElevenLabs:** hindi nire-respell, dahil kaya na nito ang Taglish.
  Kung may mali, gamitin ang `"pronunciationElevenlabs"`.
- **I-off kada project:** `"respell": false` sa `script.json`.
  Para sa isang linya lang, gamitin ang `"say"` (tingnan ang [MANUAL.md](MANUAL.md#boses)).

### Sariling boses at ibang voices

#### Ibang Edge o Azure voice

- **Presyo:** Libre
- **Paano:** `voices.edge` o `voices.azure` sa `characters/<id>/character.json`, hal. `fil-PH-AngeloNeural`

#### ElevenLabs library voice

- **Presyo:** Bayad
- **Paano:** *"Gamitin ang ElevenLabs voice ID na `...` para kay kodi"*

#### Sarili mong boses

- **Presyo:** ElevenLabs paid
- **Paano:** Mga recording (1–3 min) sa `voice-samples/<character>/`, tapos *"I-clone ang boses ko para kay kodi."*

<details>
<summary>ElevenLabs: bakit "voice not found"?</summary>

- Naka-tali ang ElevenLabs voice sa account ng may-ari nito.
  Hindi gagana sa account mo ang cloned voice ng iba.
  Bawal din gamitin ang boses ng iba nang walang permiso.
- Dalawa ang choices mo:
  1. Iwanang blangko ang `ELEVENLABS_API_KEY` para Edge TTS (libre) ang gamitin.
  2. Gamitin ang sarili mong voice ID (mula sa Voice Library mo o sarili mong clone).
     Sabihin sa agent: *"Gamitin ang ElevenLabs voice ID ko na `...` para kay kodi"*, o patakbuhin ang `npm run setup`.
- Kapag "voice not found", voice ID ng iba ang nasa character.
  Palitan ito, o gumamit ng Edge: `npm run make -- <project> --provider edge`.

</details>

<details>
<summary>Azure: paano kumuha ng libreng key (F0)</summary>

1. Gumawa o mag-login sa Azure account: https://portal.azure.com
2. Gumawa ng Speech resource.
   Ito ang link sa quickstart ng Microsoft: [Create a Foundry resource for Speech](https://portal.azure.com/#create/Microsoft.CognitiveServicesAIFoundry).
3. Sa **Pricing tier**, piliin ang **Free F0** kung available.
4. Pagkatapos ma-deploy: **Go to resource** → **Keys and Endpoint**.
   Kopyahin ang **Key 1** at ang **Location/Region** (hal. `southeastasia`).
5. Sa `.env`:
   ```
   AZURE_SPEECH_KEY=...
   AZURE_SPEECH_REGION=southeastasia
   ```
6. Subukan: `npm run pronounce -- "OneDrive" --provider azure`

Puwedeng magbago ang itsura ng Azure portal.
Error 401 o 403: mali ang key o region.

Word timings: walang word timings ang REST API ng Azure, kaya estimate ang captions.
Para sa eksaktong timings, i-install ang official Speech SDK (kusang gagamitin ito): `pip install azure-cognitiveservices-speech`

May Neural HD voices din ang Azure (hal. `fil-PH-Angelo:DragonHDLatestNeural`, ayon sa voice list ng Microsoft).
Ilagay sa `voices.azure` ng character kung gusto mo.

</details>

<details>
<summary>MMS: offline na Tagalog voice (optional)</summary>

- Para sa walang internet.
  Isang boses lang (puwedeng ibahin ang pitch: `"voices": {"mms": "@1.15"}`).
- **Non-commercial lang** (CC-BY-NC 4.0).
  Huwag gamitin sa bayad na produkto o ad ng negosyo.
- Install (~1 GB kasama ang torch; ~145 MB ang model sa unang gamit, kailangan ng internet sa pag-download):
  ```
  pip install -r requirements-offline.txt
  ```
- Gamitin: `npm run make -- <slug> --provider mms`.
  Walang word timings kaya estimate ang captions.
- Para gumana nang offline ang respelling, patakbuhin muna ang `node scripts/bootstrap.mjs` habang may internet (dina-download nito ang dictionary).

</details>

## API keys (optional)

Libre ang default.
Kailangan lang ng keys para sa ElevenLabs, Azure, o AI art.
Buksan ang `.env` (ginawa ito ng bootstrap) at ilagay ang **sarili mong** keys, o patakbuhin ang `npm run setup`:
```
ELEVENLABS_API_KEY=sk_...   ← https://elevenlabs.io → Profile → API Keys (boses)
AZURE_SPEECH_KEY=...        ← Azure Speech resource (boses, may libreng F0; tingnan sa Boses)
AZURE_SPEECH_REGION=...     ← hal. southeastasia
OPENAI_API_KEY=sk-...       ← https://platform.openai.com/api-keys (AI art)
GEMINI_API_KEY=...          ← https://aistudio.google.com/apikey (AI art)
```

Ang `.env` ay parang password:
- Huwag i-share sa group chat, screenshot, o kahit kanino.
- Huwag i-commit. Naka-ignore na ito sa git.
- Na-share mo nang hindi sinasadya?
  I-delete agad ang key sa website at gumawa ng bago.

## 5. Kapag may problema

Sabihin sa AI agent ang error. Mga karaniwang problema:
- **Mali ang highlight:** *"Ayusin ang highlight sa scene 3, dapat sa Submit button."*
- **Walang boses:** kailangan ng internet ang Edge TTS.
  Subukan ang `npm run check`.
- **Error sa install o sa command:** tingnan ang [Mga karaniwang problema](../SETUP.md#mga-karaniwang-problema) sa SETUP.

Huwag i-share ang `.env` (API keys) at ang `sources/` (code ng project mo, maliban kung gusto mo).

Lahat ng commands: [COMMANDS.md](COMMANDS.md).
