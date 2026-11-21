---
name: create-character
description: Gumawa o baguhin ang chibi character mula sa description o reference picture: libreng SVG (gawa ng AI agent), AI-generated art (OpenAI/Gemini), o sariling drawings ng user. Use when the user describes a character, sends a reference pic, wants a new or custom character, or wants to change how a character looks.
---
<!-- GENERATED mula sa .claude/skills/create-character/SKILL.md ng "npm run sync-skills". Huwag i-edit dito: i-edit ang .claude/skills/create-character/SKILL.md, tapos patakbuhin ang npm run sync-skills. -->

# Create character

Ang characters ay nasa `characters/<id>/character.json` (+ PNGs kung image-based). Reusable ang mga ito sa lahat ng video.

```jsonc
{
  "name": "Maya",
  "role": "Personality at papel sa video (ginagamit sa pagsulat ng dialogue)",
  "color": "#F59E0B",          // kulay ng name tag at caption
  "side": "right",             // left | right (puwedeng i-override kada video sa script.json "cast")
  "voices": {"edge": "fil-PH-BlessicaNeural", "gtts": "tl@1.15", "elevenlabs": ""},
  "voiceSource": "library",
  "look": { ... },             // SVG style (ginagamit kapag images ay null)
  "images": null               // o {"idle": "idle.png", "talk": "talk.png", "blink": "blink.png"}
}
```

## Option A: SVG (libre, default)
Isalin ang description o reference picture sa `look`:
| field | values |
|---|---|
| `skin` | hex (hal. `#FFE3CC` maputi, `#F2C9A0` morena, `#C68B59` kayumanggi) |
| `hair` | hex |
| `hairStyle` | `short` `spiky` `bob` `long` `ponytail` `twintails` `bun` `curly` |
| `eyes` | hex |
| `outfit` | `tshirt` `hoodie` `polo` `uniform` (polo + necktie) `blazer` `dress` |
| `outfitColor` | hex |
| `glasses` | `none` `round` `square` |
| `hat` + `hatColor` | `none` `cap` `beanie` `hardhat` `graduation` |
| `accessory` + `accessoryColor` | `none` `headphones` `bow` `headband` |

Steps: `npm run character -- new <id> --name "Maya"`, i-edit ang `look`, tapos `npm run character -- preview <id>` at **TINGNAN ang `characters/<id>/preview.png`**. Ulitin hanggang tugma. (Walang vision? Ipabukas sa user ang preview.png at itanong kung tugma.)
Kapag may reference picture: tingnan ito, at kunin ang kulay ng buhok, balat, damit, at accessories.

## Option B: AI-generated art (mas maganda, may bayad)
Kailangan: `imageGen.provider` sa studio.config.json (`openai` o `gemini`) at API key sa `.env` (`OPENAI_API_KEY` / `GEMINI_API_KEY`).
```bash
npm run gen-character -- <id> --name "Maya" --describe "..." --ref "projects/<slug>/references/maya.jpg" --dry-run   # tingnan muna ang prompt
npm run gen-character -- <id> --name "Maya" --describe "..." --ref "..."
npm run character -- preview <id>
```
Gumagawa ito ng idle, tapos ine-edit ang idle para sa talk (bukas ang bibig) at blink, para pare-pareho ang itsura. Tinatanggal din nito ang background. **Sabihin muna sa user na may bayad ito bago patakbuhin.** Kung hindi magkapareho ang poses, ulitin o ayusin ang description.

## Option D: Mascot (produkto o bagay na may mukha), libreng SVG na ikaw ang gagawa
Para sa business ads: hal. pandesal, tasa ng kape, o damit na may mukha, na nagsasalita gaya nina Kodi at Pixie. Halimbawa: `characters/pandi/`.
1. Isulat ang **tatlong SVG** sa `characters/<id>/`: `idle.svg` (nakangiti, mulat), `talk.svg` (parehong-pareho, pero **bukas ang bibig**), at `blink.svg` (parehong-pareho, pero **nakapikit**). Pinakamadali kung iisang template ang katawan at mukha lang ang nag-iiba.
   - Style: flat, makapal na outline (`#3B2A20`), malalaking mata na may highlight, blush, maliliit na braso at paa. Tingnan ang "Walang assets?" sa **write-taglish-script**.
   - **Masikip na `viewBox`** (hal. `26 60 460 460`) para punuin ng mascot ang box gaya ng ibang characters. Kapag maliit siya sa video, paliitin pa ang viewBox.
2. `character.json`:
   ```json
   {"name": "Pandi", "role": "...", "color": "#D9964A", "side": "left",
    "voices": {"edge": "fil-PH-AngeloNeural", "edgePitch": "+35Hz", "edgeRate": "+12%", "gtts": "tl@1.25", "elevenlabs": ""},
    "voiceSource": "library", "images": {"idle": "idle.svg", "talk": "talk.svg", "blink": "blink.svg"}}
   ```
   Gamitin ang `edgePitch` at `edgeRate` para maiba ang boses sa ibang characters.
3. `npm run character -- preview <id>`, at **TINGNAN** ang preview. Sa video, automatic ang lip-sync (`talk` kapag may boses) at ang pagkurap (`blink`). Hindi nagbabago ang mukha ayon sa `emotion` para sa image-based characters.

## Option C: Sariling drawings o art mula sa ibang tool
```bash
npm run gen-character -- <id> --name "Maya" --import idle.png talk.png blink.png
```
Pareho dapat ang pose. Ang pagkakaiba lang ay ang bibig o mata. Puwede ang solid background (tatanggalin ito) o transparent PNG. Puwede ring animated na `.webm` na may alpha: ilagay mano-mano sa `images`.

## Poses (Style 2.0)
Pitong pose: `idle`, `point`, `thumbs-up`, `think`, `explain`, `wave`, `hold`. Sa script: `"pose"` kada linya; kapag wala, automatic (tingnan ang **write-taglish-script**). Tingnan ang lahat: `npm run character -- preview <id>` (ikalawang hilera ng `preview.png`).
- **SVG characters (Option A):** gumagana na agad. Ang engine ang nagdo-drawing ng braso at kamay.
- **Image-based (Option B, C, D):** magdagdag ng `poses` sa `images` ng `character.json`. Kapag walang pose, ang base art ang gagamitin:
  ```json
  "images": {"idle": "idle.png", "talk": "talk.png", "blink": "blink.png",
             "poses": {"point": {"idle": "poses/point-idle.png", "talk": "poses/point-talk.png"}}}
  ```
  Pareho dapat ang laki ng canvas at puwesto ng katawan sa lahat ng image (para hindi tumalon).
- **Mascot SVG (Option D):** kopyahin ang `idle.svg`, `talk.svg`, at `blink.svg`, at palitan lang ang mga braso. Halimbawa: `characters/pandi/poses/` (6 poses × 3; ang base art ang `wave`).
- **AI art (may API key, may bayad):** ginagawa mula sa iisang base image para pare-pareho ang itsura. Ipakita muna ang `--dry-run` at sabihin kung ilang image ang may bayad:
  ```bash
  npm run gen-character -- <id> --poses point,thumbs-up,think --dry-run
  npm run gen-character -- <id> --poses all --poses-only      # dagdag sa existing na AI character
  ```
- **Walang API key:** gumawa ng pose images sa libreng tool, tapos i-import (tatanggalin ang background at ia-align sa base): `npm run gen-character -- <id> --pose point --import point.png point-talk.png`. Ang mga na-verify na libreng tool at paano gamitin: `docs/GUIDE.md`, seksyong "Characters", "Libreng tools para sa character art".

## Rules
- **Original characters lang.** Kapag existing na copyrighted character ang reference (anime, cartoon, mascot ng brand), sabihin na hindi ito puwedeng kopyahin, at mag-alok ng original na may kaparehong *vibe*.
- Kapag picture ng totoong tao (hal. ang user mismo), gawin lang kung sila mismo ang nagbigay o pumayag.
- Pagkatapos gumawa, piliin ang boses (`voice-over` skill) at isulat ang `role`.
