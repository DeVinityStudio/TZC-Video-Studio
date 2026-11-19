> 👋 **Bagong clone? Basahin ang [SETUP.md](SETUP.md)**

# 🎬 TZC Video Studio

AI video workspace: mag-prompt ka lang, at si Claude ang gagawa ng video. Dalawang chibi characters ang nag-uusap at nagpapaliwanag sa **Taglish**, may voice over, captions, at visuals.

**Mga puwedeng gawin:** system demo (capstone), tutorial, programming lesson, business ad, at kahit anong explainer.

> 📖 **Bago ka pa lang? Basahin ang [GUIDE.md](GUIDE.md).** Nandoon ang step-by-step sa Tagalog.

## Quick start
```bash
npm install
npx playwright install chromium
pip install -r requirements.txt
npm run check            # tinitingnan kung kumpleto ang requirements
npm run setup            # piliin ang format, boses, at character art
```
Kailangan: [Node.js LTS](https://nodejs.org), [Python 3](https://www.python.org/downloads/) (i-check ang "Add to PATH"), at ffmpeg (Windows: `winget install Gyan.FFmpeg`).

## Paano gamitin
Buksan ang folder sa **VS Code (Claude Code)** o sa **Claude desktop app**, tapos mag-prompt:

- *"Gawa tayo ng system demo video ng project namin sa sources/E-LIKAS"*
- *"Gawa ng 30-second ad para sa milk tea shop ko, nasa projects/milktea/assets ang logo"*
- *"Programming lesson tungkol sa for loop sa Python, para sa beginners"*

## Mga feature
| Feature | Paano |
|---|---|
| 🤖 **Auto-demo** | Ilagay ang project sa `sources/`. Patatakbuhin ito ni Claude, ire-record, at automatic ang highlights. |
| 🗣️ **Voice over** | Edge TTS (libre), Google TTS (libre), ElevenLabs (bayad), o **sarili mong boses** |
| 🧑‍🎨 **Characters** | Mula sa description o reference pic: SVG (libre), AI art (OpenAI/Gemini), o sariling drawings |
| 🎞️ **Templates** | title, screenshot (pan/zoom + highlight), video, code, steps, flow, product, cta, logo-intro |
| 📐 **Formats** | Vertical 9:16 (TikTok/Reels) at horizontal 16:9 (YouTube) |

## Commands
| Command | Ginagawa |
|---|---|
| `npm run check` | I-check ang requirements |
| `npm run setup` | Setup wizard |
| `npm run detect -- <folder>` | Alamin kung paano patakbuhin ang project sa sources/ |
| `npm run capture -- <slug>` | Auto-demo recording (Playwright) |
| `npm run voice -- <slug>` | Gumawa ng voice over at timeline |
| `npm run still -- <slug> auto` | Preview images |
| `npm run render -- <slug> [--preview]` | I-render ang MP4 |
| `npm run make -- <slug>` | Voice + render |
| `npm run studio` | Live preview sa browser |
| `npm run character -- list / preview <id> / new <id>` | Characters |
| `npm run gen-character -- <id> ...` | AI o imported na character art |
| `npm run clone-voice -- <id>` | I-clone ang boses mo (ElevenLabs) |

## Mga sample
- `projects/sample-system-demo`: system showcase gamit ang screenshots
- `projects/sample-auto-demo`: auto-demo ng `sources/_example-stockwise`
- `projects/sample-business-ad`: business ad (milk tea shop)

```bash
npm run make -- sample-business-ad --preview
```
