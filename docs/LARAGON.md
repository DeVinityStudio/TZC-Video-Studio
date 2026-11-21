# 🐘 LARAGON: Pagpapatakbo ng Laravel o PHP system para sa video

Para ito sa capstone o system na Laravel o PHP + MySQL.
Kailangang tumatakbo ang system sa laptop mo para ma-record ito ng AI agent (auto-demo).

> Batay ang guide na ito sa Laragon 2026 v8.7.
> Puwedeng bahagyang iba ang itsura sa ibang version.

## 1. Ano ang Laragon, at bakit ito?

Ang Laragon ay app na nagpapatakbo ng web server (Apache o Nginx), PHP, at MySQL sa laptop mo, gaya ng XAMPP.
Mas madali at mas stable ito para sa Laravel.

### PHP version

- **Laragon:** Bago (hal. 8.3) at madaling palitan
- **XAMPP:** Kadalasang luma na

### Laravel

- **Laragon:** Kasama na ang Composer.
  May automatic na `http://<pangalan>.test` para sa projects sa `C:\laragon\www\`.
- **XAMPP:** Mano-mano ang setup

### Pag-start

- **Laragon:** Isang click: Start All
- **XAMPP:** Isa-isang Start sa Control Panel

### Terminal

- **Laragon:** Gumagana ang `php`, `mysql`, at `composer` pagkatapos ng Add Laragon to Path
- **XAMPP:** Madalas hindi makita ang `php`

> 💡 May XAMPP ka rin?
> Huwag silang sabay na patakbuhin.
> Mag-aagawan sila sa port 80 at 3306.

## 2. Libre ba ito para sa estudyante at capstone?

Oo, para sa non-commercial na gamit (ayon sa opisyal na site, binasa noong Nobyembre 2026):
- Libre ang unlicensed na version para sa non-commercial na gamit.
  Kumpleto ang features at walang time limit.
- Ang kapalit lang: may popup reminder paminsan-minsan.
- Ang capstone na ginagawa para matuto, at hindi ibinebenta o binabayaran, ay tugma sa "personal use for learning".

Dalawang patakaran:
- Huwag subukang alisin o i-bypass ang license popup. Bawal ito sa EULA.
- Kapag hindi ginagamit, i-Exit ang Laragon (Menu → Exit) imbes na iwan sa tray.
  Mas madalas daw lumabas ang reminder kapag laging bukas pero hindi ginagamit.

<details>
<summary>Detalye at mga pinagkunan</summary>

- Hindi na ito libre para sa lahat simula Laragon 7, pero libre ito para sa non-commercial na gamit gamit ang unlicensed na version.
  ([Docs FAQ](https://laragon.org/docs/faq): *"Free for non-commercial use with an unlicensed version"*)
- Sa [Free License Policy](https://laragon.org/free-license-policy), seksyong "Free Use (Non-Commercial)": magagamit ang Laragon *"freely, with all features included, without having a license"*.
  Ang tanging kapalit ay popup reminder.
  Walang naka-lock na feature at walang time limit.
- Ayon sa [EULA](https://laragon.org/eula), kasama sa non-commercial ang *"Personal use for learning, experimentation, or testing"*, basta ang gawa ay *"not sold, leased, sublicensed, or monetized"*.
- Commercial naman ang:
  - paggawa ng project para sa bayad na kliyente,
  - paggamit sa loob ng negosyo o organisasyong kumikita, at
  - pagpapatakbo ng production server ng kumikitang website o app.
- Walang tahasang binabanggit na "estudyante", "school", o "capstone" sa mga page na iyon.
  Kung may bayad ang project, o gagamitin ang Laragon bilang totoong server ng isang organisasyon, basahin ang [EULA](https://laragon.org/eula) o kumuha ng license.

</details>

## 3. I-install

1. Pumunta sa https://laragon.org/download/ at i-download ang **Laragon Full**.
2. Patakbuhin ang installer.
   Default settings lang.
   Ang default na folder ay `C:\laragon`.
3. Kapag may Windows security o firewall prompt, i-click ang **Allow** o **Yes**.

![Laragon download page](laragon/01-download-page.png)

## 4. Buksan ang Laragon (at ang license warning)

1. Pindutin ang Windows key, i-type ang `Laragon`, at buksan ito.

   ![Start menu: i-type ang Laragon, tapos Open](laragon/00-start-menu.png)

2. Lalabas ang license reminder.
   Normal ito sa libreng version at lumalabas tuwing bubuksan ang Laragon ([seksyon 2](#2-libre-ba-ito-para-sa-estudyante-at-capstone)):
   - ang mensaheng *"Laragon is running without a license!"*,
   - isang License Key na window, at
   - ang browser na nakabukas sa Free License Policy page.

   ![License Key window: i-click ang Close](laragon/11-license-warning.png)

3. Sa License Key na window, i-click ang **Close**.
   Hindi kailangan ng key.
   Puwede mo ring isara ang browser tab.

⚠️ Mukhang nawawala ang Laragon window?
Natatakpan lang ito ng browser.
Pindutin ang Alt+Tab at piliin ang Laragon, o i-click ang Laragon icon sa system tray ([seksyon 6](#6-add-laragon-to-path-para-gumana-ang-php-at-mysql-sa-terminal), Paraan B).

![Laragon main window](laragon/02-main-window.png)

<details>
<summary>Mga bahagi ng main window</summary>

- **Menu** (kaliwang itaas, katabi ng logo): lahat ng settings at tools.
- Listahan ng services: Apache (port 80), MySQL (port 3306), at Mailpit.
- Mga button sa ibaba:
  - **Start All**
  - **Web**: bubuksan ang website sa browser
  - **Database**: HeidiSQL
  - **Terminal**
  - **Root**: bubuksan ang `C:\laragon\www\` sa File Explorer

![Ang buong Menu (habang tumatakbo ang services, kaya "Stop" ang nasa menu)](laragon/13-full-menu.png)

</details>

## 5. I-Start All

1. I-click ang **Start All**.
2. Kapag tumatakbo na, magkakakulay ang mga service toggle, at magiging **Stop** ang Start All button.
   Lalabas din ang [Unlicensed] sa kanang itaas.
   Normal ito.

![Laragon pagkatapos ng Start All](laragon/03-start-all-running.png)

> Kailangang naka-Start All ang Laragon (lalo na ang MySQL) tuwing ide-demo o ire-record ang system.

## 6. Add Laragon to Path (para gumana ang `php` at `mysql` sa terminal)

Kailangan ito para makapagpatakbo ang AI agent ng `php artisan`, `composer`, at `mysql` sa terminal ng VS Code.
Dalawang paraan, pareho ang resulta.

**Paraan A: sa main window**
1. I-click ang **Menu** (kaliwang itaas).
   Puwede ring mag-right-click kahit saan sa window.
2. Piliin ang **Tools → Path → Add Laragon to Path**.

![Menu → Tools → Path → Add Laragon to Path](laragon/04-menu-tools-path.png)

**Paraan B: sa system tray (tabi ng orasan)**
1. I-click ang **^** (Show hidden icons) sa tabi ng orasan.
2. Right-click ang Laragon icon, tapos **Tools → Path → Add Laragon to Path**.
   (Left-click naman para buksan ang Laragon window.)

<details>
<summary>Ano ang itsura ng tray icon?</summary>

Nagbabago ang icon depende sa status:

| Tray icon | Ibig sabihin |
|---|---|
| 🐘 Light blue na elepante | Naka-stop ang services (may Start All sa menu nito) |
| 🟦 Light blue na parisukat | Tumatakbo ang services (may Stop sa menu) |

Kapag itinapat ang mouse, lalabas ang *"Left click: Open Laragon - Right click: Menu"*.
Lalabas ang menu malapit sa orasan.

![Tray icon habang tumatakbo: light blue na parisukat](laragon/05-tray-show-hidden-icons.png)
![Tray menu habang naka-stop (elepante ang icon, may Start All): Tools → Path → Add Laragon to Path](laragon/06-tray-menu-path.png)

💡 Mabilis na paraan para malaman kung naka-Start All: parisukat = tumatakbo, elepante = naka-stop.

</details>

**Pagkatapos:**
1. Isara ang **lahat** ng VS Code windows at buksan ulit.
   Kung hindi, hindi pa makikita ng terminal ang bagong Path.
2. Sa terminal ng VS Code, i-check:
   ```
   php -v
   mysql --version
   ```
   Dapat galing sa Laragon (hal. `PHP 8.3...` at `C:\laragon\bin\mysql\...`).

![php -v at mysql --version sa VS Code terminal](laragon/07-vscode-php-version.png)

<details>
<summary>XAMPP pa rin ang lumalabas sa <code>php -v</code>?</summary>

May `C:\xampp\php` sa System PATH.
Binabasa ito bago ang User PATH, kung saan inilagay ng Laragon ang sarili nito.
Alisin ito:
1. Windows key → *Edit the system environment variables* → **Environment Variables...**
2. Sa **System variables**, piliin ang **Path** → **Edit...**
3. Piliin ang `C:\xampp\php` → **Delete** → OK.
4. I-restart ang VS Code.

Hindi nito masisira ang XAMPP mismo.

</details>

## 7. I-on ang PHP extensions na kailangan ng Laravel

Madalas naka-off sa Laragon ang ilang extension na kailangan ng Laravel.
Kapag naka-off, mag-e-error ang system kahit tama ang lahat ng iba.

### `pdo_mysql`

- **Para saan:** Koneksyon ng Laravel sa MySQL
- **Error kapag naka-off:** `could not find driver`

### `zip`

- **Para saan:** Excel import o export (hal. `phpoffice/phpspreadsheet`), at `composer install`
- **Error kapag naka-off:** `requires ext-zip`, o pumapalya ang `composer install`

### Paano i-on

1. **Menu → PHP → Extensions**.
2. I-click ang `pdo_mysql` at `zip` para lumabas ang check (✓).

   ![Menu → PHP → Extensions (naka-check ang zip; i-check din ang pdo_mysql)](laragon/12-php-extensions.png)

3. I-click ang **Stop**, tapos **Start All**.
4. Sa bagong terminal sa VS Code, i-check na kasama sa listahan ang `pdo_mysql` at `zip`:
   ```
   php -m
   ```

<details>
<summary>I-check kung kumpleto ang lahat ng kailangan ng Laravel</summary>

Sa folder ng project:
```
composer check-platform-reqs
```
Dapat puro success.
Kapag may missing, i-on ang extension na nakasulat doon (hakbang 1–3 sa itaas).

</details>

## 8. Paano patakbuhin ang Laravel project

Dalawang paraan:

### Saan ang code

- **A. `php artisan serve`:** Kahit saan (hal. `C:\xampp\htdocs\elikas-backend` o `sources/elikas`)
- **B. Sa `C:\laragon\www\`:** `C:\laragon\www\elikas`

### URL

- **A. `php artisan serve`:** `http://127.0.0.1:8000`
- **B. Sa `C:\laragon\www\`:** `http://elikas.test`

### Paano patakbuhin

- **A. `php artisan serve`:** Start All (para sa MySQL), tapos `php artisan serve` sa folder ng project.
  Dapat bukas ang terminal habang nagde-demo.
- **B. Sa `C:\laragon\www\`:** Start All lang

### Kailan gamitin

- **A. `php artisan serve`:** Ayaw mong ilipat ang project (hal. nasa `htdocs` pa)
- **B. Sa `C:\laragon\www\`:** Gusto mo ng automatic na `.test` URL

### Paraan A: `php artisan serve`

1. Laragon: **Start All**.
2. Sa terminal ng VS Code, pumunta sa folder ng project at patakbuhin:
   ```
   php artisan serve
   ```
3. Buksan ang `http://127.0.0.1:8000`.

### Paraan B: `C:\laragon\www\`

1. I-click ang **Root** button sa Laragon para mabuksan ang `C:\laragon\www\`.

   ![C:\laragon\www (bubukas gamit ang Root button)](laragon/08-www-folder.png)

2. Kopyahin doon ang buong folder ng project, hal. `C:\laragon\www\elikas`.
   Ito ang magiging URL, kaya maliliit na letra at gitling lang, walang space.
3. Sa Laragon, i-click ang **Stop**, tapos **Start All** ulit, para makita ang bagong folder.
4. Kapag may permission prompt (para sa hosts file), i-click ang **Yes**.
5. Buksan ang `http://elikas.test`.
   Gumagana ito kapag nasa mismong folder ang Laravel (may `artisan` at `public/`), hindi sa subfolder.

> 💡 Hindi na kailangang i-`npm run import` ang project na nasa `C:\laragon\www\` o `htdocs`.
> Isulat lang sa `brief.md` ang path at URL.

**.env ng Laravel (para sa MySQL ng Laragon):**
```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=elikas_db
DB_USERNAME=root
DB_PASSWORD=
```
- Default ng Laragon: `root` na walang password.
- Paraan A: `APP_URL=http://127.0.0.1:8000`.
  Paraan B: `APP_URL=http://elikas.test`.

## 9. Database

**Buksan ang HeidiSQL:**
1. I-click ang **Database** button sa Laragon.
   Bubukas ang HeidiSQL Session manager.
2. Piliin ang `Laragon.MySQL` sa kaliwa (blangko ang password), tapos **Open**.

![HeidiSQL Session manager: piliin ang Laragon.MySQL, tapos Open](laragon/14-heidisql-session-manager.png)

**Kung may `.sql` file (hal. `database/elikas.sql`):**
1. Right-click sa pangalan ng connection sa kaliwa → **Create new → Database**.
   Ilagay ang pangalan na nasa `.env` (hal. `elikas_db`) → OK.
2. I-click ang bagong database sa kaliwa para mapili ito.
3. **File → Run SQL file...** → piliin ang `.sql` file → hintaying matapos.

![HeidiSQL: File → Run SQL file...](laragon/10-heidisql-run-sql.png)

**Kung may migrations at seeders (Laravel):**
1. Gumawa ng database (hakbang 1 sa itaas).
2. Sa terminal, sa folder ng project:
   ```
   php artisan migrate --seed
   ```
   ⚠️ Sa bago at walang lamang database lang.
   Huwag patakbuhin ulit kung may data na.

> ⚠️ Sample o test data lang.
> Walang totoong pangalan, number, o address ng tao sa video.

## 10. Mga karaniwang problema

### Biglang nawala ang Laragon window pagkabukas

- Natatakpan lang ng browser na binuksan ng license warning.
- Alt+Tab → Laragon, o i-click ang Laragon icon sa system tray.

### "php is not recognized" o "mysql is not recognized"

- Hindi pa naka-Add Laragon to Path ([seksyon 6](#6-add-laragon-to-path-para-gumana-ang-php-at-mysql-sa-terminal)), o hindi pa na-restart ang VS Code.
- Isara ang lahat ng VS Code windows at buksan ulit.

### `could not find driver` (kapag nagla-login o nagbubukas ng page na may database)

- Naka-off ang `pdo_mysql`.
- I-on sa Menu → PHP → Extensions → pdo_mysql, tapos Stop → Start All ([seksyon 7](#7-i-on-ang-php-extensions-na-kailangan-ng-laravel)).

### Ayaw mag-start ng Apache: port 80 is in use

- May ibang app sa port 80: kadalasan ang XAMPP, Laravel Herd, Skype, o IIS.
- Isara muna ang mga iyon, tapos Start All ulit.

### Ayaw mag-start ng MySQL: port 3306 is in use

- May ibang MySQL na tumatakbo, kadalasan ang sa XAMPP.
- I-Stop ito sa XAMPP Control Panel, tapos Start All sa Laragon.

### Iba pang error

- I-copy ang error at i-paste sa AI agent mo (Claude Code, Codex, at iba pa): *"Ayusin mo ito: ..."*

<details>
<summary>Iba pang problema</summary>

### Hindi sigurado kung tumatakbo ang Laragon

- Tingnan ang tray icon: parisukat = tumatakbo, elepante = naka-stop.
- Kapag elepante, buksan ang Laragon at i-click ang Start All.

### "Laragon is running without a license!" tuwing bubuksan

- Normal ito sa libreng version, at kumpleto pa rin ang features ([seksyon 2](#2-libre-ba-ito-para-sa-estudyante-at-capstone)).
- Isara lang.
- Huwag itong i-bypass.

### XAMPP pa rin ang PHP sa `php -v`

- Alisin ang `C:\xampp\php` sa System PATH (dulo ng [seksyon 6](#6-add-laragon-to-path-para-gumana-ang-php-at-mysql-sa-terminal)), tapos i-restart ang VS Code.

### `requires ext-zip`, o pumapalya ang `composer install`

- Naka-off ang `zip`.
- I-on sa Menu → PHP → Extensions → zip, tapos Stop → Start All.
- I-check gamit ang `composer check-platform-reqs`.

### Hindi pa rin nag-i-start ang MySQL

- I-restart ang laptop, tapos buksan ang Laragon at Start All bago ang ibang app.
- Kung ayaw pa rin, kopyahin ang error sa Laragon at i-paste sa AI agent mo.

### Hindi bumubukas ang `http://<pangalan>.test`

- I-check: (1) Naka-Start All ba?
- (2) Na-Stop at Start All ba pagkatapos ilagay ang folder?
- (3) Walang space ba ang folder name?
- (4) Nasa mismong folder ba ang Laravel, hindi sa subfolder?
- (5) Na-Yes ba ang permission prompt para sa hosts file?
- Kung ayaw pa rin, gamitin ang `php artisan serve`.

### "No application encryption key" (Laravel)

- Sa terminal ng project: `php artisan key:generate`

</details>

← Bumalik sa [SETUP.md](../SETUP.md) · [GUIDE.md](GUIDE.md)
