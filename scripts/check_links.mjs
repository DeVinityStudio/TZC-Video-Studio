#!/usr/bin/env node
// npm run check-links → hanapin ang sirang links sa lahat ng markdown files ng repo.
//
// Tinitingnan:
//   1. [text](path) at ![alt](path): umiiral ba ang file? Kung may #anchor, may ganoong heading ba?
//   2. <a href="..."> at <img src="...">: pareho.
//   3. File paths sa `backticks` (hal. `docs/MANUAL.md`, `scripts/tts.py`): umiiral ba? Para sa skills at
//      AGENTS.md na tumutukoy sa files nang walang link. Nilalaktawan ang may placeholder (<slug>, *, ...).
// Hindi tinitingnan ang http(s) links (kailangan ng internet). Exit 1 kapag may sira.
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, statSync} from 'node:fs';
import {dirname, join, normalize, relative} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const rel = (p) => relative(ROOT, p).replace(/\\/g, '/');

// Tracked + bagong (hindi ignored) markdown files. Hindi kasama ang sources/, out/, node_modules/ (ignored).
const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '--', '*.md'], {cwd: ROOT, encoding: 'utf8'})
  .split('\n')
  .filter(Boolean)
  .filter((f) => existsSync(join(ROOT, f)));

// GitHub-style heading anchors
const slugCache = new Map();
function anchorsOf(file) {
  if (slugCache.has(file)) return slugCache.get(file);
  const seen = new Map();
  const out = new Set();
  let inFence = false;
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    if (inFence) continue;
    const m = line.match(/^#{1,6}\s+(.+?)\s*#*\s*$/);
    if (!m) continue;
    let base = m[1]
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1') // links → text
      .replace(/<[^>]+>/g, '')
      .replace(/[*`]/g, '')
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\p{M} _-]/gu, '')
      .replace(/ /g, '-');
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    out.add(n ? `${base}-${n}` : base);
  }
  for (const m of readFileSync(file, 'utf8').matchAll(/<a\s+(?:name|id)="([^"]+)"/g)) out.add(m[1]);
  slugCache.set(file, out);
  return out;
}

const SKIP_URL = /^(https?:|mailto:|tel:|data:|\/\/)/i;
const PLACEHOLDER = /[<>*{}$|]|\.\.\.|…/;
const FILE_EXT = /\.(md|mjs|js|ts|tsx|py|json|jsonc|png|jpe?g|svg|webp|txt|ya?ml|toml|css|html)$/i;

const problems = [];
let checked = 0;

function checkTarget(file, lineNo, target, kind) {
  target = target.trim().replace(/^<|>$/g, '');
  if (!target || SKIP_URL.test(target)) return;
  const [pathPart, anchor] = target.split('#');
  let resolved;
  if (!pathPart) resolved = join(ROOT, file); // #anchor sa parehong file
  else {
    let p;
    try { p = decodeURIComponent(pathPart.split('?')[0]); } catch { p = pathPart; }
    resolved = normalize(p.startsWith('/') ? join(ROOT, p) : join(ROOT, dirname(file), p));
  }
  checked++;
  if (!existsSync(resolved)) {
    problems.push(`${file}:${lineNo}  ${kind} → "${target}": walang file na ${rel(resolved)}`);
    return;
  }
  if (anchor && statSync(resolved).isFile() && /\.md$/i.test(resolved)) {
    if (!anchorsOf(resolved).has(anchor.toLowerCase())) {
      problems.push(`${file}:${lineNo}  ${kind} → "${target}": walang heading na #${anchor} sa ${rel(resolved)}`);
    }
  }
}

function checkBacktickPath(file, lineNo, token) {
  if (PLACEHOLDER.test(token) || /\s/.test(token) || SKIP_URL.test(token)) return;
  if (!FILE_EXT.test(token)) return;
  // Mga path lang na mukhang repo path: may "/" (hindi assets/ ng isang project) o UPPERCASE root doc (hal. SETUP.md)
  const looksRepoPath = token.includes('/') && !/^(assets|references|public\/projects)\//.test(token) && !/^[a-z]:/i.test(token);
  const looksRootDoc = /^[A-Z][A-Z0-9_-]*\.md$/.test(token) && token !== 'SKILL.md';
  if (!looksRepoPath && !looksRootDoc) return;
  // Halimbawang project o character (hal. `projects/juan-milktea/script.json`): laktawan kung wala ang folder
  const ex = token.match(/^(projects|characters)\/([^/]+)\//);
  if (ex && !existsSync(join(ROOT, ex[1], ex[2]))) return;
  checked++;
  const candidates = [join(ROOT, token), join(ROOT, dirname(file), token)];
  if (!candidates.some((c) => existsSync(c))) problems.push(`${file}:${lineNo}  \`${token}\`: walang ganitong file`);
}

for (const file of files) {
  const lines = readFileSync(join(ROOT, file), 'utf8').split(/\r?\n/);
  let inFence = false;
  lines.forEach((line, i) => {
    const n = i + 1;
    if (/^\s*(```|~~~)/.test(line)) { inFence = !inFence; return; }
    if (inFence) return;
    for (const m of line.matchAll(/!?\[(?:[^\[\]]|\[[^\]]*\])*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) checkTarget(file, n, m[1], 'link');
    for (const m of line.matchAll(/<(?:a|img)\s[^>]*?(?:href|src)="([^"]+)"/g)) checkTarget(file, n, m[1], 'html');
    for (const m of line.matchAll(/`([^`\n]+)`/g)) checkBacktickPath(file, n, m[1]);
  });
}

if (problems.length) {
  console.log(`\n❌ ${problems.length} sirang link sa ${files.length} markdown files:\n`);
  for (const p of problems) console.log(`   ${p}`);
  console.log('');
  process.exit(1);
}
console.log(`✅ Walang sirang link (${checked} links at paths sa ${files.length} markdown files).`);
