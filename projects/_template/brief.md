# Brief: <project-slug>

<!--
Paano sagutan:
- Isulat ang sagot pagkatapos ng colon (:) ng bawat tanong.
- Ang mga linyang nagsisimula sa "> Hal." ay halimbawa lang. Puwede mo silang burahin.
- Kung hindi alam o hindi kailangan, isulat ang "wala" o "hindi alam". Ang AI agent ang magtatanong ng kulang.
- WALANG PASSWORD DITO. Ang test accounts ay nasa accounts.local.md (hindi napupunta sa GitHub).
- Puwede ring ipasagot ito sa ChatGPT, Claude, o Gemini chat gamit ang docs/HANDOFF-PROMPT.md.
-->

## A. Tungkol sa video
- **Uri ng video:**
  > Hal. system-demo | tutorial | lesson | business-ad
- **Layunin:**
  > Hal. Para sa capstone defense namin sa Hunyo; ipapakita sa panel ang mga pangunahing feature.
- **Audience (sino ang manonood):**
  > Hal. Mga panelist at adviser; may alam sa IT pero hindi pa nakita ang system.
- **Format:**
  > Hal. horizontal (YouTube, presentation) | vertical (TikTok, Reels)
- **Haba:**
  > Hal. mga 3 minuto
- **Pacing:**
  > Hal. detailed (default sa lesson at tutorial: bawat konsepto may paliwanag, halimbawa, at recap) | quick (ad, teaser)
- **Characters:**
  > Hal. kodi (teacher) + isko (estudyante). Tingnan ang characters/ para sa iba.
- **Boses:**
  > Hal. default (libreng Edge sa draft; ElevenLabs o Azure sa final kung may key) | Azure (official, may libreng F0) | ElevenLabs | sariling boses | offline (MMS, non-commercial)
- **Tono:**
  > Hal. professional pero friendly, pang-defense

## B. Tungkol sa system (kung meron)
- **Pangalan ng system:**
  > Hal. E-LIKAS: Evacuation and Disaster Response System
- **Maikling paliwanag (1–2 sentence):**
  > Hal. Web system para sa barangay na nagre-record ng evacuees at nagpapadala ng alerts kapag may bagyo.
- **Problemang sinosolusyunan:**
  > Hal. Mano-mano at papel ang listahan ng evacuees, kaya mabagal ang pag-account sa mga pamilya.
- **Users at roles:**
  > Hal. Admin (MDRRMO staff): nagma-manage ng evacuation centers. Barangay staff: nagre-register ng evacuees. Resident: tumitingin ng alerts.
- **Tech stack:**
  > Hal. Laravel 11, MySQL, Blade + Tailwind, Laragon

## C. Paano patakbuhin
- **Nasaan ang code:**
  > Hal. sources/elikas (in-import gamit ang npm run import) | C:\laragon\www\elikas | C:\xampp\htdocs\elikas
- **Server:**
  > Hal. Laragon (Start All) | XAMPP | php artisan serve | npm run dev
- **URL kapag tumatakbo:**
  > Hal. http://elikas.test | http://127.0.0.1:8000 | http://localhost/elikas
- **Database:**
  > Hal. MySQL sa Laragon. Pangalan ng DB: elikas_db. May database/elikas.sql at may migrations + seeders.
- **.env notes:**
  > Hal. Kopyahin ang .env.example. DB_DATABASE=elikas_db, DB_USERNAME=root, walang password (default ng Laragon). Huwag isulat dito ang totoong API keys.
- **Iba pang kailangan bago tumakbo:**
  > Hal. npm install && npm run build para sa CSS; php artisan storage:link

## D. Features na ipapakita (ayon sa priority, pinakamahalaga muna)
<!-- Kopyahin ang block ng isang feature para magdagdag. -->

### Feature 1:
- **Role na gagamit:**
  > Hal. Barangay staff
- **Steps (pages at buttons na kiklikin):**
  > Hal. 1) Login → 2) Evacuees sa sidebar → 3) Add Evacuee → 4) punan ang form → 5) Save
- **Dapat makita sa dulo:**
  > Hal. "Evacuee added successfully" at nasa listahan na ang bagong pamilya

### Feature 2:
- **Role na gagamit:**
- **Steps (pages at buttons na kiklikin):**
- **Dapat makita sa dulo:**

### Feature 3:
- **Role na gagamit:**
- **Steps (pages at buttons na kiklikin):**
- **Dapat makita sa dulo:**

## E. Mga dapat iwasan
- **Pages na may totoong data (huwag ipakita):**
  > Hal. Reports page (may totoong pangalan ng residents), Users list
- **Features na hindi pa tapos:**
  > Hal. SMS notifications, PDF export
- **Mga salitang hindi dapat gamitin:**
  > Hal. "beta", "prototype", pangalan ng ibang school

## F. Mga termino at pronunciation
- **Mga pangalan o acronym at kung paano bigkasin:**
  > Hal. E-LIKAS = "i-li-kas"; MDRRMO = "em-di-ar-ar-em-o"; QR = "kyu-ar"

## G. Assets at references
- **Logo:**
  > Hal. assets/logo.png
- **Screenshots o recordings na meron na:**
  > Hal. assets/dashboard.png (kung hindi kayang patakbuhin ang system)
- **Mga video na gustong gayahin ang style:**
  > Hal. references/sample-style.mp4, o link sa YouTube
- **Iba pang notes:**
