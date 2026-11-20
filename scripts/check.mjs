#!/usr/bin/env node
// npm run check → tinitingnan kung kumpleto ang requirements sa computer na ito.
import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
const ok = (m) => console.log(`  ✅ ${m}`);
const bad = (m, fix) => console.log(`  ❌ ${m}\n     → ${fix}`);
// Python checks: run Node directly (no shell) so args like "import sys;print(...)" are not split on Windows.
const run = (cmd, args) =>
  cmd === 'node'
    ? spawnSync(process.execPath, args, {encoding: 'utf8'})
    : spawnSync(cmd, args, {encoding: 'utf8', shell: process.platform === 'win32'});
console.log('\n🔍 TZC Video Studio: requirements check\n');
const major = Number(process.versions.node.split('.')[0]);
major >= 18 ? ok(`Node.js ${process.versions.node}`) : bad(`Node.js ${process.versions.node} (luma)`, 'I-install ang Node.js LTS: https://nodejs.org');
const py = run('node', ['scripts/py.mjs', '-c', 'import sys;print(sys.version.split()[0])']);
py.status === 0 ? ok(`Python ${py.stdout.trim()}`) : bad('Python 3', process.platform === 'win32' ? 'Sa terminal: winget install -e --id Python.Python.3.13 → i-off ang python.exe at python3.exe sa App execution aliases → i-restart ang VS Code (SETUP.md)' : 'https://www.python.org/downloads/');
const ff = run('ffmpeg', ['-version']);
ff.status === 0 ? ok('ffmpeg') : bad('ffmpeg', process.platform === 'win32' ? 'Sa terminal: winget install Gyan.FFmpeg  (tapos isara at buksan ulit ang VS Code)' : 'brew install ffmpeg / sudo apt install ffmpeg');
existsSync('node_modules/remotion') ? ok('npm packages') : bad('npm packages', 'npm install');
for (const [mod, pkg] of [['edge_tts', 'edge-tts'], ['gtts', 'gTTS'], ['PIL', 'Pillow']]) {
  const r = run('node', ['scripts/py.mjs', '-c', `import ${mod}`]);
  r.status === 0 ? ok(`python: ${pkg}`) : bad(`python: ${pkg}`, 'pip install -r requirements.txt');
}
try {
  const pw = await import('playwright');
  existsSync(pw.chromium.executablePath()) ? ok('Playwright Chromium (auto-demo)') : bad('Playwright Chromium (auto-demo)', 'npx playwright install chromium');
} catch {
  bad('Playwright (auto-demo)', 'npm install && npx playwright install chromium');
}
existsSync('.cache/cmudict.dict')
  ? ok('English pronunciation dictionary (respelling)')
  : console.log('  ➖ English pronunciation dictionary wala pa (kusang ida-download sa npm run voice, o: node scripts/bootstrap.mjs)');
const sk = run('node', ['scripts/sync_skills.mjs', '--check']);
sk.status === 0 ? ok('Skills para sa ibang AI agents (.agents/skills naka-sync)') : bad('Skills para sa ibang AI agents (.agents/skills hindi naka-sync)', 'npm run sync-skills');
existsSync('.env') ? ok('.env (API keys) — optional') : console.log('  ➖ .env wala pa (optional: para sa ElevenLabs / AI character art)');
console.log('');
