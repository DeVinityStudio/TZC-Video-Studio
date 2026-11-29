#!/usr/bin/env node
// YouTube thumbnail (1280x720 PNG) gamit ang characters at theme ng project.
//   npm run thumbnail -- <slug>   → out/<slug>-thumbnail.png
// Text options (optional): projects/<slug>/thumbnail.json
//   {"title": "SETUP\nTUTORIAL", "brand": "TZC Video Studio", "bubble": "Ang dali pala!",
//    "terminal": ["> node scripts/bootstrap.mjs", "✅ Kumpleto na!"], "left": "kodi", "right": "isko",
//    "background": "assets/bg-cityhall.svg"}  // project asset sa likod ng characters
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {remotion} from './remotion.mjs';

const slug = process.argv[2];
if (!slug || !existsSync(`public/projects/${slug}/timeline.json`)) {
  console.error('Usage: npm run thumbnail -- <slug>   (patakbuhin muna ang npm run voice -- <slug>)');
  process.exit(1);
}
const optsFile = `projects/${slug}/thumbnail.json`;
const opts = existsSync(optsFile) ? JSON.parse(readFileSync(optsFile, 'utf8')) : {};
mkdirSync('out/.props', {recursive: true});
const propsFile = `out/.props/thumbnail-${slug}.json`;
writeFileSync(propsFile, JSON.stringify({project: slug, ...opts}));
const out = `out/${slug}-thumbnail.png`;
const r = remotion(['still', 'src/index.ts', 'Thumbnail', out, `--props=${propsFile}`, '--log=error']);
if (r.status === 0) console.log(`🖼️  ${out}`);
process.exit(r.status ?? 1);
