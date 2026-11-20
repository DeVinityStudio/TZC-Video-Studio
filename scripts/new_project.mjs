#!/usr/bin/env node
// Bagong video project mula sa template:  npm run new-project -- <slug> [--from <sample>]
//   → projects/<slug>/ (brief.md, accounts.local.md, assets/, references/)
//   --from <sample>: kopyahin din ang script.json at assets/ ng isang sample (para sa paggawa nang walang AI, tingnan ang docs/MANUAL.md)
import {cpSync, existsSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const fi = argv.indexOf('--from');
const from = fi > -1 ? (argv[fi + 1] ?? '').trim() : '';
if (fi > -1) argv.splice(fi, 2);
const slug = (argv[0] ?? '').trim();
if (!slug) {
  console.log('Usage: npm run new-project -- <slug> [--from <sample>]      hal. npm run new-project -- elikas-defense');
  console.log('       hal. npm run new-project -- juan-milktea --from sample-business-ad');
  process.exit(1);
}
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.startsWith('_')) {
  console.error(`❌ "${slug}" ay hindi puwede. Maliliit na letra, numero, at gitling lang (kebab-case), hal. elikas-defense.`);
  process.exit(1);
}
const template = join(ROOT, 'projects', '_template');
const source = from ? join(ROOT, 'projects', from) : null;
if (fi > -1 && (!from || !existsSync(join(source, 'script.json')))) {
  console.error(`❌ Walang projects/${from || '<sample>'}/script.json. Mga puwede: sample-business-ad, sample-bakery-ad, sample-system-demo, sample-horizontal.`);
  process.exit(1);
}
const dest = join(ROOT, 'projects', slug);
if (existsSync(dest)) {
  console.error(`❌ May projects/${slug} na. Gumamit ng ibang pangalan, o buksan na lang ang projects/${slug}/brief.md.`);
  process.exit(1);
}
cpSync(template, dest, {recursive: true});
const brief = join(dest, 'brief.md');
writeFileSync(brief, readFileSync(brief, 'utf8').replace('<project-slug>', slug));
if (source) {
  cpSync(join(source, 'script.json'), join(dest, 'script.json'));
  if (existsSync(join(source, 'assets'))) cpSync(join(source, 'assets'), join(dest, 'assets'), {recursive: true});
  console.log(`
📋 Kinopya ang script.json at assets/ ng projects/${from}. I-edit ang projects/${slug}/script.json (tingnan ang docs/MANUAL.md), tapos:
   npm run validate -- ${slug}
   npm run make -- ${slug} --preview`);
}

console.log(`
✅ Ginawa ang projects/${slug}/
   ├─ brief.md            ← sagutan ito (tungkol sa video, system, features)
   ├─ accounts.local.md   ← test accounts kada role (LOCAL LANG, hindi napupunta sa GitHub)
   ├─ assets/             ← logo, screenshots, recordings
   └─ references/         ← mga video o picture na gustong gayahin ang style

Susunod:
  1. Sagutan ang projects/${slug}/brief.md
     O ipasagot sa ChatGPT o Claude chat na tumulong gumawa ng system ninyo:
     buksan ang docs/HANDOFF-PROMPT.md, kopyahin ang prompt, at i-paste kasama ang laman ng brief.md.
  2. Ilagay ang test accounts sa projects/${slug}/accounts.local.md
  3. Kung wala pa ang code sa sources/: npm run import -- "<path ng project>"
     (Laragon o XAMPP project? Puwedeng iwan kung nasaan ito. Isulat lang ang path at URL sa brief.)
  4. Sabihin sa AI agent mo (Claude Code, Codex, at iba pa; tingnan ang docs/AI-AGENTS.md):
     "Gawa ng video gamit ang projects/${slug}/brief.md"
     Walang AI? Tingnan ang docs/MANUAL.md.
`);
