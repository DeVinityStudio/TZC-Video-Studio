#!/usr/bin/env node
// Still frames para i-check ang layout:  npm run still -- <slug> <frame> [frame...]   (o "auto" = 5 frames sa buong video)
//   → out/stills/<slug>-<frame>.png
import {existsSync, mkdirSync, readFileSync} from 'node:fs';
import {remotion} from './remotion.mjs';

const [slug, ...frames] = process.argv.slice(2);
const tl = `public/projects/${slug}/timeline.json`;
if (!slug || !existsSync(tl)) {
  console.error('Usage: npm run still -- <slug> <frame...|auto>   (patakbuhin muna ang npm run voice -- <slug>)');
  process.exit(1);
}
const scale = frames.find(x => x.startsWith('--scale=')) ?? '--scale=0.5';
const positions = frames.filter(x => !x.startsWith('--'));
let list = positions.length && positions[0] !== 'auto' ? positions.map(Number) : [];
if (list.some(x => !Number.isInteger(x) || x < 0)) throw new Error('Frames must be nonnegative integers');
if (!list.length) {
  const t = JSON.parse(readFileSync(tl, 'utf8'));
  // middle of a few lines spread across the video
  const lines = t.scenes.flatMap((s) => s.lines);
  const pick = [0, 0.25, 0.5, 0.75, 1].map((p) => lines[Math.min(lines.length - 1, Math.round(p * (lines.length - 1)))]);
  list = [...new Set(pick.map((l) => l.startFrame + Math.round(l.durationInFrames * 0.6)))];
}
mkdirSync('out/stills', {recursive: true});
for (const f of list) {
  const out = `out/stills/${slug}-${f}.png`;
  const r = remotion(['still', 'src/index.ts', 'Video', out, `--frame=${f}`, scale, '--log=error'], {project: slug});
  if (r.status !== 0) process.exit(r.status ?? 1);
  if (r.status === 0) console.log(`📸 ${out}`);
}
