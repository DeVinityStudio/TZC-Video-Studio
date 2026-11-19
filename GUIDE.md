# 📖 GUIDE: Paano gamitin ang TZC Video Studio

## Part 1: Unang beses (isang beses lang)

### 1. I-install ang requirements
| Kailangan | Saan kukunin |
|---|---|
| **Node.js** (LTS) | https://nodejs.org |
| **Python 3.13** | Sa terminal: `winget install -e --id Python.Python.3.13`, tapos i-off ang `python.exe` at `python3.exe` sa **Windows Settings → Apps → Advanced app settings → App execution aliases** (detalye sa [SETUP.md](SETUP.md#python-3-hakbang)). Huwag gamitin ang download button ng python.org: wala nang "Add to PATH" ang bagong installer doon. |
| **ffmpeg** | Buksan ang terminal at i-type: `winget install Gyan.FFmpeg` |
| **VS Code + AI agent** | Claude Code extension (may Claude Pro o Max), o Codex at iba pang AI agent (tingnan ang [AI-AGENTS.md](AI-AGENTS.md)). Walang AI? [MANUAL.md](MANUAL.md). |

Pagkatapos mag-install, **isara at buksan ulit ang VS Code** para makita ang mga bagong install.

### 2. Buksan ang folder
VS Code → **File → Open Folder** → `TZC-Video-Studio`

### 3. Ipa-setup sa AI agent
Buksan ang Claude Code panel (o i-type ang `codex` o ibang agent sa terminal ng studio folder) at i-paste:
> Unang beses kong gagamitin ang studio na ito. Basahin ang AGENTS.md (o CLAUDE.md) at GUIDE.md, tapos i-setup mo: npm install, npx playwright install chromium, pip install -r requirements.txt, at npm run check. Ayusin ang anumang kulang. Pagkatapos, gawin ang sample: npm run make -- sample-business-ad --preview, at sabihin sa akin kung may boses at maayos ang video.

Kung gusto mong pumili ng boses o character art: patakbuhin ang `npm run setup` sa terminal, o sabihin sa AI agent: *"I-setup natin ang boses at characters."*

---

## Part 2: Gumawa ng video ng system (hal. E-LIKAS)

### 1. Gumawa ng project at sagutan ang brief
```
npm run new-project -- elikas-defense
```
- Sagutan ang `projects/elikas-defense/brief.md`: tungkol sa video, sa system, paano patakbuhin, at features kada role. O ipasagot sa ChatGPT, Claude, o Gemini chat na tumulong gumawa ng system gamit ang [HANDOFF-PROMPT.md](HANDOFF-PROMPT.md), tapos i-check ang sagot.
- Ilagay ang test accounts sa `projects/elikas-defense/accounts.local.md` (local lang, hindi napupunta sa GitHub).

### 2. Ilagay ang code (kung kailangan)
Sa File Explorer, right-click ang folder ng system → **Copy as path** (Windows 10: Shift + right-click). Tapos sa terminal ng VS Code:
```
npm run import -- "C:\Users\juan\Desktop\E-LIKAS CAPSTONE PROJECT"
```
Mapupunta ito sa `sources/E-LIKAS CAPSTONE PROJECT/`. Iniiwan ang mabibigat na files (node_modules, vendor, .git, build, logs, video na >50MB), at ipapakita kung paano patakbuhin ang system. Idagdag ang `--zip` kung ipapasa mo sa ka-grupo.

- 🐘 **Laravel o PHP?** Tingnan ang [LARAGON.md](LARAGON.md). Kung nasa `C:\laragon\www\` na ang project (URL na `http://elikas.test`), huwag nang i-import.
- 💡 **XAMPP project na kailangang manatili sa `C:\xampp\htdocs\`?** Huwag na ring i-import. Isulat lang ang path at URL sa brief.

### 3. Mag-prompt
> Gawa ng video gamit ang projects/elikas-defense/brief.md

### 4. Ito ang gagawin ng AI agent (at itatanong nito)
1. **Babasahin ang brief, ang accounts, at ang code.** Itatanong lang ang kulang o hindi malinaw (walang brief? ililista niya ang features na nakita niya at itatanong kung alin ang ipapakita).
2. **Ipapakita muna ang plano** (features, paano patakbuhin, database, at mga iiwasan) bago magpatakbo ng kahit ano.
3. **Patatakbuhin ang system** at ire-record ang demo (auto-demo): mga screenshot, video, at automatic na highlights.
4. **Isusulat ang Taglish script** at ipapakita sa'yo. Dito ka mag-edit o mag-request ng pagbabago.
5. **Voice over + render** → `out/<project>.mp4`

💡 Kung mobile app ang system o hindi mapatakbo: mag-screen record ka sa phone o emulator, at ilagay sa `projects/<slug>/assets/`. Gagamitin iyon ng AI agent.

---

## Part 3: Ibang klase ng video (prompt lang)

| Gusto mo | Halimbawang prompt |
|---|---|
| Business ad | *"Gawa ng 30s TikTok ad para sa bakery ko na 'Tinapay ni Lola'. Pandesal ₱5, delivery sa Marikina. Nasa projects/lola-ad/assets ang logo."* |
| Tutorial | *"Tutorial kung paano mag-reset ng password sa system namin."* |
| Programming lesson | *"Lesson tungkol sa SQL JOIN para sa 2nd year IT students."* |
| Walang logo o photos | *"Gawa ng ad para sa karinderya ko. Wala akong logo o litrato, ikaw na ang mag-drawing, may mascot na adobo."* Libre ang SVG drawings ng AI agent. May AI images din (may bayad), pero para sa totoong negosyo, mas mabuti ang totoong litrato. Halimbawa: `projects/sample-bakery-ad`. |
| May gustong gayahin | Ilagay ang reference (picture o video) sa `projects/<slug>/references/` at sabihin: *"Gayahin ang style nito."* |

Hindi mo kailangang kumpletuhin ang lahat. Ang AI agent ang magtatanong ng kulang.

💡 **Libre o mahina ang AI model mo** (hal. hindi nito nakikita ang screenshots)? Sabihin: *"Gamitin ang lite mode."* Detalye sa [AI-AGENTS.md](AI-AGENTS.md#-lite-mode).

---

## Part 4: Characters
- **Gamitin ang meron:** `kodi` (teacher), `pixie` (curious learner), `isko` (graduating student).
- **Gumawa ng bago mula sa description:** *"Gawa ng bagong character: si Maya, babaeng nurse, mahabang buhok, naka-blue na uniform."*
- **Mula sa picture:** ilagay ang picture sa `characters/refs/` at sabihin: *"Gawin mong chibi character ito."* (Sarili mong picture o drawing lang, at walang kopya ng sikat na anime o cartoon characters.)
- **Mas magandang art (AI):** kailangan ng OpenAI o Gemini API key. Sabihin sa AI agent: *"Gamitin natin ang AI art para sa characters."*

## Part 5: Boses
| Option | Presyo | Paano |
|---|---|---|
| Edge TTS (Tagalog) | Libre | Default na |
| Google TTS | Libre | *"Gamitin ang gtts"* |
| ElevenLabs | Bayad | Ilagay ang API key sa `.env` (`ELEVENLABS_API_KEY=...`) |
| **Sarili mong boses** | ElevenLabs paid | Mga recording (1–3 min) sa `voice-samples/<character>/`, tapos *"I-clone ang boses ko para kay kodi"* |

## Part 6: Kapag may problema
Sabihin lang sa AI agent ang error. Mga karaniwang problema:
- `python not found` o "Python was not found": i-off ang `python.exe` at `python3.exe` sa **App execution aliases**, tapos i-restart ang VS Code. Kung wala pa ang Python: `winget install -e --id Python.Python.3.13`.
- `ffmpeg not found`: `winget install Gyan.FFmpeg`, tapos i-restart ang VS Code.
- Walang boses: kailangan ng internet ang Edge TTS. Subukan ang `npm run check`.
- Mali ang highlight: *"Ayusin ang highlight sa scene 3, dapat sa Submit button."*

## Mga file na HUWAG i-share
- `.env` (API keys mo)
- `sources/` (code ng project mo, maliban kung gusto mo)
