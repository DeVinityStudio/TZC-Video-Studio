# 🐘 LARAGON: Pagpapatakbo ng Laravel o PHP system para sa video

Para ito sa mga capstone o system na **Laravel o PHP + MySQL**. Kailangang tumatakbo ang system sa laptop mo para ma-record ito ni Claude (auto-demo).

---

## 1. Ano ang Laragon, at bakit ito?
Ang **Laragon** ay isang app na nagpapatakbo ng web server (Apache o Nginx), **PHP**, at **MySQL** sa laptop mo, gaya ng XAMPP. Mas madali at mas stable ito para sa Laravel:

| | Laragon | XAMPP |
|---|---|---|
| URL ng project | Automatic: `http://elikas.test` | `http://localhost/elikas/public` o i-edit pa ang config |
| Laravel | Kasama na ang Composer, at nakaturo agad sa `public/` | Kailangang i-setup nang mano-mano |
| Pag-start | Isang click: **Start All** | Isa-isang Start sa Control Panel |
| Terminal | `php`, `mysql`, at `composer` gumagana pagkatapos ng **Add Laragon to Path** | Madalas hindi makita ang `php` sa terminal |

> 💡 Gumagamit na ng XAMPP at gumagana ito? Ayos lang. Huwag lang sabay na patakbuhin ang XAMPP at Laragon (magkakaagawan sila ng port 80 at 3306).

---

## 2. I-install
1. Pumunta sa **https://laragon.org/download/** at i-download ang installer.
2. Patakbuhin ang installer. Default settings lang, i-Next nang i-Next. Ang default na folder ay `C:\laragon`.
3. Kapag may lumabas na Windows security o firewall prompt, i-click ang **Allow** o **Yes**.

![Laragon download page](docs/laragon/01-download-page.png)

---

## 3. Buksan at i-Start All
1. Buksan ang **Laragon** (Start menu → Laragon).
2. I-click ang **Start All**.
3. Hintaying tumakbo ang **Apache** (o Nginx) at **MySQL**. Makikita sa window na naka-start na sila.

![Laragon main window](docs/laragon/02-main-window.png)
![Laragon pagkatapos ng Start All](docs/laragon/03-start-all-running.png)

> Kailangang naka-**Start All** ang Laragon tuwing ide-demo o ire-record ang system.

---

## 4. Add Laragon to Path (para gumana ang `php` at `mysql` sa terminal)
Kailangan ito para makapagpatakbo si Claude ng `php artisan`, `composer`, at `mysql` sa terminal ng VS Code. Dalawang paraan, pareho lang ang resulta:

**Paraan A: sa main window ng Laragon**
1. **Right-click kahit saan** sa main window ng Laragon (o i-click ang **Menu** button).
2. Piliin ang **Tools → Path → Add Laragon to Path**.

![Right-click menu: Tools → Path → Add Laragon to Path](docs/laragon/04-menu-tools-path.png)

**Paraan B: sa system tray (tabi ng orasan)**
1. I-click ang **^** (*Show hidden icons*) sa tabi ng orasan sa taskbar.
2. **Right-click** ang Laragon icon.
3. Piliin ang **Tools → Path → Add Laragon to Path**.

![Show hidden icons at Laragon tray icon](docs/laragon/05-tray-show-hidden-icons.png)
![Tray menu: Tools → Path](docs/laragon/06-tray-menu-path.png)

**Pagkatapos:**
1. **Isara ang LAHAT ng VS Code windows** at buksan ulit. (Kung hindi, hindi pa makikita ng terminal ang bagong Path.)
2. Sa terminal ng VS Code, i-check:
   ```
   php -v
   mysql --version
   ```
   Dapat may lumabas na version (hal. `PHP 8.3...` at `mysql  Ver 8...`).

![php -v at mysql --version sa VS Code terminal](docs/laragon/07-vscode-php-version.png)

---

## 5. Ilagay ang Laravel project sa Laragon
Dalawang paraan para patakbuhin ang Laravel:

| | **A. Sa `C:\laragon\www\` (inirerekomenda)** | **B. `php artisan serve`** |
|---|---|---|
| Saan ang code | `C:\laragon\www\elikas` | Kahit saan (hal. `sources/elikas`) |
| URL | `http://elikas.test` | `http://127.0.0.1:8000` |
| Paano patakbuhin | **Start All** sa Laragon | `php artisan serve` sa terminal (dapat bukas ang terminal habang nagde-demo) |

**Paraan A: `C:\laragon\www\`**
1. Kopyahin ang buong folder ng project sa `C:\laragon\www\`, hal. `C:\laragon\www\elikas`.
   - Gumamit ng folder name na **walang space**, maliliit na letra at gitling lang (hal. `elikas` o `elikas-system`). Ito ang magiging URL.
2. Sa Laragon, i-click ang **Stop**, tapos **Start All** ulit, para makita ni Laragon ang bagong folder.
3. Kapag may lumabas na permission prompt (para sa *hosts* file), i-click ang **Yes**.
4. Buksan sa browser ang `http://elikas.test`.

![C:\laragon\www na may project folder](docs/laragon/08-www-folder.png)
![Project sa http://<pangalan>.test](docs/laragon/09-browser-test-url.png)

> 💡 Hindi na kailangang i-`npm run import` ang project na nasa `C:\laragon\www\`. Isulat lang sa `brief.md` ang path (`C:\laragon\www\elikas`) at URL (`http://elikas.test`).

**.env ng Laravel (para sa Laragon):**
```
APP_URL=http://elikas.test
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=elikas_db
DB_USERNAME=root
DB_PASSWORD=
```
(Default ng Laragon: `root` na walang password.)

---

## 6. Database
**Kung may `.sql` file (hal. `database/elikas.sql`):**
1. Sa Laragon, i-click ang **Database** button. Bubukas ang **HeidiSQL**, tapos i-click ang **Open** para kumonekta.
2. Right-click sa kaliwa (sa pangalan ng connection) → **Create new → Database**. Ilagay ang pangalan na nasa `.env` (hal. `elikas_db`) → OK.
3. I-click ang bagong database sa kaliwa para mapili ito.
4. **File → Run SQL file...** → piliin ang `.sql` file → hintaying matapos.

![HeidiSQL: File → Run SQL file](docs/laragon/10-heidisql-run-sql.png)

**Kung may migrations at seeders (Laravel):**
1. Gumawa ng database (hakbang 1–2 sa itaas).
2. Sa terminal, sa loob ng folder ng project:
   ```
   php artisan migrate --seed
   ```

> ⚠️ Sample o test data lang ang ilagay. Walang totoong pangalan, number, o address ng tao sa video.

---

## 7. Mga karaniwang problema

| Problema | Ayos |
|---|---|
| **"php is not recognized"** o **"mysql is not recognized"** | Hindi pa naka-**Add Laragon to Path** (hakbang 4), o hindi pa na-restart ang VS Code. Isara ang **lahat** ng VS Code windows at buksan ulit. |
| **Ayaw mag-start ng Apache: port 80 is in use** | May ibang app na gumagamit ng port 80: kadalasan ang **XAMPP** na tumatakbo pa, **Skype**, o **IIS**. Isara muna ang XAMPP (Stop sa Control Panel, tapos Quit) o ang Skype, tapos **Start All** ulit. |
| **Ayaw mag-start ng MySQL: port 3306 is in use** | May ibang MySQL na tumatakbo, kadalasan ang MySQL ng **XAMPP**. I-Stop ito sa XAMPP Control Panel, tapos **Start All** sa Laragon. |
| **Hindi pa rin nag-i-start ang MySQL** | I-restart ang laptop, tapos buksan ang Laragon at **Start All** bago ang ibang app. Kung ayaw pa rin, kopyahin ang error sa Laragon at i-paste kay Claude. |
| **Hindi bumubukas ang `http://<pangalan>.test`** | (1) Naka-Start All ba? (2) Na-Stop at Start All ba pagkatapos ilagay ang folder? (3) Walang space ang folder name? (4) Na-Yes ba ang permission prompt para sa hosts file? |
| **"No application encryption key"** (Laravel) | Sa terminal ng project: `php artisan key:generate` |
| **Iba pang error** | I-copy ang error at i-paste kay Claude Code: *"Ayusin mo ito: ..."* |

---

← Bumalik sa [SETUP.md](SETUP.md) · [GUIDE.md](GUIDE.md)
