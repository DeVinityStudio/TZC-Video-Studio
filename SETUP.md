# 🛠️ SETUP: I-install ang TZC Video Studio

> 💡 Tip: Sa VS Code, pindutin ang Ctrl + Shift + V para makita ang file na ito nang maayos (Markdown Preview).

🎥 Mas madali kung papanoorin muna: [setup video tutorial](https://youtu.be/THPAfkr-uHE).
Pareho ang laman ng video at ng mga hakbang dito.

> 💻 **Terminal** = Command Prompt, PowerShell, o ang terminal sa VS Code (**Terminal → New Terminal**).

## Hakbang 1: I-install ang mga program

Isang beses lang ito.

### 1. Git

- **Saan kukunin:** https://git-scm.com/download/win
- **Paalala:** Default settings lang. I-Next lang nang i-Next.

### 2. Node.js LTS

- **Saan kukunin:** https://nodejs.org
- **Paalala:** Siguraduhing **LTS** ang version.

### 3. Python 3.13

- **Saan kukunin:** Kaya itong i-install ng bootstrap (Hakbang 4)
- **Paalala:** O mano-mano: tingnan ang [Python](#python) sa ibaba.

### 4. ffmpeg

- **Saan kukunin:** Kaya itong i-install ng bootstrap (Hakbang 4)
- **Paalala:** O mano-mano: `winget install -e --id Gyan.FFmpeg`

### 5. VS Code

- **Saan kukunin:** https://code.visualstudio.com

### 6. AI agent mo

- **Saan kukunin:** Tingnan ang [docs/AI-AGENTS.md](docs/AI-AGENTS.md)
- **Paalala:** Claude Code, Codex, o libreng agent.
  Walang AI?
  Puwede rin: [docs/MANUAL.md](docs/MANUAL.md).

### 7. Account ng AI agent mo

- **Saan kukunin:** Depende sa agent
- **Paalala:** Hal. Claude Pro o Max, o ChatGPT (kahit Free).
  Sariling account ang gamitin.

### 8. GitHub account

- **Saan kukunin:** https://github.com
- **Paalala:** Para makuha ang private repo.

### Pagkatapos mag-install

**Isara at buksan ulit ang VS Code.** Kung hindi, hindi pa nito makikita ang mga bagong install.

### Python

Wala nang "Add python.exe to PATH" na checkbox ang installer ng python.org, kaya winget ang gamitin:

1. Sa terminal: `winget install -e --id Python.Python.3.13`
2. I-off ang Python ng Microsoft Store: **Windows Settings → Apps → Advanced app settings → App execution aliases**.
   I-off ang `python.exe` at `python3.exe`.
3. Isara at buksan ulit ang VS Code.
   I-check: `python --version`.
   Dapat lumabas ang `Python 3.13...`.

## Hakbang 2: Tanggapin ang GitHub invite

Private ang repo, kaya kailangan ka munang i-invite.

1. Ibigay sa may-ari ang GitHub username mo.
2. Buksan ang email na *"invited you to collaborate on DeVinityStudio/TZC-Video-Studio"*.
   I-click ang **View invitation**, tapos **Accept invitation**.
3. Walang email?
   Buksan ito habang naka-login: https://github.com/DeVinityStudio/TZC-Video-Studio/invitations

Mag-e-expire ang invite pagkalipas ng 7 araw.
Kapag nag-expire, magpa-invite ulit.

## Hakbang 3: I-clone ang studio

**Huwag sa OneDrive.** Iwasan ang Documents o Desktop kung naka-OneDrive ang laptop mo, dahil pinababagal nito ang install at renders.
Mas mabuti ang `C:\Users\<pangalan mo>\`.

1. Sa VS Code: **Ctrl+Shift+P** → i-type ang `Git: Clone` → Enter.
2. I-paste: `https://github.com/DeVinityStudio/TZC-Video-Studio.git`
3. Piliin ang folder (hal. `C:\Users\juan`), tapos **Select as Repository Destination**.
4. Kapag may GitHub sign-in, mag-login sa browser at i-Authorize.
5. I-click ang **Open**, tapos **Yes, I trust the authors**.

<details>
<summary>O gamit ang command</summary>

```
cd %USERPROFILE%
git clone https://github.com/DeVinityStudio/TZC-Video-Studio.git
code TZC-Video-Studio
```
Sa PowerShell, puwede ring `cd ~` sa unang linya.

</details>

## Hakbang 4: Unang setup

Sa VS Code: **Terminal → New Terminal**, tapos:
```
node scripts/bootstrap.mjs
```
Ito ang ginagawa nito:
- Kapag may kulang na program (Git, Node.js, Python, ffmpeg), itatanong nito: *"I-install ko ba gamit ang winget? (y/N)"*.
  I-type ang `y` at Enter.
- Ini-install ang packages, ang browser para sa auto-demo, at ang Python packages.
- Gagawa ng sarili mong `.env`.
- Sa dulo, may buod na ✅ o ❌ bawat requirement.

Mga 5–10 minuto ito at kailangan ng internet. Ligtas itong ulitin.

Kapag sinabi nitong *"Isara at buksan ulit ang VS Code"*, gawin iyon, tapos patakbuhin ulit ang `node scripts/bootstrap.mjs`.

Pagkatapos ng bootstrap, patakbuhin ito para i-check kung kumpleto ang lahat:
```
npm run check
```

<details>
<summary>O ipagawa sa AI agent mo</summary>

Buksan ang AI agent mo sa studio folder (Claude Code panel sa VS Code, o i-type ang `codex`, `agy`, o `opencode` sa terminal).
I-paste:

> Bagong clone ko ang studio na ito.
> Basahin ang AGENTS.md (o CLAUDE.md) at SETUP.md, tapos patakbuhin ang `node scripts/bootstrap.mjs`.
> Kung may kulang na program, sabihin sa akin kung paano i-install at hintayin ako.
> Pagkatapos, gawin ang `npm run make -- sample-business-ad --preview` at sabihin kung may boses at maayos ang video.

Hihingi ng permiso ang agent bago magpatakbo ng commands.
Basahin muna, tapos i-click ang **Allow**.

</details>

## Hakbang 5: Subukan

```
npm run make -- sample-business-ad --preview
```
Buksan ang `out/sample-business-ad-preview.mp4`.
Dapat may boses at gumagalaw ang characters.

**Tapos na ang setup.** Susunod: [docs/GUIDE.md](docs/GUIDE.md) para gumawa ng unang video.

🎥 Video: [Tutorial #2: Paano sagutan ang brief (5 min)](https://youtu.be/BQm8zafzyNs)

Libre ang default (Edge TTS at SVG characters).
Para sa Azure (may libreng tier), ElevenLabs, o AI art, tingnan ang [API keys](docs/GUIDE.md#api-keys-optional).

## Kumuha ng updates

1. Sa VS Code: **Source Control** (Ctrl+Shift+G) → **Sync Changes**.
   O sa terminal: `git pull`
2. Patakbuhin ulit ang `node scripts/bootstrap.mjs` para sa mga bagong packages.

Kapag lumabas ang *"Your local changes would be overwritten"*, may binago ka sa isang shared file (hal. `studio.config.json`).
Sabihin sa AI agent mo: *"May error sa git pull. Tulungan mo akong i-save ang changes ko at kunin ang updates."*

## Rules sa repo

- **Huwag mag-push direkta sa `main`.** Kapag nasira ito, apektado ang lahat.
- **Huwag i-commit ang sarili mong videos at projects** (`projects/<pangalan>/`, screenshots sa `public/assets/`).
  Naka-ignore na ang `out/`, `sources/`, at `.env`.
- **Walang totoong personal info** sa demos. Sample o test data lang.

<details>
<summary>Paano mag-ambag (branch at Pull Request)</summary>

1. Sa VS Code, i-click ang branch name sa ibabang-kaliwa (`main`) → **Create new branch...** → hal. `juan/quiz-template`.
2. Gawin ang changes.
   Sa **Source Control**, i-click ang **+** sa mga file na kasama lang sa ambag mo, mag-type ng message, tapos **Commit**.
3. I-click ang **Publish Branch**.
   Sa GitHub, i-click ang **Compare & pull request**, ipaliwanag ang ginawa, at **Create pull request**.
4. Ang may-ari ang magre-review at magme-merge.

Kapag nagtanong ang VS Code ng *"stage all your changes and commit them directly?"*, piliin ang **Cancel**.
Puwede ring sabihin sa AI agent: *"Gumawa ng bagong branch at commit para sa change na ito, tapos tulungan akong gumawa ng Pull Request."*

</details>

## Mga karaniwang problema

### "Python was not found; run without arguments to install from the Microsoft Store"

- Microsoft Store ang tumatakbo, hindi ang Python mo.
- I-off ang `python.exe` at `python3.exe` sa App execution aliases (tingnan ang [Python](#python)), tapos i-restart ang VS Code.
- Kaya ring buksan ng bootstrap ang Settings page na iyon.

### "... is not recognized" (`git`, `node`, `npm`, `python`, `ffmpeg`)

- Hindi pa naka-install, o hindi pa na-restart ang VS Code.
- Isara ang lahat ng VS Code windows at buksan ulit.
- Kung ganoon pa rin, i-restart ang laptop.

### "npm.ps1 cannot be loaded because running scripts is disabled"

- Sa PowerShell: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, tapos **Y**.
- O gumamit ng Command Prompt: sa terminal ng VS Code, i-click ang **⌄** sa tabi ng **+** → **Command Prompt**.

### Lumalabas ang "Usage: ..." kahit tama ang command

- Kinakain ng PowerShell ang `--` sa `npm run ... -- ...`.
- Gumamit ng Command Prompt, o ang direktang command sa [listahan sa ibaba](#direktang-commands-kapag-may-problema-ang-npm-run).

### Humihingi ng password ang git clone

- Hindi tinatanggap ng GitHub ang account password.
- Hintayin ang browser sign-in, o i-type ang `git credential-manager github login`.

### "Repository not found"

- Hindi pa tinanggap ang invite (Hakbang 2), o ibang GitHub account ang naka-login.

### Walang boses ang video

- Kailangan ng internet ang Edge TTS.
- Patakbuhin ang `npm run check`.

### Mabagal o pumapalya ang install

- Baka nasa OneDrive ang folder.
- I-clone ulit sa `C:\Users\<pangalan mo>\`.

### Iba pang error

- I-copy ang buong error at i-paste sa AI agent mo: *"Ayusin mo ito: ..."*

### Direktang commands (kapag may problema ang `npm run`)

Pareho ang ginagawa nila. Palitan ang `<slug>` ng pangalan ng project mo.

<details>
<summary>Ipakita ang listahan</summary>

Una ang `npm run`, kasunod ang direktang command.

- `npm run check`
  → `node scripts/check.mjs`
- `npm run setup`
  → `node scripts/py.mjs scripts/setup.py`
- `npm run new-project -- <slug>`
  → `node scripts/new_project.mjs <slug>`
- `npm run new-project -- <slug> --from sample-business-ad`
  → `node scripts/new_project.mjs <slug> --from sample-business-ad`
- `npm run import -- "<path>"`
  → `node scripts/import_project.mjs "<path>"`
- `npm run detect -- <folder>`
  → `node scripts/py.mjs scripts/detect_stack.py <folder>`
- `npm run capture -- <slug> --draft`
  → `node scripts/demo_capture.mjs <slug> --draft`
- `npm run validate -- <slug>`
  → `node scripts/validate_script.mjs <slug>`
- `npm run voice -- <slug>`
  → `node scripts/py.mjs scripts/tts.py <slug>`
- `npm run still -- <slug> auto`
  → `node scripts/still.mjs <slug> auto`
- `npm run render -- <slug> --preview`
  → `node scripts/render.mjs <slug> --preview`
- `npm run make -- <slug> --preview`
  → `node scripts/make.mjs <slug> --preview`
- `npm run thumbnail -- <slug>`
  → `node scripts/thumbnail.mjs <slug>`
- `npm run studio`
  → `npx remotion studio`
- `npm run character -- list`
  → `node scripts/py.mjs scripts/characters.py list`
- `npm run gen-character -- <id> ...`
  → `node scripts/py.mjs scripts/gen_character.py <id> ...`
- `npm run gen-image -- <slug> <name> ...`
  → `node scripts/py.mjs scripts/gen_image.py <slug> <name> ...`
- `npm run clone-voice -- <id>`
  → `node scripts/py.mjs scripts/clone_voice.py <id>`
- `npm run sync-skills -- --check`
  → `node scripts/sync_skills.mjs --check`
- `npm run check-links`
  → `node scripts/check_links.mjs`

</details>
