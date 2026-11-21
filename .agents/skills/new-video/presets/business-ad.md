<!-- GENERATED mula sa .claude/skills/new-video/presets/business-ad.md ng "npm run sync-skills". Huwag i-edit dito: i-edit ang .claude/skills/new-video/presets/business-ad.md, tapos patakbuhin ang npm run sync-skills. -->

# Preset: business-ad
Para sa: ad ng negosyo, produkto, o serbisyo, kahit walang website. Prompt lang ay sapat.

**Kailangang inputs** (hingin lang ang wala):
- Pangalan ng negosyo, ano ang ibinebenta, at promo (presyo o discount)
- Target customers at lugar
- Logo at product photos → `projects/<slug>/assets/`. **Kapag wala**, itanong: (a) libreng SVG drawings na ikaw ang gagawa (default; sa lite mode, ang ready-made SVGs sa `projects/sample-bakery-ad/assets/`), (b) AI images (may bayad, `npm run gen-image`), o (c) sariling photos. Tingnan ang "Visual materials" sa new-video skill.
- Contact: FB page, number, address, delivery o pick-up
- References → `projects/<slug>/references/` (style na gustong gayahin)

**Structure** (15–40s vertical; mabilis ang pacing):
1. `logo-intro` o hook: problema ng customer ("Gutom ka na ba?")
2. `product` scene(s): photo, pangalan, presyo (`oldPrice` para sa promo), at badges
3. Bakit sila (1–2 benefits)
4. `cta`: contacts + button text

**Background:** `"background": "assets/<tindahan>.svg"` sa script (harap ng tindahan), at ibang `background` kada scene kung bagay (hal. kusina sa product scenes). Gawing `"backgroundDim": 0.6` ang `cta` scene para mabasa ang contacts.
**Mascot (optional):** produkto na may mukha (hal. `pandi`) bilang isa sa dalawang nagsasalita. Tingnan ang create-character, Option D.
**Halimbawa:** `projects/sample-bakery-ad/` (lahat ng visuals ay libreng SVG).

**Pacing:** `"pacing": "quick"` (mabilis, maiikling eksena; bagay sa ads at teasers).
**Tono:** masaya, maikli ang linya (≤ 15 salita), gumamit ng `"excited"`/`"happy"` emotions.
**Theme:** itugma ang `theme.background`/`theme.accent` sa kulay ng brand o logo.
**Paalala:** para sa totoong negosyo, mas mabuti ang totoong photos o halatang illustration. Huwag gumamit ng AI photo na mukhang totoo pero iba sa tunay na produkto. Para sa sample o pekeng negosyo, lagyan ng "DEMO" at walang totoong contact info. Huwag gumawa ng claim na hindi totoo (hal. "pinakamura sa buong Pilipinas") maliban kung kinumpirma ng user.
