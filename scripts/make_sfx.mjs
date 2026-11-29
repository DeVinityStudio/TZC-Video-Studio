#!/usr/bin/env node
// Gumagawa ng sariling sound effects gamit ang ffmpeg (synthesized: walang copyright issue).
//   node scripts/make_sfx.mjs   → public/assets/sfx/{click,scroll,whoosh}.wav
// Ginagamit ito ng video engine (src/ChibiVideo.tsx). I-off kada project gamit ang "sfx": false sa script.json.
import {spawnSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';

const OUT = 'public/assets/sfx';
mkdirSync(OUT, {recursive: true});

const SFX = {
  // maikling "tik" ng mouse: high-passed noise burst + maliit na tono, mabilis ang decay
  click: [
    '-f', 'lavfi', '-i', 'anoisesrc=color=white:duration=0.06:amplitude=0.9:seed=7',
    '-f', 'lavfi', '-i', 'sine=frequency=2300:duration=0.06',
    '-filter_complex',
    '[0]highpass=f=2500,lowpass=f=9000,afade=t=out:st=0:d=0.035:curve=exp[n];' +
      '[1]volume=0.35,afade=t=out:st=0:d=0.03:curve=exp[s];' +
      '[n][s]amix=inputs=2:normalize=0,volume=0.8,apad=pad_dur=0.04',
  ],
  // malambot na scroll: brown noise na may mabilis na tremolo (parang scroll wheel), fade in/out
  scroll: [
    '-f', 'lavfi', '-i', 'anoisesrc=color=brown:duration=0.7:amplitude=0.8:seed=3',
    '-af', 'highpass=f=250,lowpass=f=1800,tremolo=f=22:d=0.7,afade=t=in:st=0:d=0.12,afade=t=out:st=0.35:d=0.35,volume=1.6',
  ],
  // mahinang whoosh kapag lumipat ng screen: pink noise, band-limited, swell in at out
  whoosh: [
    '-f', 'lavfi', '-i', 'anoisesrc=color=pink:duration=0.55:amplitude=0.8:seed=11',
    '-af', 'highpass=f=300,lowpass=f=3200,afade=t=in:st=0:d=0.22:curve=qsin,afade=t=out:st=0.22:d=0.33:curve=qsin,volume=1.2',
  ],
  // ---- story mode ----
  // ulan (loop): pink + white noise, band-limited, may mabagal na pag-alon; walang fade para tuloy-tuloy ang loop
  rain: [
    '-f', 'lavfi', '-i', 'anoisesrc=color=pink:duration=8:amplitude=0.7:seed=21',
    '-f', 'lavfi', '-i', 'anoisesrc=color=white:duration=8:amplitude=0.25:seed=22',
    '-filter_complex',
    '[0]highpass=f=400,lowpass=f=6000,tremolo=f=0.25:d=0.25[a];[1]highpass=f=3000,lowpass=f=9000[b];' +
      '[a][b]amix=inputs=2:normalize=0,volume=0.9',
  ],
  // kulog: malalim na brown noise na may rumble, mabilis na simula at mahabang decay
  thunder: [
    '-f', 'lavfi', '-i', 'anoisesrc=color=brown:duration=4:amplitude=1:seed=31',
    '-af', 'lowpass=f=320,highpass=f=25,tremolo=f=7:d=0.5,afade=t=in:st=0:d=0.05,afade=t=out:st=0.4:d=3.6:curve=exp,volume=3.2',
  ],
  // notification: dalawang malinis na tono (pataas), maikling decay
  ping: [
    '-f', 'lavfi', '-i', 'sine=frequency=880:duration=0.18',
    '-f', 'lavfi', '-i', 'sine=frequency=1318.5:duration=0.6',
    '-filter_complex',
    '[0]afade=t=out:st=0.02:d=0.16:curve=exp,volume=0.5[a];[1]adelay=140|140,afade=t=out:st=0.16:d=0.6:curve=exp,volume=0.55[b];' +
      '[a][b]amix=inputs=2:normalize=0,apad=pad_dur=0.3',
  ],
  // "All sent": tatlong tono pataas (C-E-G)
  chime: [
    '-f', 'lavfi', '-i', 'sine=frequency=1046.5:duration=0.5',
    '-f', 'lavfi', '-i', 'sine=frequency=1318.5:duration=0.5',
    '-f', 'lavfi', '-i', 'sine=frequency=1568:duration=0.9',
    '-filter_complex',
    '[0]afade=t=out:st=0:d=0.45:curve=exp,volume=0.35[a];[1]adelay=110|110,afade=t=out:st=0.11:d=0.45:curve=exp,volume=0.35[b];' +
      '[2]adelay=220|220,afade=t=out:st=0.22:d=0.8:curve=exp,volume=0.4[c];[a][b][c]amix=inputs=3:normalize=0',
  ],
  // chat bubble: maikling "blop"
  pop: [
    '-f', 'lavfi', '-i', 'sine=frequency=520:duration=0.09',
    '-af', 'vibrato=f=30:d=0.6,afade=t=out:st=0:d=0.08:curve=exp,volume=0.7,apad=pad_dur=0.05',
  ],
  // papel na bumabagsak: maikling rustle
  paper: [
    '-f', 'lavfi', '-i', 'anoisesrc=color=white:duration=0.35:amplitude=0.6:seed=41',
    '-af', 'highpass=f=1500,lowpass=f=7000,tremolo=f=40:d=0.8,afade=t=in:st=0:d=0.04,afade=t=out:st=0.08:d=0.27:curve=exp,volume=0.9',
  ],
};

let ok = true;
for (const [name, args] of Object.entries(SFX)) {
  const out = `${OUT}/${name}.wav`;
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...args, '-ac', '1', '-ar', '44100', '-c:a', 'pcm_s16le', out], {stdio: 'inherit'});
  console.log(r.status === 0 ? `  🔊 ${out}` : `  ❌ ${out}`);
  ok &&= r.status === 0;
}
process.exit(ok ? 0 : 1);
