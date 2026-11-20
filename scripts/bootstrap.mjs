#!/usr/bin/env node
// node scripts/bootstrap.mjs → one-time setup pagka-clone ng repo (ligtas ulitin, hal. pagkatapos ng git pull).
// Node built-ins lang ang gamit, kaya gumagana kahit hindi pa nagagawa ang npm install.
//
// Options:
//   --yes, -y      i-install ang kulang na programs gamit ang winget nang hindi nagtatanong (Windows)
//   --no-install   huwag mag-alok ng winget install; instructions lang
//   --dry-run      ipakita lang kung ano ang kulang at ang winget commands; walang ini-install o binabago
// Para sa testing lang:
//   BOOTSTRAP_TEST_MISSING=ffmpeg,python   ituring na kulang sa unang check (parang hindi pa naka-install)
//   BOOTSTRAP_TEST_STILL_MISSING=1         kulang pa rin pagkatapos ng "install" (para sa restart message)
//   BOOTSTRAP_TEST_WINGET=<file.mjs>       pekeng winget (Node script) imbes na ang totoong winget
//   BOOTSTRAP_INTERACTIVE=1                magtanong kahit hindi terminal ang stdin (naka-pipe ang sagot)
import {spawnSync} from 'node:child_process';
import {copyFileSync, existsSync} from 'node:fs';
import {release} from 'node:os';
import {dirname, join} from 'node:path';
import {createInterface} from 'node:readline';
import {fileURLToPath} from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(ROOT);
const isWin = process.platform === 'win32';
const isMac = process.platform === 'darwin';
const argv = process.argv.slice(2);
const AUTO_YES = argv.includes('--yes') || argv.includes('-y');
const NO_INSTALL = argv.includes('--no-install');
const DRY_RUN = argv.includes('--dry-run');
const TEST_MISSING = new Set((process.env.BOOTSTRAP_TEST_MISSING || '').split(',').map((s) => s.trim()).filter(Boolean));
const INTERACTIVE = (process.stdin.isTTY && process.stdout.isTTY && !process.env.CI) || process.env.BOOTSTRAP_INTERACTIVE === '1';

const say = (m = '') => console.log(m);
const step = (n, m) => say(`\n━━━ ${n}. ${m} ━━━`);
// stdio: 'inherit' para makita ang progress ng install.
const runLive = (cmd, args, opts = {}) => spawnSync(cmd, args, {stdio: 'inherit', ...opts}).status === 0;
const runQuiet = (cmd, args, opts = {}) => spawnSync(cmd, args, {encoding: 'utf8', ...opts});
// npm at npx ay .cmd files sa Windows, kaya kailangan ng shell (simple args lang ang ipinapasa).
const npm = (args) => runLive(isWin ? 'npm.cmd' : 'npm', args, {shell: isWin});
const npx = (args) => runLive(isWin ? 'npx.cmd' : 'npx', args, {shell: isWin});
// Python sa pamamagitan ng scripts/py.mjs (py → python → python3). Walang shell para hindi mahati ang args.
const py = (args, live = true) =>
  live ? runLive(process.execPath, ['scripts/py.mjs', ...args]) : runQuiet(process.execPath, ['scripts/py.mjs', ...args]);

// ── Tanong (y/N) ────────────────────────────────────────────────────────────────
// Isang readline para sa lahat ng tanong, para gumana rin kapag naka-pipe ang mga sagot (testing).
let rl = null;
const pending = [];
const lines = [];
function ask(question, defaultYes = false) {
  if (!rl) {
    rl = createInterface({input: process.stdin});
    rl.on('line', (l) => (pending.length ? pending.shift()(l) : lines.push(l)));
    rl.on('close', () => { while (pending.length) pending.shift()(''); });
  }
  rl.resume();
  process.stdout.write(`${question} ${defaultYes ? '(Y/n)' : '(y/N)'} `);
  return new Promise((resolve) => {
    const done = (answer) => {
      rl.pause(); // huwag agawan ng input ang winget o npm habang tumatakbo
      const a = String(answer).trim().toLowerCase();
      if (!process.stdin.isTTY) say(a); // ipakita ang sagot kapag naka-pipe
      resolve(a ? a === 'y' || a === 'yes' || a === 'oo' : defaultYes);
    };
    lines.length ? done(lines.shift()) : pending.push(done);
  });
}

// ── PATH refresh (Windows) ──────────────────────────────────────────────────────
// Pagkatapos ng winget install, nasa registry na ang bagong PATH pero hindi pa sa prosesong ito.
// Binabasa ulit ang Machine + User PATH (gaya ng ginagawa ng Windows sa bagong terminal) at idinadagdag dito.
function readRegPath(key) {
  const r = runQuiet('reg', ['query', key, '/v', 'Path']);
  if (r.status !== 0) return '';
  const m = r.stdout.match(/^\s*Path\s+REG_(?:EXPAND_)?SZ\s+(.*)$/im);
  return m ? m[1].trim() : '';
}
const expandVars = (s) => s.replace(/%([^%]+)%/g, (all, name) => process.env[name] ?? all);
function refreshPath() {
  if (!isWin) return false;
  const machine = readRegPath('HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Environment');
  const user = readRegPath('HKCU\\Environment');
  if (!machine && !user) return false;
  const seen = new Set();
  const parts = [...expandVars(machine).split(';'), ...expandVars(user).split(';'), ...(process.env.PATH || '').split(';')]
    .map((p) => p.trim())
    .filter((p) => p && !seen.has(p.toLowerCase()) && seen.add(p.toLowerCase()));
  process.env.PATH = parts.join(';');
  return true;
}

// ── Mga requirement ─────────────────────────────────────────────────────────────
const nodeMajor = Number(process.versions.node.split('.')[0]);
const REQS = {
  node: {
    name: 'Node.js LTS',
    check: () => (nodeMajor >= 18 ? `Node.js ${process.versions.node}` : null),
    winget: 'OpenJS.NodeJS.LTS',
    brew: 'brew install node',
    apt: 'Node.js LTS: https://nodejs.org/en/download (piliin ang Linux)',
  },
  git: {
    name: 'Git',
    check: () => { const r = runQuiet('git', ['--version']); return r.status === 0 ? r.stdout.trim() : null; },
    winget: 'Git.Git',
    brew: 'brew install git',
    apt: 'sudo apt install git',
  },
  python: {
    name: 'Python 3.13',
    check: () => { const r = py(['-c', 'import sys; print(sys.version.split()[0])'], false); return r.status === 0 ? `Python ${r.stdout.trim()}` : null; },
    winget: 'Python.Python.3.13',
    brew: 'brew install python@3.13',
    apt: 'sudo apt install python3 python3-pip python3-venv',
  },
  ffmpeg: {
    name: 'ffmpeg',
    check: () => (runQuiet('ffmpeg', ['-version']).status === 0 ? 'ffmpeg' : null),
    winget: 'Gyan.FFmpeg',
    brew: 'brew install ffmpeg',
    apt: 'sudo apt install ffmpeg',
  },
};
const ORDER = ['git', 'node', 'python', 'ffmpeg'];
let afterInstall = false;
const checkReq = (k) =>
  TEST_MISSING.has(k) && (!afterInstall || process.env.BOOTSTRAP_TEST_STILL_MISSING === '1') ? null : REQS[k].check();
const FAKE_WINGET = process.env.BOOTSTRAP_TEST_WINGET;
const winget = (args, live) =>
  FAKE_WINGET
    ? (live ? runLive : runQuiet)(process.execPath, [FAKE_WINGET, ...args])
    : (live ? runLive : runQuiet)('winget', args);
const wingetArgs = (id) => ['install', '-e', '--id', id, '--source', 'winget', '--accept-source-agreements', '--accept-package-agreements'];
const wingetCmd = (id) => `winget install -e --id ${id}`;
const hasApt = !isWin && !isMac && runQuiet('sh', ['-c', 'command -v apt-get']).status === 0;
const manualFix = (k) => {
  const r = REQS[k];
  if (isWin) return `Sa terminal: ${wingetCmd(r.winget)}`;
  if (isMac) return `Sa terminal: ${r.brew}`;
  return hasApt ? `Sa terminal: ${r.apt}` : `I-install gamit ang package manager ng Linux distro mo (hal. ${r.apt})`;
};

// "Python was not found" ng Microsoft Store: ang App execution alias na python.exe ang tumatakbo.
function pythonStoreAlias() {
  if (!isWin) return false;
  const r = runQuiet('python', ['--version']);
  return r.status === 9009 || /was not found|Microsoft Store/i.test(`${r.stdout ?? ''}${r.stderr ?? ''}`);
}
async function explainStoreAlias(offerDefault) {
  say('\n  💡 Lumabas ang "Python was not found" ng Microsoft Store.');
  say('     Ibig sabihin: may "shortcut" ang Windows na nagpapanggap na python at nagtuturo sa Microsoft Store.');
  say('     Ang ayos: i-OFF ito sa Windows Settings → Apps → Advanced app settings → App execution aliases');
  say('     → i-OFF ang "python.exe" at "python3.exe" (parehong "App Installer").');
  if (!INTERACTIVE || DRY_RUN) return;
  if (await ask('  Buksan ko ba ang Windows Settings page na iyon?', offerDefault)) {
    // Windows 11 (build 22000+): "Advanced app settings" page. Windows 10: nasa Apps & features ang link.
    const win11 = Number(release().split('.')[2] || 0) >= 22000;
    const uri = win11 ? 'ms-settings:advanced-apps' : 'ms-settings:appsfeatures';
    runQuiet('cmd', ['/c', 'start', '', uri]);
    say(`  ↗️  Binuksan ang Settings. Kung hindi ito ang tamang page, sundin ang daan sa itaas.${win11 ? '' : ' (Windows 10: i-click ang "App execution aliases" sa Apps & features.)'}`);
  }
}

// ── Simula ──────────────────────────────────────────────────────────────────────
say('\n🎬 TZC Video Studio: first-time setup (bootstrap)');
say(`   Folder: ${ROOT}`);
if (DRY_RUN) say('   (--dry-run: walang ini-install o binabago)');
if (/onedrive/i.test(ROOT)) {
  say('\n⚠️  Nasa OneDrive folder ang studio. Puwedeng bumagal o masira ang npm install at renders dahil sa syncing.');
  say('   Mas mabuting i-clone ulit sa folder na hindi naka-sync, hal. C:\\Users\\<pangalan>\\TZC-Video-Studio');
}

// ── 1. Programs ─────────────────────────────────────────────────────────────────
step(1, 'Tinitingnan ang mga kailangang programs');
const status = {};
for (const k of ORDER) {
  status[k] = checkReq(k);
  say(status[k] ? `  ✅ ${status[k]}` : `  ❌ ${REQS[k].name}`);
}
let missing = ORDER.filter((k) => !status[k]);
const storeAliasAtStart = missing.includes('python') && pythonStoreAlias();
let needRestart = false; // na-install pero hindi pa makita sa prosesong ito
let declined = []; // tinanong pero "hindi" ang sagot
let nodeUpdated = false;

if (missing.length) {
  const canWinget = isWin && winget(['--version'], false).status === 0;
  if (isWin && !canWinget) say('\n  ⚠️  Walang winget sa computer na ito (kailangan ng "App Installer" mula sa Microsoft Store). Mano-mano ang install.');
  if (!isWin || !canWinget || NO_INSTALL) {
    say('\n  Paano i-install ang kulang:');
    for (const k of missing) say(`   • ${REQS[k].name}: ${isWin && !canWinget ? 'tingnan ang SETUP.md, Hakbang 1' : manualFix(k)}`);
  } else if (DRY_RUN || (!INTERACTIVE && !AUTO_YES)) {
    say(DRY_RUN ? '\n  Ito ang mga ipapatakbo (hindi tatakbo dahil --dry-run):' : '\n  Hindi makapagtanong dito (hindi interactive). I-type ang mga ito sa terminal:');
    for (const k of missing) say(`   • ${REQS[k].name}: ${wingetCmd(REQS[k].winget)}`);
    if (!DRY_RUN) say('  O patakbuhin ulit ang bootstrap sa sarili mong terminal para tanungin ka, o idagdag ang --yes.');
  } else {
    const attempted = [];
    for (const k of missing) {
      const r = REQS[k];
      const yes = AUTO_YES || (await ask(`\n  Kulang ang ${r.name}. I-install ko ba gamit ang winget?`));
      if (!yes) { say(`  ⏭️  Hindi ini-install. Mano-mano: ${wingetCmd(r.winget)}`); continue; }
      say(`  ▶ ${wingetCmd(r.winget)}`);
      const ok = winget(wingetArgs(r.winget), true);
      // winget: non-zero din kapag "already installed"/"no upgrade", kaya ang check pagkatapos ang basehan
      if (!ok) say('  ⚠️  May error o babala ang winget (tingnan sa itaas). Titingnan ko pa rin kung gumagana na.');
      attempted.push(k);
      if (k === 'node') nodeUpdated = true;
    }
    declined = missing.filter((k) => !attempted.includes(k));
    if (attempted.length) {
      say('\n  🔄 Binabasa ulit ang PATH mula sa Windows (para hindi na kailangang i-restart ang VS Code)...');
      if (!refreshPath()) say('  ⚠️  Hindi mabasa ang PATH sa registry.');
      afterInstall = true;
      for (const k of attempted) {
        if (k === 'node') continue; // ang tumatakbong Node ay luma pa rin hanggang i-restart
        status[k] = checkReq(k);
        say(status[k] ? `  ✅ ${status[k]}` : `  ❌ ${REQS[k].name}: hindi pa makita`);
      }
      missing = ORDER.filter((k) => !status[k]);
      needRestart = attempted.some((k) => !status[k]) || nodeUpdated;
    }
  }
}

// Store alias: ipaliwanag kapag wala pa ring Python, o kapag gumagana na ang Python (sa py) pero "python" ay alias pa rin.
if (isWin && pythonStoreAlias()) {
  if (!status.python) await explainStoreAlias(true);
  else {
    say('\n  ℹ️  Gumagana ang Python sa studio, pero ang command na "python" ay ang Microsoft Store shortcut pa rin.');
    await explainStoreAlias(storeAliasAtStart);
  }
}
rl?.close(); // tapos na ang mga tanong

if (DRY_RUN) {
  say('\n(--dry-run) Tapos. Walang binago.\n');
  rl?.close();
  process.exit(missing.length ? 1 : 0);
}

// ── 2. npm packages ─────────────────────────────────────────────────────────────
const failed = [];
step(2, 'npm install (video engine packages, ilang minuto ito)');
const npmOk = nodeMajor >= 18 && npm(['install']);
if (!npmOk) failed.push('npm install');

// ── 3. Playwright Chromium ──────────────────────────────────────────────────────
step(3, 'npx playwright install chromium (browser para sa auto-demo)');
let chromiumOk = false;
if (npmOk) {
  chromiumOk = npx(['playwright', 'install', 'chromium']);
  if (!chromiumOk) failed.push('npx playwright install chromium');
} else say('  ⏭️  Nilaktawan dahil pumalya ang npm install.');

// ── 4. Python packages ──────────────────────────────────────────────────────────
step(4, 'pip install -r requirements.txt (voice over at image tools)');
let pipOk = false;
if (status.python) {
  pipOk = py(['-m', 'pip', 'install', '--disable-pip-version-check', '-r', 'requirements.txt']);
  if (!pipOk) {
    say('\n  Pumalya ang pip. Susubukang i-install ang pip (ensurepip) at uulitin...');
    py(['-m', 'ensurepip', '--upgrade']);
    pipOk = py(['-m', 'pip', 'install', '--disable-pip-version-check', '-r', 'requirements.txt']);
  }
  if (!pipOk) failed.push('pip install -r requirements.txt');
} else say('  ⏭️  Nilaktawan dahil wala pang Python.');

// English pronunciation dictionary (CMU, ~3.6 MB) para sa tamang bigkas ng English terms; para gumana rin offline
let dictOk = false;
if (status.python) {
  say('\n  English pronunciation dictionary (para sa tamang bigkas ng English terms):');
  dictOk = py(['scripts/respell.py', '--download']);
  if (dictOk) say('  ✅ Handa ang dictionary (.cache/cmudict.dict)');
}

// ── 5. .env ─────────────────────────────────────────────────────────────────────
step(5, '.env (sarili mong API keys)');
let envOk = existsSync('.env');
if (envOk) say('  ✅ May .env na. Hindi ginalaw.');
else if (existsSync('.env.example')) {
  copyFileSync('.env.example', '.env');
  envOk = true;
  say('  ✅ Ginawa ang .env mula sa .env.example. Blangko ang keys = libreng Edge TTS. (Huwag i-share o i-commit.)');
} else say('  ⚠️  Walang .env.example kaya hindi nakagawa ng .env.');

// ── Buod ────────────────────────────────────────────────────────────────────────
const row = (ok, label, fix) => say(ok ? `  ✅ ${label}` : `  ❌ ${label}${fix ? `\n       → ${fix}` : ''}`);
say('\n━━━ Buod ━━━');
for (const k of ORDER) {
  if (k === 'node' && nodeUpdated) row(false, `${REQS.node.name} (bagong install; luma pa ang tumatakbo: ${process.versions.node})`, 'Isara at buksan ulit ang VS Code');
  else row(!!status[k], status[k] || REQS[k].name, manualFix(k));
}
row(npmOk, 'npm packages', 'npm install');
row(chromiumOk, 'Browser para sa auto-demo (Playwright Chromium)', 'npx playwright install chromium');
row(pipOk, 'Python packages (boses at images)', status.python ? 'pip install -r requirements.txt' : 'kailangan muna ang Python');
row(dictOk, 'English pronunciation dictionary', 'walang internet? Kusang ida-download ito sa susunod na npm run voice');
row(envOk, '.env (optional: API keys)');

const allOk = missing.length === 0 && !nodeUpdated && failed.length === 0;
if (allOk) {
  say('\n🎉 Kumpleto na! Subukan ang sample video:');
  say('   npm run make -- sample-business-ad --preview');
  say('   (lalabas sa out/sample-business-ad-preview.mp4)\n');
  process.exit(0);
}
if (needRestart) {
  say('\n🔁 May na-install pero hindi pa makita ng terminal na ito.');
  say('   Isara at buksan ulit ang VS Code, tapos patakbuhin ulit ang bootstrap:  node scripts/bootstrap.mjs');
  if (declined.length) say(`   Kulang pa rin (hindi ini-install): ${declined.map((k) => REQS[k].name).join(', ')}. Tingnan ang → sa itaas.`);
} else if (missing.length) {
  say('\n❌ Kulang pa ang mga program na may ❌. I-install, isara at buksan ulit ang VS Code, tapos patakbuhin ulit:');
  say('   node scripts/bootstrap.mjs');
}
if (failed.length) {
  say('\n⚠️  May pumalyang hakbang (tingnan ang error sa itaas). Kadalasang dahilan: walang internet, o kulang pa ang programs.');
  say('   Ayusin, tapos patakbuhin ulit. Puwede ring i-paste ang error sa AI agent mo (Claude Code, Codex, at iba pa).');
}
say('');
process.exit(1);
