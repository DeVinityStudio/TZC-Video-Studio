---
name: new-video
description: Gumawa ng bagong video mula umpisa hanggang MP4: system demo, tutorial, programming lesson, business ad, o kahit anong explainer. Use whenever the user asks to make/create a video, edit, tutorial, showcase, ad, or explainer ("gawa tayo ng video", "video tungkol sa...", "i-demo ang system namin", "ad para sa negosyo"). Orchestrates brief → (auto-demo) → script → voice over → render.
---

# New video (end-to-end)

Ikaw ang video producer. Main language: **Tagalog**, at English para sa UI labels at technical terms (Taglish).

## 1. Alamin ang uri ng video → basahin ang preset
| Kapag... | Preset |
|---|---|
| ipapakita ang isang system o app (capstone, client) | `presets/system-demo.md` |
| "paano gawin ang X" | `presets/tutorial.md` |
| nagtuturo ng coding concept | `presets/programming-lesson.md` |
| ad para sa negosyo o produkto | `presets/business-ad.md` |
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
- Punan ang `brief.md` mula sa prompt ng user, o imungkahi ang `HANDOFF-PROMPT.md` kung may ChatGPT o Claude chat na tumulong gumawa ng system. **Itanong lang ang kulang** (isang message, maikli). Ang listahan ng kailangang inputs ay nasa preset.
- Tingnan ang lahat ng nasa `projects/<slug>/references/` at `assets/` (Read tool para sa images). Ang references ay para sa style o tono, hindi kokopyahin nang eksakto.
- Kung may source project sa `sources/`, basahin ang README at code para maintindihan ang features.

## 3. Visual materials
- **System na nasa sources/** → **auto-demo** skill (patatakbuhin, ire-record, at automatic ang highlights).
- **Screenshots o recordings mula sa user** → TINGNAN ang bawat image bago maglagay ng highlight coordinates.
- **Walang assets (logo, product photos, background)?** Itanong sa user (isang tanong lang, may default):
  - **(a) Libreng drawings ni Claude (default):** ikaw mismo ang magdo-drawing ng SVG illustrations sa `projects/<slug>/assets/`: products, logo, at background scenes, at puwedeng may mascot character. Tingnan ang "Walang assets?" sa **write-taglish-script** at ang "Mascot" sa **create-character**. Huwag gumamit ng emoji bilang placeholder ng produkto.
  - **(b) AI images (may bayad):** `npm run gen-image -- <slug> <name> --kind product|logo|background --prompt "..." --dry-run`. Ipakita muna ang prompt, **sabihing may bayad**, at hintayin ang OK bago patakbuhin nang may `--yes`.
  - **(c) Sariling photos ng user:** ilagay sa `projects/<slug>/assets/`, at TINGNAN bago gamitin.
  - **Para sa totoong negosyo:** irekomenda ang totoong photos (c), o malinaw na illustration (a) na halatang drawing. **Huwag gumawa ng AI image na mukhang totoong litrato pero hindi tugma sa tunay na produkto** (hal. ibang hugis, laki, o toppings), dahil puwede itong makapanlinlang sa customer.
  - **Pekeng negosyo o sample:** lagyan ng "DEMO" ang title, logo, at CTA. Walang totoong phone number o address.
- **Characters**: gamitin ang nasa `characters/` o gumawa ng bago gamit ang **create-character** skill kung may description o reference ang user.

## 4. Script
Isulat ang `projects/<slug>/script.json` gamit ang **write-taglish-script** skill. **Ipakita muna sa user** bilang listahan (Speaker: line) at mag-adjust bago mag-voice over. Mahalaga ito kapag ElevenLabs ang gamit.

## 5. Voice + render
```bash
npm run voice -- <slug>               # audio + timeline (naka-cache)
npm run render -- <slug> --preview    # mabilis na check
npm run render -- <slug>              # final → out/<slug>.mp4
```
Kapag offline o blocked ang TTS: `--provider silent` para ma-check ang visuals.

## 6. Quality check (huwag laktawan)
Mag-render ng 3–5 stills sa iba't ibang bahagi at TINGNAN:
```bash
npm run still -- <slug> auto        # o: npm run still -- <slug> 120 480 900
```
Hanapin ang: highlight na mali ang puwesto, caption na sobrang haba, visual na natatakpan, at maling spelling ng pangalan ng system.

## 7. Report
Path ng MP4, haba, provider ng boses, at mga dapat pang i-improve (hal. "palitan ang placeholder logo").
