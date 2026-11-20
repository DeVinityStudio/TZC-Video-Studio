#!/usr/bin/env node
// npm run sync-skills            → kopyahin ang .claude/skills/ papunta sa folders ng ibang AI agents
// npm run sync-skills -- --check → i-report lang kung may hindi naka-sync (exit 1 kapag mayroon)
//
// Iisang source of truth: .claude/skills/. Ang mga target folder ay GENERATED: huwag i-edit nang direkta.
// Kinokopya (hindi symlink) para gumana sa Windows nang walang admin o Developer Mode.
//
// Bakit .agents/skills lang ang target (na-verify 2026-11-20, tingnan ang docs/AI-AGENTS.md):
//   Binabasa ito ng Codex CLI, Antigravity CLI, Gemini CLI, OpenCode, Kilo Code, Qwen Code, Goose,
//   Freebuff/Codebuff, Codewhale (dating DeepSeek TUI), at Crush. Ang Cline ay direktang nagbabasa ng .claude/skills.
import {existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {dirname, join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = '.claude/skills';
const TARGETS = ['.agents/skills'];
const check = process.argv.includes('--check');

const NOTE = (src) =>
  `<!-- GENERATED mula sa ${src} ng "npm run sync-skills". Huwag i-edit dito: i-edit ang ${src}, tapos patakbuhin ang npm run sync-skills. -->`;

// Text files: LF line endings + generated note (after the YAML frontmatter, so SKILL.md stays valid).
const TEXT = /\.(md|txt|json|jsonc|ya?ml|mjs|js|ts|py|sh|svg|html|css)$/i;
function expected(srcRel, buf) {
  if (!TEXT.test(srcRel)) return buf;
  let s = buf.toString('utf8').replace(/\r\n/g, '\n');
  if (!/\.md$/i.test(srcRel)) return Buffer.from(s, 'utf8');
  const note = NOTE(`${SOURCE}/${srcRel}`.replace(/\\/g, '/'));
  const fm = s.match(/^---\n[\s\S]*?\n---\n/);
  s = fm ? `${fm[0]}${note}\n${s.slice(fm[0].length)}` : `${note}\n\n${s}`;
  return Buffer.from(s, 'utf8');
}
const same = (a, b, rel) =>
  TEXT.test(rel) ? a.toString('utf8').replace(/\r\n/g, '\n') === b.toString('utf8').replace(/\r\n/g, '\n') : a.equals(b);

function walk(dir, base = dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, base, out);
    else out.push(relative(base, p).replace(/\\/g, '/'));
  }
  return out;
}

const srcDir = join(ROOT, SOURCE);
if (!existsSync(srcDir)) {
  console.error(`❌ Walang ${SOURCE}/ (ito ang source of truth ng skills).`);
  process.exit(1);
}
const srcFiles = walk(srcDir);
const srcSkills = new Set(srcFiles.map((f) => f.split('/')[0]));

// Agent Skills standard: name = folder name, lowercase/digits/hyphens, may description.
const problems = [];
for (const skill of srcSkills) {
  const f = join(srcDir, skill, 'SKILL.md');
  if (!existsSync(f)) { problems.push(`${SOURCE}/${skill}/: walang SKILL.md`); continue; }
  const fm = readFileSync(f, 'utf8').replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n/);
  const name = fm?.[1].match(/^name:\s*(.+)$/m)?.[1].trim();
  const desc = fm?.[1].match(/^description:\s*(.+)$/m)?.[1].trim();
  if (name !== skill) problems.push(`${SOURCE}/${skill}/SKILL.md: dapat "name: ${skill}" (kapareho ng folder), nakita: ${name ?? 'wala'}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(skill) || skill.length > 64) problems.push(`${SOURCE}/${skill}: lowercase, numbers, at gitling lang ang pangalan (max 64)`);
  if (!desc) problems.push(`${SOURCE}/${skill}/SKILL.md: walang description`);
  else if (desc.length > 1024) problems.push(`${SOURCE}/${skill}/SKILL.md: lampas 1024 characters ang description`);
}
if (problems.length) {
  console.error('❌ May problema sa skills (Agent Skills standard):\n' + problems.map((p) => `   - ${p}`).join('\n'));
  process.exit(1);
}

let drift = 0;
for (const target of TARGETS) {
  const tDir = join(ROOT, target);
  const tFiles = new Set(walk(tDir));
  const changed = [];
  for (const rel of srcFiles) {
    const want = expected(rel, readFileSync(join(srcDir, rel)));
    const tPath = join(tDir, rel);
    const has = tFiles.has(rel) ? readFileSync(tPath) : null;
    tFiles.delete(rel);
    if (has && same(has, want, rel)) continue;
    changed.push(`${has ? 'luma' : 'wala'}: ${target}/${rel}`);
    if (!check) {
      mkdirSync(dirname(tPath), {recursive: true});
      writeFileSync(tPath, want);
    }
  }
  // Files sa target na wala na sa source (hal. binura o pinalitan ng pangalan ang skill)
  for (const rel of tFiles) {
    changed.push(`sobra: ${target}/${rel}`);
    if (!check) rmSync(join(tDir, rel));
  }
  if (!check) {
    // tanggalin ang mga folder na naging walang laman
    for (const d of readdirSync(tDir)) {
      const p = join(tDir, d);
      if (statSync(p).isDirectory() && walk(p).length === 0) rmSync(p, {recursive: true});
    }
  }
  drift += changed.length;
  if (changed.length) {
    console.log(`${check ? '❌ Hindi naka-sync' : '🔄 In-update'}: ${target}/ (${changed.length} file)`);
    for (const c of changed) console.log(`   - ${c}`);
  } else {
    console.log(`✅ ${target}/ naka-sync sa ${SOURCE}/ (${srcSkills.size} skills)`);
  }
}

if (check && drift) {
  console.log('\n👉 Patakbuhin ang: npm run sync-skills   (tapos i-commit ang .agents/skills/)');
  process.exit(1);
}
if (!check && drift) console.log('\n✅ Tapos. I-commit ang .claude/skills/ at .agents/skills/ nang sabay.');
