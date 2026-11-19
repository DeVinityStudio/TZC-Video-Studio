# 🤖 AI-AGENTS: Aling AI ang puwedeng gumamit ng studio?

Hindi lang Claude Code ang puwedeng gumawa ng video dito. Puwede rin ang **Codex** (ChatGPT), mga **libreng AI agent**, o kahit **walang AI** (tingnan ang [MANUAL.md](MANUAL.md)).

> 📅 **Huling check: 2026-11-20.** Pabago-bago ang libreng promos, limits, at models ng mga tool na ito (minsan linggo-linggo). **Bago pumili, i-check ang official site** na naka-link sa table. Ang "hindi na-verify" ay hindi ko nakumpirma sa official docs.

---

## Paano ito gumagana (maikling paliwanag)
- Ang **instructions** ng studio ay nasa `AGENTS.md` (para sa lahat) at `CLAUDE.md` (para sa Claude Code). Pareho ang laman.
- Ang detalyadong "paano gawin" ay nasa **skills**: `.agents/skills/` (para sa karamihan ng agents) at `.claude/skills/` (Claude Code at Cline). Magkapareho rin ang laman.
- Karamihan ng agents ay **kusang** nagbabasa nito. Kung hindi, sabihin mo lang (tingnan ang [Kapag hindi binabasa ng agent ang AGENTS.md](#kapag-hindi-binabasa-ng-agent-ang-agentsmd)).
- Kahit anong agent ang gamitin mo, kailangan pa rin ang setup sa [SETUP.md](SETUP.md) (Node, Python, ffmpeg, `node scripts/bootstrap.mjs`). Ang AI agent ay **kapalit lang ng Claude Code**, hindi ng mga program na iyon.

---

## Table ng mga AI agent

**Vision** = nakakakita ba ng images (screenshots). Kapag **wala** o hindi sigurado, gamitin ang [Lite mode](#-lite-mode).

| Tool | Presyo | May libreng models? | Vision | Kusang binabasa sa studio | Official install guide |
|---|---|---|---|---|---|
| **Claude Code** (Anthropic) | Bayad: Claude Pro o Max | Wala | ✅ Oo | `CLAUDE.md`, `.claude/skills/` | [SETUP.md](SETUP.md) (VS Code extension) |
| **Codex CLI / IDE** (OpenAI) | Kasama sa ChatGPT **Free**, Go, Plus, Pro, Business, Edu, Enterprise. Limitado ang Free. | ✅ Oo, sa libreng ChatGPT account (limitado ang usage) | ✅ Oo (`-i screenshot.png` o i-paste ang image) | `AGENTS.md`, `.agents/skills/` | [learn.chatgpt.com/docs/codex/cli](https://learn.chatgpt.com/docs/codex/cli) |
| **Antigravity CLI** `agy` (Google, kapalit ng libreng Gemini CLI) | Libre gamit ang Google account (lingguhang quota). Mas mataas ang quota sa Google AI Pro o Ultra. | ✅ Oo: Gemini 3.8 Flash (at iba pa; tingnan ang models page) | ❓ Hindi na-verify para sa CLI | `AGENTS.md`, `GEMINI.md`, `.agents/skills/` | [antigravity.google/docs/getting-started](https://antigravity.google/docs/getting-started) |
| **Gemini CLI** (Google) | ⚠️ **Wala nang libre para sa individuals mula 2026-06-18.** Para na lang sa paid Gemini API key at Gemini Code Assist Standard/Enterprise. | ❌ Wala na | ✅ Oo | `GEMINI.md`, `.agents/skills/` | [github.com/google-gemini/gemini-cli](https://github.com/google-gemini/gemini-cli) |
| **OpenCode** (open source) | Libre ang tool | ✅ Oo, "OpenCode Zen" free models **for a limited time** (hal. Big Pickle, DeepSeek V4.1 Flash Free, MiMo-V2.6-Flash Free). Ang ilan ay nangongolekta ng data. | ❓ Hindi na-verify para sa free models | `AGENTS.md`, `.agents/skills/`, `.claude/skills/` | [opencode.ai/docs](https://opencode.ai/docs) |
| **Kilo Code** (open source, VS Code + CLI) | Libre ang tool | ✅ Oo, "Auto Free" (`kilo-auto/free`). Puwedeng i-log ng provider ang prompts. | ❓ Hindi na-verify | `AGENTS.md`, `.agents/skills/` | [kilo.ai/docs/cli](https://kilo.ai/docs/cli) |
| **Freebuff** (Codebuff team) | Libre, may text ads. Walang API key o credit card. Limitado ang oras kada araw sa ilang bansa o kapag naka-VPN. | ✅ Oo: DeepSeek V4.1 Flash (default) at iba pa | ⚠️ Depende sa model: may image support ang GPT-6 Luna ayon sa README. Hindi nakasaad para sa DeepSeek. | `AGENTS.md`; skills sa `.agents/skills/` (ayon sa Codebuff docs) | [github.com/CodebuffAI/freebuff](https://github.com/CodebuffAI/freebuff) |
| **Cline** (open source, VS Code + CLI) | Libre ang tool; sariling API key o Cline account | ❓ Hindi na-verify (hindi ma-access ang docs.cline.bot) | ❓ Hindi na-verify | `AGENTS.md`, `.claude/skills/` | [github.com/cline/cline](https://github.com/cline/cline) |
| **Qwen Code** (open source) | Libre ang tool. Ang Qwen OAuth ay para na lang sa Plus o Pro subscription ayon sa docs. | ❌ Walang libreng tier na nakasulat sa docs. Libre lang kung local model (Ollama) | ⚠️ Depende sa model | `QWEN.md` (pointer sa `AGENTS.md`), `.agents/skills/` | [github.com/QwenLM/qwen-code](https://github.com/QwenLM/qwen-code) |
| **Goose** (open source, Linux Foundation) | Libre ang tool; ikaw ang pipili ng provider | ⚠️ Walang sarili. Puwede ang Gemini free tier (ayon sa goose docs), local models (Ollama), o $10 na libreng credits sa Tetrate | ⚠️ Depende sa provider (hal. Gemini: oo) | `AGENTS.md`, `.agents/skills/` | [goose-docs.ai/docs/getting-started/installation](https://goose-docs.ai/docs/getting-started/installation) |
| **Codewhale** (dating **DeepSeek TUI**, community) | Libre ang tool; bayad ang DeepSeek API (per token) | ❌ Wala, maliban sa local models | ⚠️ Experimental lang | `AGENTS.md`, `.agents/skills/` (pagkatapos ng `/trust on --save`) | [github.com/codewhale-hq/Codewhale](https://github.com/codewhale-hq/Codewhale) |
| **Crush** (Charm, source-available) | Libre ang tool; ikaw ang pipili ng provider | ❌ Walang hosted na libre; local models lang | ⚠️ Depende sa provider | `AGENTS.md`, `.agents/skills/` (bahagyang na-verify) | [github.com/charmbracelet/crush](https://github.com/charmbracelet/crush) |

**Hindi isinama:** Roo Code (archived na) at Aider (hindi ko na-check kung aktibo pa). **Mistral Vibe** (open source, Apache-2.0) ay aktibo, pero hindi ko na-verify kung aling folders ang binabasa nito o kung may libreng model.

---

## Ano ang gagamitin ko? (rekomendasyon)

### 1. May Claude subscription (Pro o Max)
Gamitin ang **Claude Code** sa VS Code. Ito ang pinaka-tested sa studio. Sundin ang [SETUP.md](SETUP.md).

### 2. May ChatGPT subscription (Plus, Pro, Business, Edu)
Gamitin ang **Codex**. Kusa nitong binabasa ang `AGENTS.md` at `.agents/skills/`, at nakakakita ito ng screenshots, kaya **normal mode** (hindi lite).
1. Gawin muna ang [SETUP.md](SETUP.md) Hakbang 1 hanggang 4, pero **laktawan** ang Claude Code extension at Claude account.
2. I-install ang Codex CLI. Sa PowerShell (bagong window):
   ```
   powershell -ExecutionPolicy ByPass -c "irm https://chatgpt.com/codex/install.ps1 | iex"
   ```
   O kung may Node.js na: `npm install -g @openai/codex`
3. Isara at buksan ulit ang terminal. Pumunta sa studio folder: `cd ~\TZC-Video-Studio`
4. I-type ang `codex` at mag-sign in gamit ang ChatGPT account mo.
5. Subukan: *"Basahin ang AGENTS.md. Gawin ang sample: npm run make -- sample-business-ad --preview, at sabihin kung maayos."*
6. Para sa screenshots: i-paste ang image sa Codex, o `codex -i screenshot.png "..."`.

> Kapag humingi ng permiso ang agent (magpatakbo ng command, gumamit ng internet para sa boses), basahin muna, tapos payagan.

### 3. Walang subscription (libre)
**Pinakamalakas na libreng option na na-verify ko: Codex gamit ang libreng ChatGPT account.** Pareho ito ng #2, at may vision at kusang binabasa ang skills. Ang kapalit: **limitado ang usage ng Free plan** (hindi nakasulat ang eksaktong limit). Kapag naubos, maghintay o lumipat sa option B.

**A. Codex (libreng ChatGPT account):** sundin ang mga hakbang sa #2. Gumawa ng libreng account sa [chatgpt.com](https://chatgpt.com) kung wala pa. Para makatipid sa limit: maikling video muna (30–60s), at ibigay agad ang lahat ng detalye sa unang prompt.

**B. Antigravity CLI (libreng Google account):** may lingguhang quota at Gemini model. Kusa nitong binabasa ang `AGENTS.md`, `GEMINI.md`, at `.agents/skills/`.
1. [SETUP.md](SETUP.md) Hakbang 1 hanggang 4 (laktawan ang Claude).
2. Sa PowerShell:
   ```
   irm https://antigravity.google/cli/install.ps1 | iex
   ```
3. Isara at buksan ulit ang terminal, tapos `agy --version` para i-check.
4. `cd ~\TZC-Video-Studio`, tapos `agy`, at mag-sign in gamit ang Google account.
5. **Subukan kung may vision:** *"Buksan ang projects/studio-tutorial/assets/01-nodejs-lts.png at ilarawan kung ano ang nakikita mo."* Kapag hindi niya mailarawan nang tama, sabihin: *"Gamitin ang lite mode."*

**C. Kapag ubos na ang A at B:** **OpenCode** (free Zen models) o **Freebuff**. Mas mahina at pabago-bago ang libreng models nila, kaya **gamitin ang lite mode**. Huwag maglagay ng personal o sikretong info sa prompts, dahil ang ilang libreng models ay nangongolekta ng data.
- OpenCode: `npm install -g @opencode/cli`, tapos `opencode` sa studio folder, at pumili ng model na may "Free" sa pangalan.
- Freebuff: `npm install -g freebuff`, tapos `freebuff` sa studio folder.

**D. Walang AI:** [MANUAL.md](MANUAL.md). Bagay sa simpleng ads at lessons.

### 4. Mahina ang laptop o internet
- **Ang AI ay tumatakbo sa internet, hindi sa laptop mo.** Ang mabigat sa laptop ay ang **render**. Gumamit ng `npm run render -- <slug> --preview` (half-res) habang nag-e-edit, at idagdag ang `--concurrency=50%` kapag nagha-hang. I-render ang final kapag hindi mo ginagamit ang laptop.
- **Huwag gumamit ng local models** (Ollama) sa mahinang laptop. Kailangan nila ng malakas na GPU at maraming RAM.
- **Mahinang internet:** mas magaan ang CLI (Codex, Antigravity, OpenCode) kaysa sa VS Code extensions. Ang Edge TTS (boses) ay kailangan ng internet. Pang-test ng visuals nang offline: `npm run voice -- <slug> --provider silent`.
- **Iwasan ang auto-demo** (pagre-record ng system). Mabigat ito. Mag-screenshot ka na lang (Win+Shift+S) at ilagay sa `projects/<slug>/assets/`.
- Maikling video muna (30–60s) at vertical.

---

## Kapag hindi binabasa ng agent ang AGENTS.md
I-paste ito bilang **unang mensahe** mo:

> Basahin muna ang AGENTS.md sa folder na ito at sundin ito. Bago ang bawat task, basahin ang SKILL.md na sinasabi ng AGENTS.md (nasa .agents/skills/). Main language ng video ay Tagalog (Taglish). Ipakita muna sa akin ang plano at ang script bago gumastos o magpatakbo ng kahit ano.

Kung nakalimutan niya sa gitna ng usapan: *"Basahin ulit ang AGENTS.md at ang .agents/skills/new-video/SKILL.md."*

Para sa mga partikular na tool:
- **Gemini CLI:** `GEMINI.md` ang binabasa nito, at may pointer na roon papunta sa `AGENTS.md`. Para kusang mabasa ang `AGENTS.md`, idagdag sa settings nito: `"context": {"fileName": ["AGENTS.md", "GEMINI.md"]}`.
- **Qwen Code:** may `QWEN.md` na pointer papunta sa `AGENTS.md`.
- **Cline:** binabasa ang `AGENTS.md` at `.claude/skills/`. Kung hindi lumabas ang skills, i-check ang **Skills** tab sa Cline panel kung naka-on.
- **Codewhale:** i-type ang `/trust on --save` sa studio folder para mabasa ang skills.

---

## 🪶 Lite mode
Simpleng paraan ng paggawa ng video para sa **mahihinang model** o model na **hindi nakakakita ng images**. Mas simple ang visuals, pero gumagana pa rin ang video.

**Kailan gagamitin:**
- Hindi mailarawan ng agent ang isang screenshot (subukan: *"Ilarawan ang image na ito: projects/studio-tutorial/assets/01-nodejs-lts.png"*).
- Libreng model ang gamit mo (OpenCode free, Kilo Auto Free, Freebuff, local model).
- Paulit-ulit na mali ang highlights, sira ang `script.json`, o nalilito ang agent.

**Paano:** sabihin sa agent: *"Gamitin ang lite mode."*

**Ano ang nagbabago:**
- **Ikaw ang magbibigay ng screenshots** (Win+Shift+S → i-save sa `projects/<slug>/assets/`), imbes na patakbuhin ng agent ang system mo.
- Mas simpleng visuals: title, steps, code, flow, product, at CTA. Ready-made na drawings mula sa mga sample imbes na bagong drawing.
- Hindi manghuhula ang agent ng puwesto ng highlights. **Itatanong niya sa iyo** (paraan sa [MANUAL.md](MANUAL.md#highlight-coordinates)) o kukunin sa `captures.json` kung may auto-demo.
- Mas maraming check gamit ang commands: `npm run validate -- <slug>` pagkatapos ng bawat edit, at **ikaw ang titingin** ng preview images sa `out/stills/`.

---

## Mga pinagkunan (official docs, na-check 2026-11-20)
| Tool | Skills folder | Instructions file | Presyo, models, vision |
|---|---|---|---|
| Codex | [build-skills](https://learn.chatgpt.com/docs/build-skills) (dating developers.openai.com/codex/skills) | [agents-md](https://learn.chatgpt.com/docs/agent-configuration/agents-md) | [pricing](https://learn.chatgpt.com/docs/pricing), [image inputs](https://learn.chatgpt.com/codex/image-inputs?surface=cli), [Windows/WSL](https://learn.chatgpt.com/codex/windows/wsl) |
| Antigravity CLI | [skills](https://antigravity.google/docs/skills) | [rules](https://antigravity.google/docs/rules), [migration mula Gemini CLI](https://antigravity.google/docs/cli/gcli-migration) | [plans](https://antigravity.google/docs/plans), [models](https://antigravity.google/docs/models) |
| Gemini CLI | [skills](https://geminicli.com/docs/cli/skills/) | [GEMINI.md](https://geminicli.com/docs/cli/gemini-md/) | [announcement #27274](https://github.com/google-gemini/gemini-cli/discussions/27274), [README](https://github.com/google-gemini/gemini-cli) |
| OpenCode | [skills](https://opencode.ai/docs/skills) | [rules](https://opencode.ai/docs/rules) | [zen (free models)](https://opencode.ai/docs/zen) |
| Kilo Code | [skills](https://kilo.ai/docs/customize/skills) | [agents-md](https://kilo.ai/docs/customize/agents-md) | [using Kilo for free](https://kilo.ai/docs/getting-started/using-kilo-for-free), [auto model](https://kilo.ai/docs/code-with-ai/agents/auto-model) |
| Freebuff | [Codebuff skills](https://www.codebuff.com/docs/tips/skills) | [knowledge files](https://www.codebuff.com/docs/tips/knowledge-files) | [README](https://github.com/CodebuffAI/freebuff), [freebuff.com](https://www.freebuff.com) |
| Cline | [skills.mdx sa GitHub](https://github.com/cline/cline/blob/main/docs/customization/skills.mdx) | [cline-rules.mdx sa GitHub](https://github.com/cline/cline/blob/main/docs/customization/cline-rules.mdx) | [CLI README](https://github.com/cline/cline/blob/main/apps/cli/README.md) |
| Qwen Code | [skills](https://qwenlm.github.io/qwen-code-docs/en/users/features/skills/) | [settings](https://qwenlm.github.io/qwen-code-docs/en/users/configuration/settings/) | [auth](https://qwenlm.github.io/qwen-code-docs/en/users/configuration/auth/), [README](https://github.com/QwenLM/qwen-code) |
| Goose | [using skills](https://goose-docs.ai/docs/guides/context-engineering/using-skills) | [goosehints](https://goose-docs.ai/docs/guides/context-engineering/using-goosehints) | [providers](https://goose-docs.ai/docs/getting-started/providers) |
| Codewhale | [SKILLS.md](https://github.com/codewhale-hq/Codewhale/blob/main/docs/SKILLS.md) | [README](https://github.com/codewhale-hq/Codewhale) | [PROVIDERS.md](https://github.com/codewhale-hq/Codewhale/blob/main/docs/PROVIDERS.md) |
| Crush | [README](https://github.com/charmbracelet/crush) | [README](https://github.com/charmbracelet/crush) | [README](https://github.com/charmbracelet/crush) |
| Agent Skills standard | [specification.mdx](https://github.com/agentskills/agentskills/blob/main/docs/specification.mdx) (hindi ma-access ang agentskills.io) | | |
