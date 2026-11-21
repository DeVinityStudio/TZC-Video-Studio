# ⌨️ Commands

Lahat ng command ay pinapatakbo sa terminal, sa loob ng studio folder. Palitan ang `<slug>` ng pangalan ng project mo (hal. `juan-milktea`).

Lumalabas ang "Usage" kahit tama ang command? Sa PowerShell, minsan nawawala ang `--`. Gumamit ng Command Prompt o ng [direktang command](../SETUP.md#direktang-commands-kapag-may-problema-ang-npm-run).

## Setup at check

| Command | Ginagawa |
|---|---|
| `node scripts/bootstrap.mjs` | Unang setup: nag-aalok mag-install ng kulang na programs (winget), at nag-a-update ng packages. Ligtas ulitin. Options: `--yes`, `--no-install`, `--dry-run` |
| `npm run check` | I-check kung kumpleto ang requirements |
| `npm run setup` | Setup wizard: format, boses, at character art |

## Paggawa ng video

| Command | Ginagawa |
|---|---|
| `npm run new-project -- <slug>` | Bagong project na may `brief.md` at `accounts.local.md` |
| `npm run new-project -- <slug> --from sample-business-ad` | Bagong project na kopya ng isang sample ([MANUAL.md](MANUAL.md)) |
| `npm run import -- "<path>" [--zip]` | Kopyahin ang code ng system sa `sources/` nang walang mabibigat na files |
| `npm run detect -- <folder>` | Alamin kung paano patakbuhin ang project sa `sources/` |
| `npm run capture -- <slug> --draft` | Auto-demo: i-record ang system (Playwright) |
| `npm run validate -- <slug>` | I-check ang `script.json` bago mag-voice at mag-render |
| `npm run voice -- <slug> [--draft \| --final]` | Gumawa ng boses at timeline. `--provider edge\|azure\|elevenlabs\|mms\|gtts\|silent` para pumili. `--dry-run` = ipakita lang ang babasahin at dami ng characters (walang bayad) |
| `npm run pronounce -- "OneDrive" "E-LIKAS" [--character pixie] [--provider edge]` | Pakinggan ang bigkas ng mga salita → `out/pronounce/`, at ipakita ang respelling. `--dry-run` = respelling lang |
| `npm run still -- <slug> auto` | Preview images sa `out/stills/` |
| `npm run render -- <slug> [--preview]` | Gumawa ng MP4 sa `out/` (`--preview` = mabilis, half-res) |
| `npm run english-test -- ["pangungusap na may *English*"]` | Ikumpara ang paraan ng English na tono (respelling, multilingual, palit-boses, ElevenLabs) → `out/pronounce/english-test/` |
| `npm run make -- <slug> --draft --preview` | Boses + render, mabilis at libre (Edge multilingual) para sa pag-check |
| `npm run make -- <slug> --final` | Boses + render: ElevenLabs kapag may key at voice IDs, kung wala Edge multilingual ([Boses](GUIDE.md#4-boses)) |
| `npm run thumbnail -- <slug>` | YouTube thumbnail (1280×720) → `out/<slug>-thumbnail.png` |
| `npm run studio` | Live preview sa browser |

## Characters, boses, at images

| Command | Ginagawa |
|---|---|
| `npm run character -- list` | Listahan ng characters |
| `npm run character -- preview <id>` | Preview image ng character: expressions at ang 7 poses |
| `npm run character -- new <id>` | Bagong SVG character |
| `npm run gen-character -- <id> ...` | AI o imported na character art (may bayad ang AI) |
| `npm run gen-character -- <id> --poses all --poses-only --dry-run` | Poses mula sa base image ng AI character (alisin ang `--dry-run` para gawin; may bayad bawat image) |
| `npm run gen-character -- <id> --pose point --import point.png point-talk.png` | I-import ang sariling drawing ng isang pose (libre) |
| `npm run gen-image -- <slug> <name> --kind product\|logo\|background --prompt "..." --dry-run` | AI product photo, logo, o background (may bayad; `--dry-run` muna) |
| `npm run clone-voice -- <id>` | I-clone ang boses mo (ElevenLabs, may bayad) |

## Para sa developers

| Command | Ginagawa |
|---|---|
| `npm run sync-skills [-- --check]` | Kopyahin ang `.claude/skills/` sa `.agents/skills/` (patakbuhin pagkatapos baguhin ang skills) |
| `npm run check-links` | Hanapin ang sirang links sa lahat ng markdown files |
