#!/usr/bin/env node
// node scripts/bootstrap.mjs → one-time setup pagka-clone ng repo.
// Node built-ins lang ang gamit, kaya gumagana kahit hindi pa nagagawa ang npm install.
// Puwedeng patakbuhin ulit anumang oras (hal. pagkatapos ng git pull); nilalaktawan ang tapos na.
import {spawnSync} from 'node:child_process';
import {copyFileSync, existsSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(ROOT);
const isWin = process.platform === 'win32';

const say = (m = '') => console.log(m);
const step = (n, m) => say(`\n━━━ ${n}. ${m} ━━━`);
// stdio: 'inherit' para makita ang progress ng install.
const runLive = (cmd, args, opts = {}) => spawnSync(cmd, args, {stdio: 'inherit', ...opts}).status === 0;
const runQuiet = (cmd, args, opts = {}) => spawnSync(cmd, args, {encoding: 'utf8', ...opts});
// npm at npx ay .cmd files sa Windows, kaya kailangan ng shell (simple args lang ang ipinapasa).
const npm = (args) => runLive(isWin ? 'npm.cmd' : 'npm', args, {shell: isWin});
const npx = (args) => runLive(isWin ? 'npx.cmd' : 'npx', args, {shell: isWin});
// Python sa pamamagitan ng scripts/py.mjs (python → py → python3). Walang shell para hindi mahati ang args.
const py = (args, live = true) =>
  live ? runLive(process.execPath, ['scripts/py.mjs', ...args]) : runQuiet(process.execPath, ['scripts/py.mjs', ...args]);

const INSTALL = {
  git: {name: 'Git', fix: isWin ? 'https://git-scm.com/download/win  (o sa terminal: winget install Git.Git)' : 'https://git-scm.com/downloads'},
  node: {name: 'Node.js LTS (v18 pataas)', fix: 'https://nodejs.org  (piliin ang LTS)'},
  python: {
    name: 'Python 3',
    // Ang download button ng python.org ay "Python Install Manager" na (walang "Add to PATH"), kaya winget ang gamit.
    fix: isWin
      ? 'Sa terminal: winget install -e --id Python.Python.3.13\n         tapos i-off ang python.exe at python3.exe sa App execution aliases (SETUP.md → Python: 3 hakbang)'
      : 'https://www.python.org/downloads/',
  },
  ffmpeg: {name: 'ffmpeg', fix: isWin ? 'Sa terminal: winget install Gyan.FFmpeg' : 'brew install ffmpeg  /  sudo apt install ffmpeg'},
};

say('\n🎬 TZC Video Studio: first-time setup (bootstrap)');
say(`   Folder: ${ROOT}`);
if (/onedrive/i.test(ROOT)) {
  say('\n⚠️  Nasa OneDrive folder ang studio. Puwedeng bumagal o masira ang npm install at renders dahil sa syncing.');
  say('   Mas mabuting i-clone ulit sa folder na hindi naka-sync, hal. C:\\Users\\<pangalan>\\TZC-Video-Studio');
}

// ── 1. Prerequisites ────────────────────────────────────────────────────────────
step(1, 'Tinitingnan ang mga kailangang programs');
const missing = new Set();
let pythonStoreAlias = false;

const nodeMajor = Number(process.versions.node.split('.')[0]);
if (nodeMajor >= 18) say(`  ✅ Node.js ${process.versions.node}`);
else {
  say(`  ❌ Node.js ${process.versions.node} (luma na)`);
  missing.add('node');
}

const git = runQuiet('git', ['--version']);
if (git.status === 0) say(`  ✅ ${git.stdout.trim()}`);
else {
  say('  ❌ Git');
  missing.add('git');
}

const pyVer = py(['-c', 'import sys; print(sys.version.split()[0])'], false);
if (pyVer.status === 0) say(`  ✅ Python ${pyVer.stdout.trim()}`);
else {
  say('  ❌ Python 3');
  missing.add('python');
  if (isWin) {
    // Ang "python" ng Microsoft Store (App execution alias) ay nagpi-print lang ng "Python was not found".
    const alias = runQuiet('python', ['--version']);
    pythonStoreAlias = /was not found|Microsoft Store/i.test(`${alias.stdout ?? ''}${alias.stderr ?? ''}`) || alias.status === 9009;
  }
}

const ff = runQuiet('ffmpeg', ['-version']);
if (ff.status === 0) say('  ✅ ffmpeg');
else {
  say('  ❌ ffmpeg');
  missing.add('ffmpeg');
}

// ── 2. npm packages ─────────────────────────────────────────────────────────────
step(2, 'npm install (video engine packages, ilang minuto ito)');
const failed = [];
const npmOk = nodeMajor >= 18 && npm(['install']);
if (!npmOk) failed.push('npm install');

// ── 3. Playwright Chromium ──────────────────────────────────────────────────────
step(3, 'npx playwright install chromium (browser para sa auto-demo)');
if (npmOk) {
  if (!npx(['playwright', 'install', 'chromium'])) failed.push('npx playwright install chromium');
} else say('  ⏭️  Nilaktawan dahil pumalya ang npm install.');

// ── 4. Python packages ──────────────────────────────────────────────────────────
step(4, 'pip install -r requirements.txt (voice over at image tools)');
if (!missing.has('python')) {
  let pipOk = py(['-m', 'pip', 'install', '--disable-pip-version-check', '-r', 'requirements.txt']);
  if (!pipOk) {
    say('\n  pip ay pumalya. Susubukang i-install ang pip (ensurepip) at uulitin...');
    py(['-m', 'ensurepip', '--upgrade']);
    pipOk = py(['-m', 'pip', 'install', '--disable-pip-version-check', '-r', 'requirements.txt']);
  }
  if (!pipOk) failed.push('pip install -r requirements.txt');
} else say('  ⏭️  Nilaktawan dahil wala pang Python.');

// ── 5. .env ─────────────────────────────────────────────────────────────────────
step(5, '.env (sarili mong API keys)');
if (existsSync('.env')) say('  ✅ May .env na. Hindi ginalaw.');
else if (existsSync('.env.example')) {
  copyFileSync('.env.example', '.env');
  say('  ✅ Ginawa ang .env mula sa .env.example. Blangko ang keys = libreng Edge TTS. (Huwag i-share o i-commit.)');
} else say('  ⚠️  Walang .env.example kaya hindi nakagawa ng .env.');

// ── 6. npm run check ────────────────────────────────────────────────────────────
step(6, 'npm run check');
if (npmOk) npm(['run', 'check']);
else runLive(process.execPath, ['scripts/check.mjs']);

// ── Summary ─────────────────────────────────────────────────────────────────────
say('━━━ Resulta ━━━');
if (missing.size === 0 && failed.length === 0) {
  say('\n🎉 Kumpleto na! Subukan ang sample video:');
  say('   npm run make -- sample-business-ad --preview');
  say('   (lalabas sa out/sample-business-ad-preview.mp4)\n');
  process.exit(0);
}
if (missing.size) {
  say('\n❌ Kulang pa ang mga ito. I-install, tapos ISARA AT BUKSAN ULIT ang VS Code, at patakbuhin ulit:  node scripts/bootstrap.mjs\n');
  for (const k of missing) say(`   • ${INSTALL[k].name}\n       → ${INSTALL[k].fix}`);
  if (pythonStoreAlias) {
    say('\n   💡 Lumabas ang "Python was not found" ng Microsoft Store. Pagkatapos ng winget install:');
    say('      Windows Settings → Apps → Advanced app settings → App execution aliases');
    say('      → i-OFF ang "python.exe" at "python3.exe" (App Installer).');
  }
}
if (failed.length) {
  say('\n⚠️  Pumalya ang mga hakbang na ito (tingnan ang error sa itaas):');
  for (const f of failed) say(`   • ${f}`);
  say('   Kadalasang dahilan: walang internet, o kulang pa ang programs sa itaas. Ayusin, tapos patakbuhin ulit.');
  say('   Puwede ring i-paste ang error sa AI agent mo (Claude Code, Codex, at iba pa) at ipaayos.');
}
say('');
process.exit(1);
