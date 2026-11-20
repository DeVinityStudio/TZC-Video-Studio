#!/usr/bin/env node
// Usage: npm run render -- <project-slug> [--preview]
//   --preview renders at half resolution, faster for checking.
import {existsSync, mkdirSync} from 'node:fs';
import {remotion} from './remotion.mjs';

const [project, ...rest] = process.argv.slice(2);
if (!project) {
  console.error('Usage: npm run render -- <project-slug> [--preview]');
  process.exit(1);
}
if (!existsSync(`public/projects/${project}/timeline.json`)) {
  console.error(`Walang timeline. Patakbuhin muna: npm run voice -- ${project}`);
  process.exit(1);
}
mkdirSync('out', {recursive: true});
const preview = rest.includes('--preview');
const frames = rest.find(x => x.startsWith('--frames='));
if (frames && !/^--frames=\d+-\d+$/.test(frames)) throw new Error('Use --frames=start-end');
const out = `out/${project}${frames ? '-test' : preview ? '-preview' : ''}.mp4`;
const extra = rest.filter(x => x !== '--preview');
const r = remotion(['render', 'src/index.ts', 'Video', out, ...extra, ...(preview ? ['--scale=0.5'] : [])], {project});
if (r.status === 0) console.log(`\n✅ Done: ${out}`);
process.exit(r.status ?? 1);
