# 📖 GUIDE: Paano gumawa ng video

Bago ito, tapusin muna ang [SETUP.md](../SETUP.md) at pumili ng AI agent ([AI-AGENTS.md](AI-AGENTS.md)). Walang AI? Basahin ang [MANUAL.md](MANUAL.md).

## 1. Video ng system (hal. capstone)

### Gumawa ng project
Sa terminal ng VS Code (maliliit na letra at gitling lang ang pangalan):
```
npm run new-project -- juan-inventory-demo
```
Gagawa ito ng `projects/juan-inventory-demo/` na may `brief.md` at `accounts.local.md`. Gumamit ng sariling pangalan para hindi magka-conflict sa updates.

### Sagutan ang brief
- Sagutan ang `brief.md`: tungkol sa video, sa system, paano ito patakbuhin, at ang features na ipapakita. May halimbawa sa bawat tanong.
- Mas mabilis: kung may ChatGPT, Claude, o Gemini chat na tumulong gumawa ng system ninyo, ipasagot doon gamit ang [HANDOFF-PROMPT.md](HANDOFF-PROMPT.md). I-check ang sagot, dahil puwedeng magkamali ang AI.
- Ilagay ang test accounts sa `accounts.local.md`, isang block kada role. Hindi ito napupunta sa GitHub. Test accounts lang, hindi totoong account.

### Ilagay ang code ng system
Kung nasa ibang folder ang code (Desktop, Downloads, at iba pa), i-import ito sa `sources/`:

1. Sa File Explorer, right-click ang folder → **Copy as path** (Windows 10: Shift + right-click).
2. Sa terminal, i-paste sa loob ng `" "`:
   ```
   npm run import -- "C:\Users\juan\Desktop\Inventory System"
   ```

Hindi kinokopya ang mabibigat na files (node_modules, vendor, .git, build, logs, at video na lampas 50MB).

- Laravel o PHP? Tingnan ang [LARAGON.md](LARAGON.md). Kung nasa `C:\laragon\www\` na ang project, hindi na kailangang i-import.
- XAMPP project sa `C:\xampp\htdocs\`? Hindi na rin kailangang i-import. Isulat lang ang path at URL sa brief.

<details>
<summary>Ipapasa sa ka-grupo? (--zip at .env)</summary>

Kinokopya ng import ang `.env` ng project dahil kailangan ito para tumakbo, pero local lang ito sa laptop mo. Idagdag ang `--zip` para sa malinis na `sources/<pangalan>.zip` na walang `.env`, na puwedeng ipasa.

</details>

### Mag-prompt
Sa AI agent mo:
> Gawa ng video gamit ang projects/juan-inventory-demo/brief.md

Ito ang gagawin ng agent:
1. Babasahin ang brief, ang accounts, at ang code. Itatanong lang ang kulang.
2. Ipapakita muna ang plano (features, paano patakbuhin, mga iiwasan) bago magpatakbo ng kahit ano.
3. Patatakbuhin ang system at ire-record ang demo (screenshots, video, at automatic na highlights).
4. Isusulat ang Taglish script at ipapakita sa iyo. Dito ka mag-request ng pagbabago.
5. Gagawin ang boses at ang video → `out/<project>.mp4`.

Mobile app o hindi mapatakbo ang system? Mag-screen record sa phone o emulator, at ilagay sa `projects/<slug>/assets/`.

## 2. Ibang klase ng video

Isang prompt lang, kahit walang brief. Ang agent ang magtatanong ng kulang at magpapakita muna ng script.

| Gusto mo | Halimbawang prompt |
|---|---|
| Business ad | *"Gawa ng 30-second TikTok ad para sa milk tea shop ko na 'Sip ni Ana'. Brown sugar milk tea ₱79. Nasa projects/sipniana/assets ang logo."* |
| Tutorial | *"Tutorial kung paano mag-reset ng password sa system namin."* |
| Programming lesson | *"Lesson tungkol sa for loop sa Python para sa 1st year IT students. Vertical, mga 1 minute."* |
| Walang logo o photos | *"Gawa ng ad para sa karinderya ko. Wala akong logo o litrato, ikaw na ang mag-drawing, may mascot na adobo."* |
| May gustong gayahin | Ilagay ang picture o video sa `projects/<slug>/references/`, tapos: *"Gayahin ang style nito."* |

Libre ang SVG drawings. May AI images din (may bayad), pero para sa totoong negosyo, mas mabuti ang totoong litrato. Halimbawa: `projects/sample-bakery-ad`.

Libre o mahina ang AI model mo (hal. hindi nito nakikita ang screenshots)? Sabihin: *"Gamitin ang lite mode."* Detalye sa [AI-AGENTS.md](AI-AGENTS.md#-lite-mode).

## 3. Characters

- **Gamitin ang meron:** `kodi` (teacher), `pixie` (learner), `isko` (estudyante), `pandi` (pandesal mascot).
- **Bago mula sa description:** *"Gawa ng bagong character: si Maya, babaeng nurse, mahabang buhok, naka-blue na uniform."*
- **Mula sa picture:** ilagay sa `characters/refs/`, tapos: *"Gawin mong chibi character ito."* Sariling picture o drawing lang. Bawal ang kopya ng sikat na anime o cartoon.
- **AI art (may bayad):** kailangan ng [API key](#api-keys-optional). Sabihin: *"Gamitin natin ang AI art para sa characters."*

## 4. Boses

| Option | Presyo | Paano |
|---|---|---|
| Edge TTS (Tagalog) | Libre | Default na |
| Google TTS | Libre | *"Gamitin ang gtts"* |
| ElevenLabs | Bayad | Ilagay ang `ELEVENLABS_API_KEY` sa `.env` ([API keys](#api-keys-optional)) |
| Sarili mong boses | ElevenLabs paid | Mga recording (1–3 min) sa `voice-samples/<character>/`, tapos *"I-clone ang boses ko para kay kodi."* |

<details>
<summary>ElevenLabs: bakit "voice not found"?</summary>

- Naka-tali ang ElevenLabs voice sa account ng may-ari nito. Hindi gagana sa account mo ang cloned voice ng iba. Bawal din gamitin ang boses ng iba nang walang permiso.
- Dalawa ang choices mo:
  1. Iwanang blangko ang `ELEVENLABS_API_KEY` para Edge TTS (libre) ang gamitin.
  2. Gamitin ang sarili mong voice ID (mula sa Voice Library mo o sarili mong clone). Sabihin sa agent: *"Gamitin ang ElevenLabs voice ID ko na `...` para kay kodi"*, o patakbuhin ang `npm run setup`.
- Kapag "voice not found", voice ID ng iba ang nasa character. Palitan ito, o gumamit ng Edge: `npm run make -- <project> --provider edge`.

</details>

## API keys (optional)

Libre ang default. Kailangan lang ng keys para sa ElevenLabs o AI art. Buksan ang `.env` (ginawa ito ng bootstrap) at ilagay ang **sarili mong** keys, o patakbuhin ang `npm run setup`:
```
ELEVENLABS_API_KEY=sk_...   ← https://elevenlabs.io → Profile → API Keys (boses)
OPENAI_API_KEY=sk-...       ← https://platform.openai.com/api-keys (AI art)
GEMINI_API_KEY=...          ← https://aistudio.google.com/apikey (AI art)
```

Ang `.env` ay parang password:
- Huwag i-share sa group chat, screenshot, o kahit kanino.
- Huwag i-commit. Naka-ignore na ito sa git.
- Na-share mo nang hindi sinasadya? I-delete agad ang key sa website at gumawa ng bago.

## 5. Kapag may problema

Sabihin sa AI agent ang error. Mga karaniwang problema:
- **Mali ang highlight:** *"Ayusin ang highlight sa scene 3, dapat sa Submit button."*
- **Walang boses:** kailangan ng internet ang Edge TTS. Subukan ang `npm run check`.
- **Error sa install o sa command:** tingnan ang [Mga karaniwang problema](../SETUP.md#mga-karaniwang-problema) sa SETUP.

Huwag i-share ang `.env` (API keys) at ang `sources/` (code ng project mo, maliban kung gusto mo).

Lahat ng commands: [COMMANDS.md](COMMANDS.md).
