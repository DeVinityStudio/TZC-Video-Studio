---
name: auto-demo
description: Patakbuhin ang isang project na nasa sources/ (capstone, web system, app), i-click ang features gamit ang Playwright, at awtomatikong kumuha ng screen recording + screenshots + highlight coordinates para sa video. Use when the user put a project folder in sources/ or asks the agent to "i-run/i-demo/i-play ang system" for a video.
---
<!-- GENERATED mula sa .claude/skills/auto-demo/SKILL.md ng "npm run sync-skills". Huwag i-edit dito: i-edit ang .claude/skills/auto-demo/SKILL.md, tapos patakbuhin ang npm run sync-skills. -->

# Auto-demo

## 0. Ilagay ang project sa sources/
Kung nasa ibang folder pa ang project ng user, i-import ito (iniiwan ang node_modules, vendor, .git, build, logs, at malalaking video):
```bash
npm run import -- "<path ng project>" [--name <pangalan>] [--include-vendor] [--zip]
```
- Kung may kaparehong folder na sa `sources/`, **magtanong muna sa user** bago gamitin ang `--force`.
- **XAMPP projects** na kailangang manatili sa `C:\xampp\htdocs\`: huwag nang i-import. Basahin at i-demo ito kung nasaan ito, gamit ang path at URL na ibibigay ng user (hal. `http://localhost/elikas`).

## 1. Kilalanin ang project
**Kapag may `projects/<slug>/brief.md`:** basahin muna ito nang buo. Nandoon ang path ng code, server (Laragon, XAMPP, artisan, npm), URL, database, features kada role (D), at mga iiwasan (E). Gamitin ang `projects/<slug>/accounts.local.md` para sa login ng bawat role (test accounts lang; huwag i-print ang passwords). Itanong lang ang kulang, at **ipakita ang buod ng plano bago magpatakbo ng kahit ano.** Sundin ang steps ng bawat feature sa brief para sa demo flow.

```bash
npm run detect -- "<folder sa sources/>"
```
Basahin din ang README, routes o pages, at ang database schema para malaman ang **features** at ang **tamang flow**. Gumawa ng maikling listahan ng features at ipakita sa user: "Ito ang mga nakita ko. Alin ang ipapakita natin?"

## 2. Patakbuhin
- **Galing sa `npm run import` ang project?** Wala pa itong dependencies (sadyang hindi kinopya). **Magtanong muna sa user**, tapos i-install sa loob mismo ng `sources/<name>`, hindi sa studio root: `npm install` (may `package.json`), `composer install` (may `composer.json` at walang `vendor/`), `pip install -r requirements.txt` (may `requirements.txt`, mas mabuti sa sariling venv), at iba pa ayon sa detector. Hal. `npm install --prefix "sources/<name>"`, o patakbuhin ang command sa folder na iyon.
- Sundin ang mga mungkahing `run` command ng detector. **Magtanong bago mag-install ng malalaking bagay o bago gumalaw sa database ng user.**
- Kailangan kadalasan: `.env`, database (XAMPP/MySQL import ng `.sql`), at isang **test account**. Hingin ang mga ito sa user (o kunin sa `accounts.local.md`). Huwag manghula ng passwords.
- **Laragon:** kapag nasa `C:\laragon\www\<name>` ang project, ang URL ay `http://<name>.test` at kailangan lang i-click ng user ang **Start All**. Kapag "php is not recognized" o "mysql is not recognized", ituro ang **Add Laragon to Path** (right-click sa Laragon window o tray icon → Tools → Path → Add Laragon to Path) at ang pag-restart ng VS Code. Detalye sa `docs/LARAGON.md`.
- Ang password na ita-type sa `demo-flow.json` ay galing sa test account lang. Naka-mask ito sa screenshot, pero huwag itong isulat sa script o captions.
- Patakbuhin ang server sa background, tapos i-check na sumasagot ang URL.
- **Kung hindi kayang patakbuhin** (native mobile app, kulang ang credentials o hardware): sabihin nang malinaw at hingin na lang ang screenshots o screen recordings. Puwede pa ring basahin ang code para sa script.

## 3. Isulat ang demo flow → `projects/<slug>/demo-flow.json`
```json
{
  "title": "E-LIKAS: Paano mag-report",
  "format": "vertical",
  "baseUrl": "http://localhost:8000",
  "viewport": {"width": 1440, "height": 900},
  "pauseMs": 700,
  "steps": [
    {"goto": "/login", "shot": "login-page"},
    {"fill": "#email", "value": "demo@test.com", "label": "Email", "shot": "email"},
    {"fill": "#password", "value": "demo123"},
    {"click": "button[type=submit]", "label": "Login", "shot": "login-button"},
    {"waitFor": "text=Dashboard", "shot": "dashboard", "highlight": ".summary-cards", "label": "Summary"}
  ]
}
```
- Actions: `goto`, `click`, `fill`/`type` (+`value`), `select` (+`value`), `check`, `hover`, `press`, `scroll` (pixels), `waitFor` (selector), `wait` (ms).
- `shot`: pangalan ng screenshot. Sa `click`, kinukuha ito **bago** i-click para kita ang button. Sa iba, **pagkatapos**.
- `label`: lalabas sa highlight. `highlight`: ibang selector na iha-highlight imbes na ang target.
- Selectors: unahin ang `#id`, `[name=...]`, `text=...`, o `button:has-text('Save')`. Kunin ang mga ito mula sa source code (HTML, Blade, JSX).
- Para sa mobile-first na system: `"viewport": {"width": 430, "height": 932}` (bagay sa vertical video, mas malaki ang UI).

## 4. I-record
```bash
npm run capture -- <slug> --draft      # --headed para makita habang tumatakbo
```
Output: `public/assets/screenshots/<slug>/*.png`, `public/assets/recordings/<slug>/demo.webm`, `projects/<slug>/captures.json` (src, url, **highlight coordinates**, at `t` = segundo sa recording), at `script.draft.json`.
Kapag nag-fail: tingnan ang `public/assets/screenshots/<slug>/_error.png`, ayusin ang selector, at ulitin.

## 5. Gawing script
- TINGNAN ang screenshots. Kunin ang `highlight` mula sa captures.json (exact na ito, huwag nang hulaan).
- Mga screenshot scene na may highlight kada linya = malinaw na tutorial.
- Para sa tuloy-tuloy na galaw (typing, page transition): `{"type": "video", "src": "<captures.video>", "startFrom": <t × 30>}`.
- Sundin ang **write-taglish-script** at ang preset.

## Lite mode (walang vision o mahinang model)
Gamitin kapag hindi mo kayang tingnan ang images (walang vision, o error kapag binubuksan ang PNG), o kapag sinabi ng user na libre o mahina ang model niya. Sabihin sa user: "Lite mode ang gagamitin ko dahil ...".
- **Default: screenshots mula sa user, hindi auto-demo.** Hilingin sa user na mag-screenshot (Win+Shift+S) ng bawat screen ng feature at ilagay sa `projects/<slug>/assets/` na may malinaw na pangalan (hal. `01-login.png`, `02-dashboard.png`). Huwag patakbuhin ang system nila.
- **Kung gusto pa rin ng user ang auto-demo** (at kaya mong magpatakbo ng commands): puwede, dahil hindi kailangan ng vision ang `npm run capture`. Kunin ang selectors mula sa source code, at kapag nag-fail, basahin ang error message sa terminal (hindi ang `_error.png`). Pagkatapos, **ang highlights ay galing lang sa `captures.json`**: kopyahin ang `highlight` ng bawat shot nang eksakto.
- **Kung may `captures.json` na** (pinatakbo ng user o ng ibang agent), gamitin ito: `src` at `highlight` ng bawat shot.
- **Highlights na hindi mo makita:** huwag hulaan ang coordinates. Itanong sa user (tingnan ang "Highlight coordinates" sa `docs/MANUAL.md`), o gumamit ng screenshot scene na walang `highlight` (buong screen lang, walang zoom).
- Bago mag-voice at mag-render: `npm run validate -- <slug>` hanggang ✅. Pagkatapos ng `npm run still -- <slug> auto`, hilingin sa user na buksan ang `out/stills/` at kumpirmahin kung tama ang puwesto ng highlights.

## Privacy
Sample o test data lang. Kung may lumabas na totoong pangalan, number, o address sa screen, sabihin sa user bago gamitin.
