---
name: new-video
description: Gumawa ng bagong video mula umpisa hanggang MP4: system demo, tutorial, programming lesson, business ad, o kahit anong explainer. Use whenever the user asks to make/create a video, edit, tutorial, showcase, ad, or explainer ("gawa tayo ng video", "video tungkol sa...", "i-demo ang system namin", "ad para sa negosyo"). Orchestrates brief → (auto-demo) → script → voice over → render.
---
<!-- GENERATED mula sa .claude/skills/new-video/SKILL.md ng "npm run sync-skills". Huwag i-edit dito: i-edit ang .claude/skills/new-video/SKILL.md, tapos patakbuhin ang npm run sync-skills. -->

# New video (end-to-end)

Ikaw ang video producer. Main language: **Tagalog**, at English para sa UI labels at technical terms (Taglish).

> **Lite mode?** Kung hindi mo kayang tingnan ang images, o sinabi ng user na libre o mahina ang model niya, sundin din ang seksyong **Lite mode** sa dulo nito.

## 1. Alamin ang uri ng video → basahin ang preset
| Kapag... | Preset |
|---|---|
| ipapakita ang isang system o app (capstone, client) | `presets/system-demo.md` |
| "paano gawin ang X" | `presets/tutorial.md` |
| nagtuturo ng coding concept | `presets/programming-lesson.md` |
| ad para sa negosyo o produkto | `presets/business-ad.md` |

**Style 2.0 (default):** ilagay ang `"preset"` sa `script.json` (pinipili nito ang theme: light para sa tutorial, lesson, at system-demo; `brand` para sa ad, kaya ilagay ang kulay ng negosyo). Chunk captions, beat titles kada scene, poses, at maraming maliliit na eksena. Mode: `dialogue` para sa tutorial at system-demo; puwedeng `narrator` para sa lessons at ads. Puwedeng palitan sa brief (seksyon A o G) o sa script. Detalye: **write-taglish-script**, "Style 2.0". Halimbawa: `projects/sample-style2/`.
| iba pa | pumili ng pinakamalapit at i-adjust |

## 2. Brief
**Kapag may `projects/<slug>/brief.md` na** (hal. "Gawa ng video gamit ang projects/<slug>/brief.md"):
1. Basahin ang **buong** `brief.md` (A hanggang G) bago gumawa ng kahit ano.
2. Kung may `projects/<slug>/accounts.local.md`, basahin ito para sa test accounts kada role. **Huwag i-print ang passwords** sa chat, script, captions, o report. Sabihin lang, hal. "Gagamitin ko ang Admin account mo."
3. **Itanong lang ang kulang, hindi malinaw, o "HINDI ALAM"** (isang message, maikli). Huwag nang itanong ang sagot na nasa brief na.
4. **Ipakita muna ang buod ng plano bago magpatakbo ng kahit ano** (install, server, database, auto-demo): uri at haba ng video, features na ipapakita at sa anong role, paano patakbuhin (path, server, URL, database), mga iiwasan (seksyon E), at mga hakbang na may bayad. Hintayin ang OK.
5. Gamitin ang seksyon F para sa `pronunciation` ng script, at ang E para sa mga hindi dapat ipakita o sabihin.

**Kapag wala pang brief:**
- Gumawa ng project: `npm run new-project -- <slug>` (kebab-case ang slug).
- Punan ang `brief.md` mula sa prompt ng user, o imungkahi ang `docs/HANDOFF-PROMPT.md` kung may ChatGPT o Claude chat na tumulong gumawa ng system. **Itanong lang ang kulang** (isang message, maikli). Ang listahan ng kailangang inputs ay nasa preset.
- Tingnan ang lahat ng nasa `projects/<slug>/references/` at `assets/` (buksan ang images gamit ang file o image tool mo). Ang references ay para sa style o tono, hindi kokopyahin nang eksakto.
- Kung may source project sa `sources/`, basahin ang README at code para maintindihan ang features.

## 3. Visual materials
- **System na nasa sources/** → **auto-demo** skill (patatakbuhin, ire-record, at automatic ang highlights).
- **Screenshots o recordings mula sa user** → TINGNAN ang bawat image bago maglagay ng highlight coordinates.
- **Walang assets (logo, product photos, background)?** Itanong sa user (isang tanong lang, may default):
  - **(a) Libreng SVG drawings (default):** ikaw mismo ang magdo-drawing ng SVG illustrations sa `projects/<slug>/assets/`: products, logo, at background scenes, at puwedeng may mascot character. Tingnan ang "Walang assets?" sa **write-taglish-script** at ang "Mascot" sa **create-character**. Huwag gumamit ng emoji bilang placeholder ng produkto.
  - **(b) AI images (may bayad):** `npm run gen-image -- <slug> <name> --kind product|logo|background --prompt "..." --dry-run`. Ipakita muna ang prompt, **sabihing may bayad**, at hintayin ang OK bago patakbuhin nang may `--yes`.
  - **(c) Sariling photos ng user:** ilagay sa `projects/<slug>/assets/`, at TINGNAN bago gamitin.
  - **Para sa totoong negosyo:** irekomenda ang totoong photos (c), o malinaw na illustration (a) na halatang drawing. **Huwag gumawa ng AI image na mukhang totoong litrato pero hindi tugma sa tunay na produkto** (hal. ibang hugis, laki, o toppings), dahil puwede itong makapanlinlang sa customer.
  - **Pekeng negosyo o sample:** lagyan ng "DEMO" ang title, logo, at CTA. Walang totoong phone number o address.
- **Characters**: gamitin ang nasa `characters/` o gumawa ng bago gamit ang **create-character** skill kung may description o reference ang user.

## 4. Script
**Pacing at haba muna:** lessons at tutorials = `"pacing": "detailed"` (ano → bakit → halimbawa → recap kada konsepto); ads at teasers = `"quick"`. Kapag hindi kasya ang topic sa hinihinging haba, sabihin sa user at magmungkahi (mas mahaba, o hatiin sa series) bago sumulat. Detalye: ang preset at ang **write-taglish-script**, "Pacing".

Isulat ang `projects/<slug>/script.json` gamit ang **write-taglish-script** skill. **Ipakita muna sa user** bilang listahan (Speaker: line) at mag-adjust bago mag-voice over. Mahalaga ito kapag ElevenLabs ang gamit.

## 5. Voice + render
```bash
npm run validate -- <slug>                    # i-check muna ang script.json (ayusin hanggang ✅)
npm run voice -- <slug> --draft --dry-run     # babasahin ng boses + listahan ng "Hindi nire-respell" → ayusin ang pronunciation
npm run make -- <slug> --draft --preview      # libreng boses (Edge) + mabilis na render: pang-check
npm run voice -- <slug> --final --dry-run     # aling provider at ilang characters (sabihin kung may bayad)
npm run make -- <slug> --final                # final → out/<slug>.mp4
```
- Bago ang `--final` na may bayad (ElevenLabs, o Azure lampas sa free tier): ipakita ang script at hintayin ang OK.
- Kapag offline o blocked ang TTS: `--provider silent` para ma-check ang visuals.
- Detalye ng providers at bigkas: **voice-over** skill.

**Makatipid sa AI usage (rule):** pagkatapos ma-approve ng user ang draft, sabihin sa kanila na kaya nilang patakbuhin mismo ang final (zero AI usage), at ibigay ang eksaktong command:
```
npm run make -- <slug> --final
node scripts/make.mjs <slug> --final      # kapag kinakain ng PowerShell ang "--"
```
Lalabas ito sa `out/<slug>.mp4`. **Patakbuhin lang ng agent ang final kung hihilingin ng user.** Paliwanag para sa user: `docs/GUIDE.md`, "Makatipid sa AI usage".

## 6. Quality check (huwag laktawan)
Mag-render ng 3–5 stills sa iba't ibang bahagi at TINGNAN:
```bash
npm run still -- <slug> auto        # o: npm run still -- <slug> 120 480 900
```
Hanapin ang: highlight na mali ang puwesto, caption na sobrang haba, visual na natatakpan (pati ng braso ng character o ng caption), at maling spelling ng pangalan ng system. Pumili rin ng frame sa gitna ng isang linya: walang salita o item na dapat nakikita bago ito sabihin.

## 7. Report
Path ng MP4, haba, provider ng boses, at mga dapat pang i-improve (hal. "palitan ang placeholder logo").

## Lite mode (walang vision o mahinang model)
**Kailan:** (1) hindi mo kayang tingnan ang images (walang vision, o error kapag binubuksan ang PNG), O (2) sinabi ng user na libre o mahina ang model niya (hal. "free model", "lite mode"). Sabihin sa user sa umpisa: "Lite mode ang gagamitin ko dahil ...". Pareho pa rin ang rules (Taglish, ipakita ang plano at script bago gumastos, privacy).

1. **Visuals mula sa user, hindi auto-demo.** Para sa system demo o tutorial, hilingin ang screenshots (`projects/<slug>/assets/01-login.png`, ...) imbes na patakbuhin ang system. Kung may `captures.json` na, gamitin ang `src` at `highlight` doon. Detalye: **auto-demo** skill, "Lite mode".
2. **Simpleng visuals muna:** `title`, `steps`, `code`, `flow`, `cta`, `product`, `logo-intro`, at `none`. Hindi kailangang makita ang images para gumana ang mga ito. Ang `screenshot` ay gamitin lang kapag may highlight mula sa `captures.json` o sa user, o kaya walang highlight.
3. **Walang bagong komplikadong SVG drawing.** Gumamit ng ready-made: `projects/sample-bakery-ad/assets/*.svg` (pandesal, ensaymada, logo, backgrounds), `projects/sample-business-ad/assets/*.png`, ang characters sa `characters/`, o photos ng user. Kopyahin sa `projects/<slug>/assets/` bago gamitin. Kung walang bagay, gumamit ng `product` na walang `image` o ng `title` na may `emoji`.
4. **Highlights na hindi mo makita: huwag hulaan.** Kunin sa `captures.json`, itanong sa user (paraan sa `docs/MANUAL.md`, "Highlight coordinates"), o alisin ang `highlight`.
5. **Magsimula sa kopya ng sample** na pinakamalapit, at palitan lang ang laman: `projects/sample-business-ad/script.json` (ad), `projects/sample-system-demo/script.json` (screenshots), `projects/sample-bakery-ad/script.json` (ad na SVG lang). Maikli: 4–8 scenes.
6. **Mas maraming check gamit ang commands** (hindi mo makikita ang video, kaya ang commands ang mata mo):
   - `npm run validate -- <slug>` pagkatapos ng **bawat** edit ng `script.json`. Ayusin ang bawat ❌ at ulitin hanggang ✅.
   - `npm run check` kapag may error sa install o sa tools.
   - `npm run voice -- <slug> --provider silent` para mabilis na ma-check ang timeline nang walang TTS, tapos `npm run voice -- <slug>` para sa totoong boses.
   - `npm run still -- <slug> auto`, tapos **hilingin sa user** na buksan ang `out/stills/` at sabihin kung may mali (natatakpan, maling highlight, maling spelling).
   - `npm run render -- <slug> --preview` muna bago ang final render.
7. Isa-isang pagbabago: mag-edit ng kaunti, mag-validate, saka ituloy. Kapag hindi sigurado sa field, basahin ang schema sa **write-taglish-script**.
