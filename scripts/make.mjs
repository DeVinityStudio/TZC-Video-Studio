#!/usr/bin/env node
// One command: voice over + render.  npm run make -- <project> [--preview] [--provider edge]
import {spawnSync} from 'node:child_process';
const args = process.argv.slice(2);
const project = args[0];
if (!project) {
  console.error('Usage: npm run make -- <project> [--preview] [--provider edge|gtts|elevenlabs|silent]');
  process.exit(1);
}
const pi = args.indexOf('--provider');
const ttsArgs = ['scripts/tts.py', project, ...(pi > -1 ? ['--provider', args[pi + 1]] : [])];
let r = spawnSync('node', ['scripts/py.mjs', ...ttsArgs], {stdio: 'inherit'});
if (r.status !== 0) process.exit(r.status ?? 1);
r = spawnSync('node', ['scripts/render.mjs', project, ...(args.includes('--preview') ? ['--preview'] : [])], {stdio: 'inherit'});
process.exit(r.status ?? 1);
