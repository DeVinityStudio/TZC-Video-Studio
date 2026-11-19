---
name: create-character
description: Gumawa o baguhin ang chibi character mula sa description o reference picture: libreng SVG (gawa ni Claude), AI-generated art (OpenAI/Gemini), o sariling drawings ng user. Use when the user describes a character, sends a reference pic, wants a new or custom character, or wants to change how a character looks.
---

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

Steps: `npm run character -- new <id> --name "Maya"`, i-edit ang `look`, tapos `npm run character -- preview <id>` at **TINGNAN ang `characters/<id>/preview.png`**. Ulitin hanggang tugma.
Kapag may reference picture: tingnan ito, at kunin ang kulay ng buhok, balat, damit, at accessories.

## Option B: AI-generated art (mas maganda, may bayad)
Kailangan: `imageGen.provider` sa studio.config.json (`openai` o `gemini`) at API key sa `.env` (`OPENAI_API_KEY` / `GEMINI_API_KEY`).
```bash
npm run gen-character -- <id> --name "Maya" --describe "..." --ref "projects/<slug>/references/maya.jpg" --dry-run   # tingnan muna ang prompt
npm run gen-character -- <id> --name "Maya" --describe "..." --ref "..."
npm run character -- preview <id>
```
Gumagawa ito ng idle, tapos ine-edit ang idle para sa talk (bukas ang bibig) at blink, para pare-pareho ang itsura. Tinatanggal din nito ang background. **Sabihin muna sa user na may bayad ito bago patakbuhin.** Kung hindi magkapareho ang poses, ulitin o ayusin ang description.

## Option C: Sariling drawings o art mula sa ibang tool
```bash
npm run gen-character -- <id> --name "Maya" --import idle.png talk.png blink.png
```
Pareho dapat ang pose. Ang pagkakaiba lang ay ang bibig o mata. Puwede ang solid background (tatanggalin ito) o transparent PNG. Puwede ring animated na `.webm` na may alpha: ilagay mano-mano sa `images`.

## Rules
- **Original characters lang.** Kapag existing na copyrighted character ang reference (anime, cartoon, mascot ng brand), sabihin na hindi ito puwedeng kopyahin, at mag-alok ng original na may kaparehong *vibe*.
- Kapag picture ng totoong tao (hal. ang user mismo), gawin lang kung sila mismo ang nagbigay o pumayag.
- Pagkatapos gumawa, piliin ang boses (`voice-over` skill) at isulat ang `role`.
