#!/usr/bin/env node
// I-import ang capstone o system mo sa sources/ nang hindi kinokopya ang mabibigat na files.
//   npm run import -- "<path ng project>" [--name <pangalan>] [--include-vendor] [--zip] [--force]
//
//   --name            ibang pangalan ng folder sa sources/ (default: pangalan ng orihinal na folder)
//   --include-vendor  isama ang vendor/ (PHP Composer); default ay iniiwan ito
//   --zip             gumawa rin ng sources/<pangalan>.zip na malinis (walang .env), pang-share sa ka-grupo
//   --force           i-overwrite ang kaparehong folder sa sources/ nang hindi nagtatanong
//
// Node built-ins lang ang gamit (gumagana kahit sa bagong clone), at ayos lang ang paths na may spaces.
import {spawnSync} from 'node:child_process';
import {closeSync, copyFileSync, existsSync, lstatSync, mkdirSync, openSync, readFileSync, readdirSync, rmSync, statSync, writeSync} from 'node:fs';
import {basename, dirname, isAbsolute, join, relative, resolve, sep} from 'node:path';
import {createInterface} from 'node:readline';
import {fileURLToPath} from 'node:url';
import {deflateRawSync} from 'node:zlib';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCES = join(ROOT, 'sources');

// ── args ────────────────────────────────────────────────────────────────────────
const argv = process.argv.slice(2);
const flag = (f) => argv.includes(f);
const value = (f) => {
  const i = argv.indexOf(f);
  return i > -1 ? argv[i + 1] : undefined;
};
const positional = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--name');
if (!positional.length) {
  console.log('Usage: npm run import -- "<path ng project>" [--name <pangalan>] [--include-vendor] [--zip] [--force]');
  console.log('Tip: sa File Explorer, right-click ang folder → "Copy as path", tapos i-paste sa loob ng " ".');
  process.exit(1);
}
// "Copy as path" may include quotes; a trailing backslash before a quote can leave a stray " on Windows.
const cleanPath = (p) => p.trim().replace(/^["']+|["']+$/g, '').replace(/[\\/]+$/, '');
const src = resolve(cleanPath(positional[0]));
const includeVendor = flag('--include-vendor');
const makeZip = flag('--zip');
const force = flag('--force');

const fail = (m) => {
  console.error(`\n❌ ${m}`);
  process.exit(1);
};
if (!existsSync(src) || !statSync(src).isDirectory()) fail(`Walang folder na: ${src}\n   Tip: right-click ang folder sa File Explorer → "Copy as path".`);
const name = (value('--name') ?? basename(src)).trim();
if (!name || /[\\/:*?"<>|]/.test(name) || name === '.' || name === '..') fail(`Hindi puwedeng pangalan ng folder: "${name}"`);
const dest = join(SOURCES, name);
// true when child is parent itself or somewhere inside it (works across drive letters on Windows)
const inside = (child, parent) => {
  const r = relative(parent, child);
  return r === '' || (!r.startsWith('..') && !isAbsolute(r));
};
if (inside(ROOT, src)) fail('Ang folder na ito ay ang studio mismo (o naglalaman nito). Pumili ng folder ng project mo.');
if (inside(src, dest) || inside(dest, src)) fail(`Nasa sources/ na ang project na ito (${relative(ROOT, src)}). Hindi na kailangang i-import.`);

// ── what to leave out ───────────────────────────────────────────────────────────
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.nuxt', 'out', 'coverage', '__pycache__', 'venv', '.venv', '.gradle', 'pods']);
if (!includeVendor) SKIP_DIRS.add('vendor');
const VIDEO = /\.(mp4|mov|avi|mkv|webm|wmv|flv|m4v|mpg|mpeg|3gp)$/i;
const BIG_VIDEO = 50 * 1024 * 1024;
const isEnv = (f) => /^\.env(\..+)?$/i.test(f) && !/\.(example|sample|template|dist)$/i.test(f);

const human = (b) => {
  const u = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  while (b >= 1024 && i < u.length - 1) (b /= 1024), i++;
  return `${b.toFixed(i ? 1 : 0)} ${u[i]}`;
};

// Total size + file count of a folder we are NOT copying (only for the report).
const measure = (dir) => {
  let size = 0;
  let files = 0;
  const stack = [dir];
  while (stack.length) {
    const d = stack.pop();
    let items = [];
    try {
      items = readdirSync(d, {withFileTypes: true});
    } catch {
      continue;
    }
    for (const it of items) {
      const p = join(d, it.name);
      if (it.isSymbolicLink()) continue;
      if (it.isDirectory()) stack.push(p);
      else
        try {
          size += statSync(p).size;
          files++;
        } catch {}
    }
  }
  return {size, files};
};

console.log(`\n📦 Import: ${src}\n   → sources/${name}\n\n   Sinusuri ang mga file...`);
const plan = []; // {abs, rel, size}
const skipped = {}; // reason → {files, size, examples}
const envFiles = [];
let totalSize = 0;
let totalFiles = 0;
const skip = (reason, size, files, example) => {
  const s = (skipped[reason] ??= {files: 0, size: 0, examples: []});
  s.files += files;
  s.size += size;
  if (s.examples.length < 3) s.examples.push(example);
  totalSize += size;
  totalFiles += files;
};

const stack = [src];
while (stack.length) {
  const d = stack.pop();
  let items = [];
  try {
    items = readdirSync(d, {withFileTypes: true});
  } catch (e) {
    skip('hindi mabasa', 0, 0, relative(src, d) || '.');
    continue;
  }
  for (const it of items) {
    const abs = join(d, it.name);
    const rel = relative(src, abs);
    if (it.isSymbolicLink()) {
      skip('shortcut/symlink', 0, 1, rel);
    } else if (it.isDirectory()) {
      if (SKIP_DIRS.has(it.name.toLowerCase())) {
        const m = measure(abs);
        skip(`${it.name}/`, m.size, m.files, rel);
      } else stack.push(abs);
    } else if (it.isFile()) {
      let size = 0;
      try {
        size = lstatSync(abs).size;
      } catch {
        skip('hindi mabasa', 0, 1, rel);
        continue;
      }
      if (/\.log$/i.test(it.name)) skip('*.log', size, 1, rel);
      else if (VIDEO.test(it.name) && size > BIG_VIDEO) skip('video na >50MB', size, 1, rel);
      else {
        plan.push({abs, rel, size});
        totalSize += size;
        totalFiles++;
        if (isEnv(it.name)) envFiles.push(rel);
      }
    }
  }
}
const copySize = plan.reduce((a, f) => a + f.size, 0);
const skippedFiles = Object.values(skipped).reduce((a, s) => a + s.files, 0);

console.log(`\n   Orihinal:   ${human(totalSize).padStart(9)}  (${totalFiles} files)`);
console.log(`   Kokopyahin: ${human(copySize).padStart(9)}  (${plan.length} files)`);
if (skippedFiles) {
  console.log(`   Iniwan:     ${human(totalSize - copySize).padStart(9)}  (${skippedFiles} files)`);
  for (const [reason, s] of Object.entries(skipped).sort((a, b) => b[1].size - a[1].size)) {
    console.log(`     • ${reason.padEnd(18)} ${human(s.size).padStart(9)}  ${String(s.files).padStart(6)} files   hal. ${s.examples[0]}`);
  }
}
if (!plan.length) fail('Walang makokopyang file.');

// ── overwrite check ─────────────────────────────────────────────────────────────
const ask = (q) =>
  new Promise((res) => {
    const rl = createInterface({input: process.stdin, output: process.stdout});
    rl.question(q, (a) => {
      rl.close();
      res(a.trim().toLowerCase());
    });
  });

if (existsSync(dest)) {
  if (!force) {
    if (!process.stdin.isTTY) fail(`May sources/${name} na. Patakbuhin ulit sa terminal para makapagtanong, o idagdag ang --force kung sigurado ka (o --name <ibang pangalan>).`);
    const a = await ask(`\n⚠️  May sources/${name} na. Buburahin ito at papalitan (pati ang mga in-install o binago mo roon). I-overwrite? (y/N) `);
    if (a !== 'y' && a !== 'yes' && a !== 'oo') {
      console.log('   Hindi ginalaw. Puwedeng gumamit ng --name <ibang pangalan>.');
      process.exit(0);
    }
  }
  rmSync(dest, {recursive: true, force: true});
}

// ── copy ────────────────────────────────────────────────────────────────────────
console.log(`\n   Kinokopya...`);
let copied = 0;
for (const f of plan) {
  const to = join(dest, f.rel);
  mkdirSync(dirname(to), {recursive: true});
  try {
    copyFileSync(f.abs, to);
    copied++;
  } catch (e) {
    console.log(`   ⚠️  Hindi nakopya: ${f.rel} (${e.code ?? e.message})`);
  }
}
console.log(`   ✅ ${copied} files → sources/${name} (${human(copySize)})`);

if (envFiles.length) {
  console.log(`\n   🔒 May .env: ${envFiles.join(', ')}`);
  console.log('      Kinopya ito dahil kailangan para tumakbo ang project. Local lang ito at hindi mapupunta sa GitHub');
  console.log('      (naka-ignore ang sources/). Huwag itong i-share.');
}

// ── optional clean zip (pure Node: zlib + a minimal zip writer) ─────────────────
const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const dos = (d) => {
  const y = Math.max(1980, d.getFullYear());
  return {time: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date: ((y - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()};
};
const writeZip = (out, files, top) => {
  if (files.length > 65535) throw new Error('sobrang daming files para sa zip (max 65,535)');
  const fd = openSync(out, 'w');
  const central = [];
  let offset = 0;
  try {
    for (const f of files) {
      const data = readFileSync(f.abs);
      const crc = crc32(data);
      const deflated = deflateRawSync(data, {level: 6});
      const store = deflated.length >= data.length;
      const body = store ? data : deflated;
      const nameBuf = Buffer.from(`${top}/${f.rel.split(sep).join('/')}`, 'utf8');
      const {time, date} = dos(statSync(f.abs).mtime);
      const h = Buffer.alloc(30);
      h.writeUInt32LE(0x04034b50, 0);
      h.writeUInt16LE(20, 4);
      h.writeUInt16LE(0x0800, 6); // UTF-8 names
      h.writeUInt16LE(store ? 0 : 8, 8);
      h.writeUInt16LE(time, 10);
      h.writeUInt16LE(date, 12);
      h.writeUInt32LE(crc, 14);
      h.writeUInt32LE(body.length, 18);
      h.writeUInt32LE(data.length, 22);
      h.writeUInt16LE(nameBuf.length, 26);
      writeSync(fd, h);
      writeSync(fd, nameBuf);
      writeSync(fd, body);
      central.push({nameBuf, crc, csize: body.length, usize: data.length, method: store ? 0 : 8, time, date, offset});
      offset += 30 + nameBuf.length + body.length;
      if (offset > 0xffffffff) throw new Error('lampas 4 GB ang zip');
    }
    const cdStart = offset;
    for (const c of central) {
      const h = Buffer.alloc(46);
      h.writeUInt32LE(0x02014b50, 0);
      h.writeUInt16LE(20, 4);
      h.writeUInt16LE(20, 6);
      h.writeUInt16LE(0x0800, 8);
      h.writeUInt16LE(c.method, 10);
      h.writeUInt16LE(c.time, 12);
      h.writeUInt16LE(c.date, 14);
      h.writeUInt32LE(c.crc, 16);
      h.writeUInt32LE(c.csize, 20);
      h.writeUInt32LE(c.usize, 24);
      h.writeUInt16LE(c.nameBuf.length, 28);
      h.writeUInt32LE(c.offset, 42);
      writeSync(fd, h);
      writeSync(fd, c.nameBuf);
      offset += 46 + c.nameBuf.length;
    }
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0);
    end.writeUInt16LE(central.length, 8);
    end.writeUInt16LE(central.length, 10);
    end.writeUInt32LE(offset - cdStart, 12);
    end.writeUInt32LE(cdStart, 16);
    writeSync(fd, end);
  } finally {
    closeSync(fd);
  }
};

if (makeZip) {
  const zipPath = join(SOURCES, `${name}.zip`);
  const zipFiles = plan.filter((f) => !isEnv(basename(f.rel)));
  try {
    writeZip(zipPath, zipFiles, name);
    console.log(`\n   🗜️  Zip: sources/${name}.zip (${human(statSync(zipPath).size)}, ${zipFiles.length} files)`);
    if (envFiles.length) console.log('      Hindi isinama ang .env sa zip (may passwords o keys). Ipasa ito nang hiwalay kung kailangan ng ka-grupo.');
  } catch (e) {
    rmSync(zipPath, {force: true});
    console.log(`\n   ⚠️  Hindi nagawa ang zip: ${e.message}`);
  }
}

// ── how to run it (detector) ────────────────────────────────────────────────────
console.log('\n🔍 Paano ito patakbuhin (npm run detect):');
const det = spawnSync(process.execPath, [join(ROOT, 'scripts', 'py.mjs'), join(ROOT, 'scripts', 'detect_stack.py'), dest], {encoding: 'utf8', cwd: ROOT});
let info = null;
try {
  info = JSON.parse(det.stdout);
} catch {}
if (!info) {
  console.log(`   (Hindi napatakbo ang detector${det.stderr ? `: ${det.stderr.trim().split('\n').pop()}` : ''}. Subukan: npm run detect -- "${name}")`);
} else {
  const list = (label, arr) => arr?.length && console.log(`   ${label}\n${arr.map((x) => `     • ${x}`).join('\n')}`);
  console.log(`   Stack:   ${info.stacks?.join(', ') || 'hindi matukoy'}${info.port ? `   (port ${info.port})` : ''}`);
  if (info.url) console.log(`   URL:     ${info.url}${info.server ? `   (${info.server})` : ''}`);
  list('Commands:', info.run);
  list('Kailangan:', info.needs);
  list('Notes:', info.notes);
}
const skippedDeps = ['node_modules/', 'vendor/', 'venv/', '.venv/'].filter((k) => skipped[k]);
if (skippedDeps.length) console.log(`\n   ℹ️  Hindi kinopya ang ${skippedDeps.join(', ')}. I-install ulit sa loob ng sources/${name} (gagawin ito ng AI agent pagkatapos magtanong).`);
console.log(`\n👉 Sabihin sa AI agent mo: "Gawa tayo ng system demo video ng project namin (nasa sources/${name})."\n`);
