#!/usr/bin/env node
// One command: voice over + render.
//   npm run make -- <project> [--draft | --final] [--preview] [--provider edge|azure|elevenlabs|mms|gtts|silent]
//   --draft  mabilis at libreng boses para sa pag-check (tts.draftProvider, default: edge-multilingual)
//   --final  pinakamagandang boses (tts.finalProvider, default: ElevenLabs kapag handa, kung hindi edge-multilingual)
import {spawnSync} from 'node:child_process';
const args = process.argv.slice(2);
const project = args[0];
if (!project || project.startsWith('-')) {
  console.error('Usage: npm run make -- <project> [--draft | --final] [--preview] [--provider edge|azure|elevenlabs|mms|gtts|silent]');
  process.exit(1);
}
if (args.includes('--draft') && args.includes('--final')) {
  console.error('Pumili ng isa: --draft o --final.');
  process.exit(1);
}
const pi = args.indexOf('--provider');
const ttsArgs = [
  'scripts/tts.py',
  project,
  ...(pi > -1 ? ['--provider', args[pi + 1]] : []),
  ...(args.includes('--draft') ? ['--draft'] : []),
  ...(args.includes('--final') ? ['--final'] : []),
  ...(args.includes('--force') ? ['--force'] : []),
];
let r = spawnSync(process.execPath, ['scripts/py.mjs', ...ttsArgs], {stdio: 'inherit'});
if (r.status !== 0) process.exit(r.status ?? 1);
r = spawnSync(process.execPath, ['scripts/render.mjs', project, ...(args.includes('--preview') ? ['--preview'] : [])], {stdio: 'inherit'});
process.exit(r.status ?? 1);
