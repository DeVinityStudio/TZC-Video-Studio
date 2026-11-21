# 🤖 AI-AGENTS: Aling AI ang puwedeng gumamit ng studio?

Hindi lang Claude Code ang puwedeng gumawa ng video dito.
Puwede rin ang **Codex** (ChatGPT), mga **libreng AI agent**, o kahit **walang AI** (tingnan ang [MANUAL.md](MANUAL.md)).

> 📅 **Huling check: 2026-11-20.** Pabago-bago ang libreng promos, limits, at models ng mga tool na ito (minsan linggo-linggo).
> **Bago pumili, i-check ang official site** na naka-link sa listahan sa ibaba.
> Ang "hindi na-verify" ay hindi ko nakumpirma sa official docs.

---

## Paano ito gumagana (maikling paliwanag)

- Ang **instructions** ng studio ay nasa `AGENTS.md` (para sa lahat) at `CLAUDE.md` (para sa Claude Code).
  Pareho ang laman.
- Ang detalyadong "paano gawin" ay nasa **skills**: `.agents/skills/` (para sa karamihan ng agents) at `.claude/skills/` (Claude Code at Cline).
  Magkapareho rin ang laman.
- Karamihan ng agents ay **kusang** nagbabasa nito.
  Kung hindi, sabihin mo lang (tingnan ang [Kapag hindi binabasa ng agent ang AGENTS.md](#kapag-hindi-binabasa-ng-agent-ang-agentsmd)).
- Kahit anong agent ang gamitin mo, kailangan pa rin ang [SETUP.md](../SETUP.md) (Node, Python, ffmpeg, `node scripts/bootstrap.mjs`).
  Ang AI agent ay kapalit lang ng Claude Code, hindi ng mga program na iyon.

---

## Kotse at gasolina: paano gumagana ang AI agent

Para sa hindi programmer, isipin ito bilang **kotse at gasolina**:
- **Ang tool ang kotse:** Claude Code, Codex, OpenCode, Cline, Kilo Code, at iba pa.
  Ito ang nagbabasa ng files, nagpapatakbo ng commands, at sumusunod sa `AGENTS.md`.
- **Ang model ang utak o gasolina:** Claude, GPT, DeepSeek, Gemini, at iba pa.
  Ito ang nag-iisip at sumusulat ng script.
- Libre ang open-source na tool (OpenCode, Cline, Kilo Code), pero ang utak ay puwedeng:
  - **libre pero limitado** (free models, daily o weekly limit),
  - **bayad** (subscription gaya ng Claude Pro o ChatGPT Plus, o API key na bayad kada gamit), o
  - **local** (tumatakbo sa sarili mong PC; kailangan ng malakas na laptop).

**Mga uri ng tool:**

#### VS Code extension na may login

- **Mga halimbawa:** Claude Code, Codex
- **Paano gamitin:** I-install sa VS Code, mag-login gamit ang account mo

#### Open-source na VS Code extension

- **Mga halimbawa:** Cline, Kilo Code
- **Paano gamitin:** I-install sa VS Code, pumili ng model (libre o sariling API key)

#### CLI sa terminal

- **Mga halimbawa:** OpenCode, Codex CLI, Antigravity CLI, Freebuff
- **Paano gamitin:** I-type ang pangalan sa terminal ng studio folder

### AI agent vs. boses: magkahiwalay sila

Ang AI agent ang sumusulat ng script.
Ang **boses** ay gawa ng `npm run voice` o `npm run make`, hindi ng AI agent.
Kaya gagana ang ElevenLabs kahit libreng AI o walang AI, basta nasa `.env` ang `ELEVENLABS_API_KEY`.

| AI agent (sumusulat ng script) | Boses (gawa ng `npm run make`) | Gumagana? |
|---|---|---|
| Claude Code o Codex (bayad o Free) | Libreng Edge | ✅ |
| Claude Code o Codex | ElevenLabs (sariling key) | ✅ |
| Libreng AI (OpenCode, Kilo Auto Free, Freebuff) | Libreng Edge | ✅ |
| Libreng AI | ElevenLabs (sariling key) | ✅ |
| Walang AI ([MANUAL.md](MANUAL.md)) | Libreng Edge o ElevenLabs | ✅ |

### Libre vs. may bayad na AI

- **Libreng AI:** free models
- **May bayad:** Claude Pro/Max, ChatGPT Plus, API key

#### Kalidad ng script

- **Libreng AI:** Okay sa simpleng video; mas madalas magkamali sa Taglish at sa schema
- **May bayad:** Mas natural ang Taglish, mas kaunting ayos

#### Vision (nakakakita ng screenshots)

- **Libreng AI:** Madalas wala o hindi sigurado → [Lite mode](#-lite-mode)
- **May bayad:** Kadalasang meron (Claude, GPT)

#### Auto-demo (pagpapatakbo ng system mo)

- **Libreng AI:** Mahirap; mas mabuting ikaw ang mag-screenshot
- **May bayad:** Kaya, may automatic na highlights

#### Malalaking gawain (maraming eksena, maraming file)

- **Libreng AI:** Madalas maputol o malito; hatiin sa maliliit na hakbang
- **May bayad:** Kaya nang tuloy-tuloy

#### Limit

- **Libreng AI:** Mababa at pabago-bago (kada araw o linggo)
- **May bayad:** Mas mataas; may limit pa rin ang subscription

#### Bilis

- **Libreng AI:** Puwedeng mabagal kapag maraming gumagamit
- **May bayad:** Kadalasang mas mabilis

Para makatipid kahit anong AI ang gamit mo: [💡 Makatipid sa AI usage](GUIDE.md#-makatipid-sa-ai-usage).

### ElevenLabs plans

Ayon sa [ElevenLabs pricing page](https://elevenlabs.io/pricing) (na-check 2026-11-20):
- **Free:** may limitadong credits kada buwan (10k), pero walang "Commercial License".
  Pang-personal at pag-aaral lang.
- **Starter pataas:** kasama na ang Commercial License.
  Ito ang kailangan para sa bayad na proyekto o ad ng kliyente.
- Pabago-bago ang presyo at promos, kaya i-check ang pricing page bago bumili.

---

## Listahan ng mga AI agent

Vision = nakakakita ba ng images (screenshots).
Kapag wala o hindi sigurado, gamitin ang [Lite mode](#-lite-mode).

### Claude Code (Anthropic)

- **Presyo:** bayad: Claude Pro o Max
- **Libreng models:** wala
- **Vision:** ✅ oo
- **Install guide:** [Claude Code sa VS Code](#1-may-claude-subscription-pro-o-max)

### Codex (OpenAI)

- **Presyo:** kasama sa lahat ng ChatGPT plan, pati Free (Free, Go, Plus, Pro, Business, Edu, at Enterprise).
  Limitado ang usage ng Free.
- **Libreng models:** ✅ oo, sa libreng ChatGPT account (limitado)
- **Vision:** ✅ oo (`codex -i screenshot.png` o i-paste ang image)
- **Install guide:** [Codex CLI](https://learn.chatgpt.com/docs/codex/cli)

### Antigravity CLI `agy` (Google)

- **Presyo:** libre sa Google account (lingguhang quota).
  Mas mataas ang quota sa Google AI Pro o Ultra.
- **Libreng models:** ✅ Gemini 3.8 Flash at iba pa.
  Tingnan ang models page para sa iba pang models.
- **Vision:** ❓ hindi na-verify kung may vision ang CLI
- **Paalala:** kapalit ito ng libreng Gemini CLI.
- **Install guide:** [Getting started](https://antigravity.google/docs/getting-started)

### OpenCode

- **Presyo:** libre ang tool
- **Libreng models:** ✅ Zen free models, for a limited time (hal. Big Pickle, DeepSeek V4.1 Flash Free, MiMo-V2.6-Flash Free).
  Ang ilan ay nangongolekta ng data.
- **Vision:** ❓ hindi na-verify ang vision ng free models
- **Install guide:** [opencode.ai/docs](https://opencode.ai/docs)

### Kilo Code

- **Presyo:** libre ang tool. Open source, may VS Code extension at CLI.
- **Libreng models:** ✅ Auto Free (`kilo-auto/free`).
  Puwedeng i-log ng provider ang prompts sa Auto Free.
- **Vision:** ❓ hindi na-verify
- **Install guide:** [kilo.ai/docs/cli](https://kilo.ai/docs/cli)

### Freebuff

- **Presyo:** libre, may text ads.
  Walang API key o credit card.
  Limitado ang oras kada araw sa ilang bansa o kapag naka-VPN.
- **Gawa ng:** Codebuff team
- **Libreng models:** ✅ DeepSeek V4.1 Flash (default) at iba pa
- **Vision:** ⚠️ depende sa model.
  May image support ang GPT-6 Luna ayon sa README.
  Hindi nakasaad para sa DeepSeek.
- **Install guide:** [GitHub](https://github.com/CodebuffAI/freebuff)

<details>
<summary>Iba pang AI agents (Gemini CLI, Cline, Qwen Code, Goose, Codewhale, Crush)</summary>

Hindi isinama: Roo Code (archived na) at Aider (hindi ko na-check kung aktibo pa).
Aktibo ang Mistral Vibe (open source, Apache-2.0), pero hindi ko na-verify kung aling folders ang binabasa nito o kung may libreng model.

### Gemini CLI (Google)

- **Presyo:** ⚠️ Wala nang libre para sa individuals mula 2026-06-18.
  Para na lang sa paid Gemini API key at Gemini Code Assist Standard/Enterprise.
- **Libreng models:** ❌ wala na
- **Vision:** ✅ oo
- **Install guide:** [GitHub](https://github.com/google-gemini/gemini-cli)

### Cline (open source, VS Code + CLI)

- **Presyo:** libre ang tool; sariling API key o Cline account
- **Libreng models:** ❓ hindi na-verify (hindi ma-access ang docs.cline.bot)
- **Vision:** ❓ hindi na-verify
- **Install guide:** [GitHub](https://github.com/cline/cline)

### Qwen Code (open source)

- **Presyo:** libre ang tool.
  Ang Qwen OAuth ay para na lang sa Plus o Pro subscription ayon sa docs.
- **Libreng models:** ❌ Walang libreng tier sa docs.
  Libre lang kung local model (Ollama).
- **Vision:** ⚠️ depende sa model
- **Install guide:** [GitHub](https://github.com/QwenLM/qwen-code)

### Goose (open source, Linux Foundation)

- **Presyo:** libre ang tool; ikaw ang pipili ng provider
- **Libreng models:** ⚠️ Walang sarili.
  Puwede ang Gemini free tier (ayon sa goose docs), local models (Ollama), o $10 na libreng credits sa Tetrate.
- **Vision:** ⚠️ depende sa provider (hal. Gemini: oo)
- **Install guide:** [Installation](https://goose-docs.ai/docs/getting-started/installation)

### Codewhale (dating DeepSeek TUI, community)

- **Presyo:** libre ang tool; bayad ang DeepSeek API (per token)
- **Libreng models:** ❌ Wala, maliban sa local models
- **Vision:** ⚠️ experimental lang
- **Install guide:** [GitHub](https://github.com/codewhale-hq/Codewhale)

### Crush (Charm, source-available)

- **Presyo:** libre ang tool; ikaw ang pipili ng provider
- **Libreng models:** ❌ Walang hosted na libre; local models lang
- **Vision:** ⚠️ depende sa provider
- **Install guide:** [GitHub](https://github.com/charmbracelet/crush)

</details>

<details>
<summary>Aling files ang kusang binabasa ng bawat agent?</summary>

| Tool | Kusang binabasa sa studio |
|---|---|
| Claude Code | `CLAUDE.md`, `.claude/skills/` |
| Codex | `AGENTS.md`, `.agents/skills/` |
| Antigravity CLI | `AGENTS.md`, `GEMINI.md`, `.agents/skills/` |
| Gemini CLI | `GEMINI.md`, `.agents/skills/` |
| OpenCode | `AGENTS.md`, `.agents/skills/`, `.claude/skills/` |
| Kilo Code | `AGENTS.md`, `.agents/skills/` |
| Freebuff | `AGENTS.md`; skills sa `.agents/skills/` (ayon sa Codebuff docs) |
| Cline | `AGENTS.md`, `.claude/skills/` |
| Qwen Code | `QWEN.md` (pointer sa `AGENTS.md`), `.agents/skills/` |
| Goose | `AGENTS.md`, `.agents/skills/` |
| Codewhale | `AGENTS.md`, `.agents/skills/` (pagkatapos ng `/trust on --save`) |
| Crush | `AGENTS.md`, `.agents/skills/` (bahagyang na-verify) |

</details>

---

## Ano ang gagamitin ko? (rekomendasyon)

### 1. May Claude subscription (Pro o Max)

Gamitin ang **Claude Code** sa VS Code. Ito ang pinaka-tested sa studio.
1. Gawin ang [SETUP.md](../SETUP.md).
2. Sa VS Code: **Extensions** (Ctrl+Shift+X) → i-search ang "Claude Code" → piliin ang **Claude Code for VS Code** ng **Anthropic** (may blue verified check) → **Install**.
   Maraming kamukhang extension; ang official lang ang i-install.
3. I-click ang Claude icon, at mag-login gamit ang sarili mong Claude Pro o Max account (huwag makihiram).
4. Subukan: *"Gawin ang sample: npm run make -- sample-business-ad --preview, at sabihin kung maayos."*

### 2. May ChatGPT (kahit Free)

Gamitin ang **Codex**.
Kasama ito sa lahat ng ChatGPT plan, pati Free (limitado ang usage ng Free).
Kusa nitong binabasa ang `AGENTS.md` at `.agents/skills/`, at nakakakita ito ng screenshots, kaya **normal mode** (hindi lite).
1. Gawin muna ang [SETUP.md](../SETUP.md).
2. I-install ang Codex CLI. Sa PowerShell (bagong window):
   ```
   powershell -ExecutionPolicy ByPass -c "irm https://chatgpt.com/codex/install.ps1 | iex"
   ```
   O kung may Node.js na: `npm install -g @openai/codex`
3. Isara at buksan ulit ang terminal.
   Pumunta sa studio folder: `cd ~\TZC-Video-Studio`
4. I-type ang `codex` at mag-sign in gamit ang ChatGPT account mo.
5. Subukan: *"Basahin ang AGENTS.md. Gawin ang sample: npm run make -- sample-business-ad --preview, at sabihin kung maayos."*
6. Para sa screenshots: i-paste ang image sa Codex, o `codex -i screenshot.png "..."`.

> Kapag humingi ng permiso ang agent (magpatakbo ng command, gumamit ng internet para sa boses), basahin muna, tapos payagan.

### 3. Walang subscription

Tip: ipagawa sa AI ang script at draft, tapos ikaw mismo ang magpatakbo ng final para makatipid ([💡 Makatipid sa AI usage](GUIDE.md#-makatipid-sa-ai-usage)).

**Pinakamalakas na libreng option na na-verify ko: Codex gamit ang libreng ChatGPT account.** Pareho ito ng #2, at may vision at kusang binabasa ang skills.
Ang kapalit: **limitado ang usage ng Free plan** (hindi nakasulat ang eksaktong limit).
Kapag naubos, maghintay o lumipat sa option B.

**A. Codex (libreng ChatGPT account):** sundin ang mga hakbang sa #2.
Gumawa ng libreng account sa [chatgpt.com](https://chatgpt.com) kung wala pa.
Para makatipid sa limit: maikling video muna (30–60s), at ibigay agad ang lahat ng detalye sa unang prompt.

**B. Antigravity CLI (libreng Google account):** may lingguhang quota at Gemini model.
Kusa nitong binabasa ang `AGENTS.md`, `GEMINI.md`, at `.agents/skills/`.
1. Gawin muna ang [SETUP.md](../SETUP.md).
2. Sa PowerShell:
   ```
   irm https://antigravity.google/cli/install.ps1 | iex
   ```
3. Isara at buksan ulit ang terminal, tapos `agy --version` para i-check.
4. `cd ~\TZC-Video-Studio`, tapos `agy`, at mag-sign in gamit ang Google account.
5. **Subukan kung may vision:** *"Buksan ang projects/studio-tutorial/assets/01-nodejs-lts.png at ilarawan kung ano ang nakikita mo."* Kapag hindi niya mailarawan nang tama, sabihin: *"Gamitin ang lite mode."*

**C. Kapag ubos na ang A at B:** **OpenCode** (free Zen models) o **Freebuff**.
Mas mahina at pabago-bago ang libreng models nila, kaya **gamitin ang lite mode**.
Huwag maglagay ng personal o sikretong info sa prompts, dahil ang ilang libreng models ay nangongolekta ng data.
- OpenCode: `npm install -g @opencode/cli`, tapos `opencode` sa studio folder, at pumili ng model na may "Free" sa pangalan.
- Freebuff: `npm install -g freebuff`, tapos `freebuff` sa studio folder.

**D. Walang AI:** [MANUAL.md](MANUAL.md). Bagay sa simpleng ads at lessons.

### 4. Mahina ang laptop o internet

- **Ang AI ay tumatakbo sa internet, hindi sa laptop mo.** Ang mabigat sa laptop ay ang **render**.
  Gumamit ng `npm run render -- <slug> --preview` (half-res) habang nag-e-edit, at idagdag ang `--concurrency=50%` kapag nagha-hang.
  I-render ang final kapag hindi mo ginagamit ang laptop.
- **Huwag gumamit ng local models** (Ollama) sa mahinang laptop.
  Kailangan nila ng malakas na GPU at maraming RAM.
- **Mahinang internet:** mas magaan ang CLI (Codex, Antigravity, OpenCode) kaysa sa VS Code extensions.
  Ang Edge TTS (boses) ay kailangan ng internet.
  Pang-test ng visuals nang offline: `npm run voice -- <slug> --provider silent`.
- **Iwasan ang auto-demo** (pagre-record ng system).
  Mabigat ito.
  Mag-screenshot ka na lang (Win+Shift+S) at ilagay sa `projects/<slug>/assets/`.
- Maikling video muna (30–60s) at vertical.

---

## Kapag hindi binabasa ng agent ang AGENTS.md

I-paste ito bilang **unang mensahe** mo:

> Basahin muna ang AGENTS.md sa folder na ito at sundin ito.
> Bago ang bawat task, basahin ang SKILL.md na sinasabi ng AGENTS.md (nasa .agents/skills/).
> Main language ng video ay Tagalog (Taglish).
> Ipakita muna sa akin ang plano at ang script bago gumastos o magpatakbo ng kahit ano.

Kung nakalimutan niya sa gitna ng usapan: *"Basahin ulit ang AGENTS.md at ang .agents/skills/new-video/SKILL.md."*

Para sa mga partikular na tool:
- **Gemini CLI:** `GEMINI.md` ang binabasa nito, at may pointer na roon papunta sa `AGENTS.md`.
  Para kusang mabasa ang `AGENTS.md`, idagdag sa settings nito: `"context": {"fileName": ["AGENTS.md", "GEMINI.md"]}`.
- **Qwen Code:** may `QWEN.md` na pointer papunta sa `AGENTS.md`.
- **Cline:** binabasa ang `AGENTS.md` at `.claude/skills/`.
  Kung hindi lumabas ang skills, i-check ang **Skills** tab sa Cline panel kung naka-on.
- **Codewhale:** i-type ang `/trust on --save` sa studio folder para mabasa ang skills.

---

## 🪶 Lite mode

Simpleng paraan ng paggawa ng video para sa **mahihinang model** o model na **hindi nakakakita ng images**.
Mas simple ang visuals, pero gumagana pa rin ang video.

**Kailan gagamitin:**
- Hindi mailarawan ng agent ang isang screenshot (subukan: *"Ilarawan ang image na ito: projects/studio-tutorial/assets/01-nodejs-lts.png"*).
- Libreng model ang gamit mo (OpenCode free, Kilo Auto Free, Freebuff, local model).
- Paulit-ulit na mali ang highlights, sira ang `script.json`, o nalilito ang agent.

**Paano:** sabihin sa agent: *"Gamitin ang lite mode."*

**Ano ang nagbabago:**
- **Ikaw ang magbibigay ng screenshots** (Win+Shift+S → i-save sa `projects/<slug>/assets/`), imbes na patakbuhin ng agent ang system mo.
- Mas simpleng visuals: title, steps, code, flow, product, at CTA.
  Ready-made na drawings mula sa mga sample imbes na bagong drawing.
- Hindi manghuhula ang agent ng puwesto ng highlights.
  **Itatanong niya sa iyo** (paraan sa [MANUAL.md](MANUAL.md#highlight-coordinates)) o kukunin sa `captures.json` kung may auto-demo.
- Mas maraming check gamit ang commands: `npm run validate -- <slug>` pagkatapos ng bawat edit, at **ikaw ang titingin** ng preview images sa `out/stills/`.

---

## Mga pinagkunan (official docs, na-check 2026-11-20)

### Codex

- **Skills folder:** [build-skills](https://learn.chatgpt.com/docs/build-skills) (dating developers.openai.com/codex/skills)
- **Instructions file:** [agents-md](https://learn.chatgpt.com/docs/agent-configuration/agents-md)
- **Presyo, models, vision:** [pricing](https://learn.chatgpt.com/docs/pricing), [image inputs](https://learn.chatgpt.com/codex/image-inputs?surface=cli), [Windows/WSL](https://learn.chatgpt.com/codex/windows/wsl)

### Antigravity CLI

- **Skills folder:** [skills](https://antigravity.google/docs/skills)
- **Instructions file:** [rules](https://antigravity.google/docs/rules), [migration mula Gemini CLI](https://antigravity.google/docs/cli/gcli-migration)
- **Presyo, models, vision:** [plans](https://antigravity.google/docs/plans), [models](https://antigravity.google/docs/models)

### Gemini CLI

- **Skills folder:** [skills](https://geminicli.com/docs/cli/skills/)
- **Instructions file:** [GEMINI.md](https://geminicli.com/docs/cli/gemini-md/)
- **Presyo, models, vision:** [announcement #27274](https://github.com/google-gemini/gemini-cli/discussions/27274), [README](https://github.com/google-gemini/gemini-cli)

### OpenCode

- **Skills folder:** [skills](https://opencode.ai/docs/skills)
- **Instructions file:** [rules](https://opencode.ai/docs/rules)
- **Presyo, models, vision:** [zen (free models)](https://opencode.ai/docs/zen)

### Kilo Code

- **Skills folder:** [skills](https://kilo.ai/docs/customize/skills)
- **Instructions file:** [agents-md](https://kilo.ai/docs/customize/agents-md)
- **Presyo, models, vision:** [using Kilo for free](https://kilo.ai/docs/getting-started/using-kilo-for-free), [auto model](https://kilo.ai/docs/code-with-ai/agents/auto-model)

### Freebuff

- **Skills folder:** [Codebuff skills](https://www.codebuff.com/docs/tips/skills)
- **Instructions file:** [knowledge files](https://www.codebuff.com/docs/tips/knowledge-files)
- **Presyo, models, vision:** [README](https://github.com/CodebuffAI/freebuff), [freebuff.com](https://www.freebuff.com)

### Cline

- **Skills folder:** [skills.mdx sa GitHub](https://github.com/cline/cline/blob/main/docs/customization/skills.mdx)
- **Instructions file:** [cline-rules.mdx sa GitHub](https://github.com/cline/cline/blob/main/docs/customization/cline-rules.mdx)
- **Presyo, models, vision:** [CLI README](https://github.com/cline/cline/blob/main/apps/cli/README.md)

### Qwen Code

- **Skills folder:** [skills](https://qwenlm.github.io/qwen-code-docs/en/users/features/skills/)
- **Instructions file:** [settings](https://qwenlm.github.io/qwen-code-docs/en/users/configuration/settings/)
- **Presyo, models, vision:** [auth](https://qwenlm.github.io/qwen-code-docs/en/users/configuration/auth/), [README](https://github.com/QwenLM/qwen-code)

### Goose

- **Skills folder:** [using skills](https://goose-docs.ai/docs/guides/context-engineering/using-skills)
- **Instructions file:** [goosehints](https://goose-docs.ai/docs/guides/context-engineering/using-goosehints)
- **Presyo, models, vision:** [providers](https://goose-docs.ai/docs/getting-started/providers)

### Codewhale

- **Skills folder:** [SKILLS.md](https://github.com/codewhale-hq/Codewhale/blob/main/docs/SKILLS.md)
- **Instructions file:** [README](https://github.com/codewhale-hq/Codewhale)
- **Presyo, models, vision:** [PROVIDERS.md](https://github.com/codewhale-hq/Codewhale/blob/main/docs/PROVIDERS.md)

### Crush

- **Skills folder, instructions file, presyo, models, vision:** [README](https://github.com/charmbracelet/crush)

### Agent Skills standard

- **Skills folder:** [specification.mdx](https://github.com/agentskills/agentskills/blob/main/docs/specification.mdx) (hindi ma-access ang agentskills.io)
