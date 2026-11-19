# 🛠️ SETUP: Paano i-install ang TZC Video Studio sa sarili mong laptop

## 🎥 Video tutorial
Mas madali kung papanoorin muna: **[Panoorin ang setup tutorial](https://youtu.be/cCciYtC5tWU)**

Pareho ang laman ng video at ng mga hakbang sa ibaba. Kapag na-stuck ka, bumalik dito.

---

## Hakbang 1: I-install ang mga kailangan (isang beses lang)

| # | Kailangan | Saan kukunin | Paalala |
|---|---|---|---|
| 1 | **Git** | https://git-scm.com/download/win | Default settings lang, i-Next nang i-Next. |
| 2 | **Node.js LTS** | https://nodejs.org | I-click ang **Get Node.js**. Siguraduhing **LTS** ang version (nakasulat sa ibaba ng page, hal. "Latest LTS"). |
| 3 | **Python 3.13** | Sa terminal: `winget install -e --id Python.Python.3.13` | ⚠️ Gamitin ang winget, **hindi** ang download button ng python.org. Tingnan ang [Python: 3 hakbang](#python-3-hakbang) sa ibaba. |
| 4 | **ffmpeg** | Sa terminal: `winget install Gyan.FFmpeg` | Pang-proseso ng audio at video. |
| 5 | **VS Code** | https://code.visualstudio.com | |
| 6 | **Claude Code extension** | Sa VS Code: **Extensions** (Ctrl+Shift+X) → i-search ang **"Claude Code"** → piliin ang **"Claude Code for VS Code"** ng **Anthropic** (may blue verified check) → Install | Maraming kamukhang extension. Ang official ng Anthropic lang ang i-install. |
| 7 | **Sariling Claude account** | https://claude.ai | Kailangan ng **paid plan (Pro o Max)** para magamit ang Claude Code. Sariling account mo ang gamitin, huwag makihiram. |

> 🤖 **Walang Claude subscription?** Laktawan ang #6 at #7. Puwede ang **Codex** (kasama sa ChatGPT, pati ang Free plan) o iba pang **libreng AI agent**: tingnan ang [AI-AGENTS.md](AI-AGENTS.md) para sa install steps. **Walang AI?** Puwede rin: [MANUAL.md](MANUAL.md).
| 8 | **GitHub account** | https://github.com | Para makuha ang private repo. |

> 💻 **"Terminal"** = Command Prompt, PowerShell, o ang Terminal sa VS Code (**Terminal → New Terminal**).

### Python: 3 hakbang
Ang download button ng python.org ay nagbibigay na ngayon ng **"Python Install Manager"**, na **walang "Add python.exe to PATH"** checkbox. Kaya ito ang gamitin:

1. Sa terminal, i-type:
   ```
   winget install -e --id Python.Python.3.13
   ```
2. I-off ang Python ng Microsoft Store: **Windows Settings → Apps → Advanced app settings → App execution aliases** → i-**OFF** ang `python.exe` at `python3.exe` (parehong "App Installer").
3. **Isara at buksan ulit ang VS Code**, tapos i-check sa terminal:
   ```
   python --version
   ```
   Dapat may lumabas na `Python 3.13...`.

> 🔁 **Pagkatapos mag-install ng lahat: isara at buksan ulit ang VS Code** (o i-restart ang laptop). Kung hindi, hindi pa makikita ng VS Code ang mga bagong install.

---

## Hakbang 2: Tanggapin ang GitHub invite
Private ang repo, kaya kailangan ka munang i-invite ng may-ari.

1. Ibigay sa may-ari ang **GitHub username** mo.
2. May darating na email mula sa GitHub: **"invited you to collaborate on tiannzcris/TZC-Video-Studio"**. I-click ang **View invitation**, tapos ang **Accept invitation**.
3. Kung walang email, buksan ito habang naka-login sa GitHub: https://github.com/tiannzcris/TZC-Video-Studio/invitations
4. ⏰ Mag-e-expire ang invite pagkalipas ng **7 araw**. Kapag nag-expire, magpa-invite ulit.

---

## Hakbang 3: I-clone (i-download) ang studio

### ⚠️ Saan ilalagay: HUWAG sa OneDrive
Huwag ilagay sa **Documents** o **Desktop** kung naka-OneDrive backup ang laptop mo (tingnan sa File Explorer kung may `OneDrive` sa path). Pinababagal at minsan sinisira ng OneDrive syncing ang install at renders.

✅ Mas mabuti: `C:\Users\<pangalan mo>\` (hal. `C:\Users\juan\TZC-Video-Studio`)

### Option A: Sa VS Code (mas madali)
1. Buksan ang VS Code → pindutin ang **Ctrl+Shift+P** → i-type ang **`Git: Clone`** → Enter.
2. I-paste ang URL: `https://github.com/tiannzcris/TZC-Video-Studio.git`
3. Piliin ang folder (hal. `C:\Users\<pangalan mo>`), tapos **Select as Repository Destination**.
4. Kapag may lumabas na **GitHub sign-in** window, mag-login sa browser at i-Authorize.
5. Kapag tinanong ng VS Code, i-click ang **Open**. Kapag tinanong kung **"Do you trust the authors"**, i-click ang **Yes, I trust**.

### Option B: Command
Sa Command Prompt o PowerShell:
```
cd %USERPROFILE%
git clone https://github.com/tiannzcris/TZC-Video-Studio.git
code TZC-Video-Studio
```
(Sa PowerShell, puwede ring `cd ~` sa unang linya.)

---

## Hakbang 4: Unang setup (isang beses lang)
Pumili ng isa sa dalawa:

### Option A: Isang command
Sa VS Code: **Terminal → New Terminal** (o **Ctrl+`**), tapos i-type:
```
node scripts/bootstrap.mjs
```
Ito ang gagawin nito: i-install ang packages (`npm install`), ang browser para sa auto-demo, at ang Python packages, at gagawa ito ng sarili mong `.env`. Sa dulo, sasabihin nito kung may kulang pa (Git, Node, Python, ffmpeg) at kung paano i-install. Mga **5–10 minuto** ito at kailangan ng internet.

Kapag may ❌ sa dulo: i-install ang kulang, **i-restart ang VS Code**, at patakbuhin ulit ang `node scripts/bootstrap.mjs`. Ligtas itong ulitin.

### Option B: Ipagawa sa AI agent (Claude Code, Codex, at iba pa)
**Claude Code:** i-click ang **Claude** icon sa VS Code para buksan ang Claude Code panel. **Codex o ibang CLI agent:** sa terminal ng VS Code (nasa studio folder), i-type ang `codex` (o `agy`, `opencode`, at iba pa; tingnan ang [AI-AGENTS.md](AI-AGENTS.md)). Tapos i-paste:

> Bagong clone ko ang studio na ito at unang beses ko itong gagamitin. Basahin ang AGENTS.md (o CLAUDE.md) at SETUP.md, tapos patakbuhin ang `node scripts/bootstrap.mjs`. Kung may kulang na program (Git, Node.js, Python, ffmpeg), sabihin sa akin kung paano i-install at hintayin ako. Ayusin ang anumang error. Pagkatapos, gawin ang sample: `npm run make -- sample-business-ad --preview`, at sabihin sa akin kung may boses at maayos ang video.

Hihingi ng permiso ang AI agent bago magpatakbo ng commands. Basahin ang hinihingi, tapos i-click ang **Yes** o **Allow**.

### ✅ Subukan
```
npm run make -- sample-business-ad --preview
```
Buksan ang `out/sample-business-ad-preview.mp4`. Dapat may boses at gumagalaw ang chibi characters.

---

## Hakbang 5: Sariling API keys (optional)
**Libre ang default:** Edge TTS para sa boses at SVG para sa characters. Kailangan lang ng API keys kung gusto mo ng mas magandang boses o AI art.

Buksan ang file na **`.env`** sa VS Code (ginawa ito ng bootstrap) at ilagay ang **sarili mong** keys:
```
ELEVENLABS_API_KEY=sk_...      ← https://elevenlabs.io → Profile → API Keys (bayad para sa magandang boses)
OPENAI_API_KEY=sk-...          ← https://platform.openai.com/api-keys (AI character art)
GEMINI_API_KEY=...             ← https://aistudio.google.com/apikey (AI character art)
```
O kaya patakbuhin ang `npm run setup`, at itatanong nito ang keys.

### 🔒 Ang .env ay SARILI mo lang
- **Huwag i-share** sa group chat, screenshot, o kahit kanino. Para itong password: puwedeng magastos ng iba ang pera mo.
- **Huwag i-commit.** Naka-ignore na ito sa git, kaya hindi ito mapupunta sa GitHub. Huwag itong alisin sa `.gitignore`.
- Kung na-share mo nang hindi sinasadya: **i-delete agad ang key** sa website (ElevenLabs, OpenAI, o Google) at gumawa ng bago.

### 🗣️ Paalala tungkol sa ElevenLabs voices
- Ang ElevenLabs voice ay **naka-tali sa account ng may-ari nito**. Ang **cloned voice** ng may-ari ng studio (o ng kahit sinong kaklase) ay hindi gagana sa account mo. Hindi rin puwedeng gamitin ang boses ng iba nang walang permiso.
- Kaya dalawa ang choices mo:
  1. **Libreng Edge TTS:** iwanang blangko ang `ELEVENLABS_API_KEY`. Ito ang default, at maganda na ang Tagalog.
  2. **Sarili mong ElevenLabs voice:** gamitin ang sarili mong voice ID (mula sa Voice Library ng account mo o sarili mong clone). Sabihin sa AI agent: *"Gamitin ang ElevenLabs voice ID ko na `...` para kay kodi"*, o patakbuhin ang `npm run setup`.
- Kung may error na **"voice not found"** sa ElevenLabs, voice ID ng iba ang nasa character. Palitan ito ng sarili mo, o gumamit ng Edge: `npm run make -- <project> --provider edge`.

---

## Hakbang 6: Gumawa ng unang video
Isahang prompt na lang kapag kumpleto ang **brief**. Apat na hakbang:

**1. Gumawa ng project** (sa terminal ng VS Code; maliliit na letra at gitling ang pangalan):
```
npm run new-project -- elikas-defense
```
Gagawa ito ng `projects/elikas-defense/` na may `brief.md` at `accounts.local.md`.

**2. Sagutan ang `brief.md`**: tungkol sa video, sa system, paano ito patakbuhin, at ang features na ipapakita (may halimbawa sa bawat tanong).
- 🤝 **Mas mabilis:** kung may ChatGPT o Claude chat na tumulong gumawa ng system ninyo, ipasagot doon gamit ang [HANDOFF-PROMPT.md](HANDOFF-PROMPT.md). I-check lang ang sagot, dahil puwedeng magkamali ang AI.

**3. Ilagay ang test accounts sa `accounts.local.md`** (isang block kada role, hal. Admin at User).
- Hindi ito napupunta sa GitHub (naka-ignore ang `*.local.md`). Test accounts lang, hindi totoong account.

**4. Isahang prompt sa AI agent mo** (Claude Code, Codex, at iba pa):
> Gawa ng video gamit ang projects/elikas-defense/brief.md

Babasahin ng AI agent ang brief at ang accounts, itatanong lang ang kulang, at **ipapakita muna ang plano** bago magpatakbo ng kahit ano. Lalabas ang video sa `out/<project>.mp4`.

### Nasaan ang code ng system?
- **Nasa ibang folder (Desktop, Downloads, at iba pa)?** I-import sa `sources/`. Hindi kinokopya ang mabibigat na files (node_modules, vendor, .git, build, logs, at video na lampas 50MB).
  - Sa File Explorer, **right-click ang folder** ng system → **Copy as path** (sa Windows 11, nasa unang menu na ito; sa Windows 10, pindutin ang **Shift** habang nagra-right-click).
  - Sa terminal ng VS Code, i-paste ang path sa loob ng `" "`:
    ```
    npm run import -- "C:\Users\juan\Desktop\Inventory System"
    ```
  - Kinokopya rin ang `.env` ng project dahil kailangan ito para tumakbo, pero local lang ito sa laptop mo. Idagdag ang `--zip` para sa malinis na `sources/<pangalan>.zip` (walang `.env`) na maipapasa sa ka-grupo.
- 🐘 **Laravel o PHP?** Gamitin ang **Laragon**: tingnan ang [LARAGON.md](LARAGON.md). Kung nasa `C:\laragon\www\` na ang project, hindi na ito kailangang i-import. Isulat lang ang path at URL (hal. `http://elikas.test`) sa brief.
- 💡 **XAMPP project na kailangang manatili sa `C:\xampp\htdocs\`?** Hindi na rin kailangang i-import. Isulat lang ang path at URL (hal. `http://localhost/elikas`) sa brief.

### Hindi system demo?
Puwede pa ring isahang prompt kahit walang brief. Mga halimbawa:

| Gusto mo | Halimbawang prompt |
|---|---|
| **Business ad** | *"Gawa ng 30-second TikTok ad para sa milk tea shop ko na 'Sip ni Ana'. Brown sugar milk tea ₱79. Nasa projects/sipniana/assets ang logo."* |
| **Lesson** | *"Programming lesson tungkol sa for loop sa Python, para sa 1st year IT students. Vertical, mga 1 minute."* |

Ang AI agent ang magtatanong ng kulang, at ipapakita muna nito ang script bago ituloy. Walang AI? Kopyahin ang isang sample at i-edit nang mano-mano: [MANUAL.md](MANUAL.md).

💡 Gumamit ng **sariling pangalan ng project** (hal. `juan-inventory-demo`) para hindi magka-conflict sa updates. Para sa mas detalyadong gabay, basahin ang [GUIDE.md](GUIDE.md).

---

## Hakbang 7: Kumuha ng updates
Kapag may bagong features o ayos ang studio:
- **VS Code:** i-click ang **Source Control** icon (o Ctrl+Shift+G) → **Sync Changes** (o ang ↻ sa ibabang-kaliwa ng window).
- **O command:** `git pull`

Pagkatapos, patakbuhin ulit ang `node scripts/bootstrap.mjs` para ma-install ang anumang bagong packages. Ligtas ito kahit walang nagbago.

⚠️ Kapag lumabas ang **"Your local changes would be overwritten"**, may binago ka sa isang shared file (hal. `studio.config.json` pagkatapos ng `npm run setup`, o isang character). Sabihin sa AI agent: *"May error sa git pull. Tulungan mo akong i-save ang changes ko at kunin ang updates."*

---

## 📏 Rules sa repo
1. **Huwag mag-push direkta sa `main`.** Pare-pareho tayong gumagamit nito, kaya kapag nasira ang `main`, apektado ang lahat.
2. **May gustong i-ambag?** (bagong template, ayos sa bug, bagong character) Gumawa ng **sariling branch** at **Pull Request**:
   - Sa VS Code, i-click ang branch name sa **ibabang-kaliwa** (`main`) → **Create new branch...** → pangalan, hal. `juan/quiz-template`.
   - Gawin ang changes. Sa **Source Control**, i-click ang **+** sa mga file na **kasama lang sa ambag mo**, mag-type ng message, tapos **Commit**.
   - I-click ang **Publish Branch**. Sa GitHub, i-click ang **Compare & pull request**, ipaliwanag ang ginawa, at **Create pull request**.
   - O sabihin sa AI agent: *"Gumawa ng bagong branch at commit para sa change na ito, tapos tulungan akong gumawa ng Pull Request."*
   - Ang may-ari ang magre-review at magme-merge.
3. **Hindi kailangang i-push ang sarili mong videos o projects.** Naka-ignore na ang `out/` (videos) at `sources/` (code ng system mo). Ang sarili mong `projects/<pangalan>/` at screenshots sa `public/assets/` ay hayaan lang sa laptop mo. Huwag isama ang mga ito sa commit.
   - Kapag nagtanong ang VS Code ng *"stage all your changes and commit them directly?"*, piliin ang **Cancel** at piliin lang ang files na kailangan.
4. **Walang totoong personal info** sa demos: sample o test data lang.

---

## 🆘 Mga karaniwang problema (Windows)

| Problema | Ayos |
|---|---|
| **"Python was not found; run without arguments to install from the Microsoft Store"** | Ang "python" ng Microsoft Store ang tumatakbo, hindi ang na-install mo. **Windows Settings → Apps → Advanced app settings → App execution aliases** → i-**OFF** ang `python.exe` at `python3.exe`. I-restart ang VS Code. Kung hindi pa naka-install ang Python, sa terminal: `winget install -e --id Python.Python.3.13` (tingnan ang [Python: 3 hakbang](#python-3-hakbang)). |
| **"... is not recognized"** (`git`, `node`, `npm`, `python`, `ffmpeg`) | Hindi pa naka-install, o **hindi pa na-restart ang VS Code** pagkatapos mag-install. Isara ang **lahat** ng VS Code windows at buksan ulit. Kung ganoon pa rin, i-restart ang laptop. |
| **"npm.ps1 cannot be loaded because running scripts is disabled"** | Sa PowerShell, i-type ang `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, tapos **Y**. O gumamit ng Command Prompt: sa terminal ng VS Code, i-click ang **⌄** sa tabi ng **+** → **Command Prompt**. |
| **Humihingi ng password ang git clone** | Hindi tinatanggap ng GitHub ang account password. Hintayin ang **browser sign-in** window, o i-type ang `git credential-manager github login`. |
| **"Repository not found"** | Hindi pa tinanggap ang invite (Hakbang 2), o ibang GitHub account ang naka-login. |
| **Walang boses ang video** | Kailangan ng internet ang Edge TTS. Patakbuhin ang `npm run check`. |
| **Mabagal o pumapalya ang install** | Baka nasa OneDrive folder (Hakbang 3). I-clone ulit sa `C:\Users\<pangalan mo>\`. |
| **Iba pang error** | I-copy ang buong error at i-paste sa AI agent mo (Claude Code, Codex, at iba pa): *"Ayusin mo ito: ..."* |
