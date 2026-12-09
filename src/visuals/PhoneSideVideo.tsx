import React from 'react';
import {AbsoluteFill, Audio, Freeze, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {phoneTimeMap} from '../phoneDemoTiming';
import type {Highlight, PhoneAction, Timeline, TimelineScene} from '../types';

// "side" layout: a large phone on the left (actual recording, or a captured web page that
// scrolls), step text on the right, voice over only. No characters, no captions.
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (n: number) => {const p = clamp(n); return p * p * (3 - 2 * p);};
const GOLD = '#FFD66B';
const MINT = '#9FD9B5';
const VIDEO_EXT = /\.(webm|mp4|mov|m4v)$/i;
const RATIO = 576 / 1280; // width / height of the phone screen (matches the Android recording)

type PhoneVisual = Extract<TimelineScene['visual'], {type: 'phone'}>;
const vis = (s: TimelineScene) => s.visual as PhoneVisual;

// Zoom inside the screen toward a box, never past the screen edges.
const zoomTransform = (box: Highlight | undefined, z: number, w: number, h: number) => {
  if (!box || z <= 1.001) return 'none';
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  const mx = (z - 1) * w / 2, my = (z - 1) * h / 2;
  const tx = Math.max(-mx, Math.min(mx, -(cx - 0.5) * w * z));
  const ty = Math.max(-my, Math.min(my, -(cy - 0.5) * h * z));
  return `translate(${tx}px, ${ty}px) scale(${z})`;
};

const Spotlight: React.FC<{box: Highlight; edge: number; zoom: number; w: number; h: number; point?: [number, number]; arrow: number; pulse: number}> = ({box, edge, zoom, w, h, point, arrow, pulse}) => {
  const pt = point ?? [box.x + box.w / 2, box.y + box.h / 2];
  const px = pt[0] * w, py = pt[1] * h, dir = pt[0] > 0.5 ? -1 : 1;
  return <>
    <div style={{position: 'absolute', left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.w * 100}%`, height: `${box.h * 100}%`, borderRadius: 8 / zoom,
      boxShadow: `0 0 0 4000px rgba(4,20,13,${0.58 * edge}), 0 0 ${18 / zoom}px ${GOLD}AA`, outline: `${3 / zoom}px solid ${GOLD}`, opacity: edge}} />
    <svg width={w} height={h} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: arrow}}>
      <defs><marker id="side-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8Z" fill={GOLD} /></marker></defs>
      <path d={`M${px + dir * 70 / zoom} ${py - 90 / zoom} Q${px} ${py - 90 / zoom} ${px} ${py - 12 / zoom}`} stroke={GOLD} strokeWidth={4.5 / zoom} fill="none" markerEnd="url(#side-arrow)" style={{filter: 'drop-shadow(0 2px 3px #000A)'}} />
      {pulse > 0 && <circle cx={px} cy={py} r={(10 + 30 * (1 - pulse)) / zoom} fill={`${GOLD}33`} stroke={GOLD} strokeWidth={4 / zoom} opacity={pulse} />}
    </svg>
  </>;
};

// Actual recording, retimed to the voice by word cues (phoneTimeMap).
const RecordingScreen: React.FC<{scene: TimelineScene; w: number; h: number}> = ({scene, w, h}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const v = vis(scene);
  const r = v.recording!, map = phoneTimeMap(scene, fps), source = map.sourceAt(f);
  const a: PhoneAction | undefined = r.actions?.find((x) => source >= x.from && source < x.to);
  const edge = a ? Math.min(smooth((f - map.frameAt(a.from)) / 9), smooth((map.frameAt(a.to) - f) / 8)) : 0;
  // never zoom past the point where the whole target (plus a margin) still fits on screen
  const maxZoom = a ? Math.max(1, Math.min(a.zoom ?? 1.5, 0.9 / a.box.w, 0.9 / a.box.h)) : 1;
  const zoom = 1 + (maxZoom - 1) * edge;
  const click = a?.at === undefined ? null : map.frameAt(a.at);
  const arrow = click === null ? 0 : edge * smooth((f - (click - 24)) / 12);
  const pulse = click === null ? 0 : clamp(1 - (f - click) / 15) * (f >= click ? 1 : 0);
  return <div style={{position: 'absolute', inset: 0, transform: zoomTransform(a?.box, zoom, w, h), transformOrigin: 'center'}}>
    {/* Seek with trimBefore inside Freeze (see PhoneDemoVideo): keeps retimed scenes exact. */}
    <Freeze frame={0}>
      <OffthreadVideo src={staticFile(v.src!)} trimBefore={Math.round(source * fps)} muted style={{display: 'block', width: '100%', height: '100%'}} />
    </Freeze>
    {a && <Spotlight box={a.box} edge={edge} zoom={zoom} w={w} h={h} point={a.point} arrow={arrow} pulse={pulse} />}
  </div>;
};

// A captured full-page screenshot inside a simple Android Chrome frame, scrolled over the scene.
const PageScreen: React.FC<{scene: TimelineScene; w: number; h: number}> = ({scene, w, h}) => {
  const f = useCurrentFrame();
  const v = vis(scene);
  const d = scene.durationInFrames;
  const s = v.scroll ?? {};
  const imgW = v.size?.w ?? 1080, imgH = v.size?.h ?? 2712;
  const safari = v.browser === 'safari';
  // Android Chrome: address bar on top. iOS Safari: address bar + toolbar at the bottom.
  const status = h * (safari ? 0.05 : 0.032), bar = h * (safari ? 0.13 : 0.068), view = h - status - bar;
  const pageH = w * imgH / imgW;
  const maxScroll = Math.max(0, pageH - view);
  const p = smooth(interpolate(f, [d * (s.start ?? 0.25), d * (s.end ?? 0.7)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const y = maxScroll * p;
  const box = s.focus;
  const edge = box ? smooth((f - d * (s.end ?? 0.7)) / 10) : 0;
  const u = w / 360; // css px of the captured 360-wide viewport
  return <div style={{position: 'absolute', inset: 0, background: '#FFF', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 0, top: safari ? status : status + bar, width: w, height: view, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: -y, width: w, height: pageH}}>
        <Img src={staticFile(v.src!)} style={{width: w, height: pageH, display: 'block'}} />
        {box && <Spotlight box={box} edge={edge} zoom={1} w={w} h={pageH} arrow={0} pulse={0} />}
      </div>
    </div>
    <div style={{position: 'absolute', left: 0, top: 0, width: w, height: status, background: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${14 * u}px`, boxSizing: 'border-box', fontSize: 12 * u, fontWeight: 600, color: '#111', fontFamily: 'Roboto, Arial, sans-serif'}}>
      <span>{safari ? '9:41' : '12:50'}</span><span style={{letterSpacing: 1}}>{safari ? '▴ 5G ▭' : '▾ ▴ 5G ▮'}</span>
    </div>
    {safari ? <SafariBar scene={scene} w={w} h={bar} top={h - bar} u={u} /> : <div style={{position: 'absolute', left: 0, top: status, width: w, height: bar, background: '#FFF', borderBottom: '1px solid #E3E3E3', display: 'flex', alignItems: 'center', gap: 10 * u, padding: `0 ${12 * u}px`, boxSizing: 'border-box', fontFamily: 'Roboto, Arial, sans-serif'}}>
      <span style={{fontSize: 18 * u, color: '#444'}}>⌂</span>
      <div style={{flex: 1, height: bar * 0.66, borderRadius: 99, background: '#F1F3F4', display: 'flex', alignItems: 'center', padding: `0 ${12 * u}px`, gap: 8 * u, fontSize: 14 * u, color: '#202124'}}>
        <svg width={11 * u} height={13 * u} viewBox="0 0 11 13"><rect x="1" y="5.5" width="9" height="7" rx="1.5" fill="#5F6368" /><path d="M3 5.5 V4 a2.5 2.5 0 0 1 5 0 V5.5" stroke="#5F6368" strokeWidth="1.5" fill="none" /></svg>
        <span>{v.url ?? 'sms.idsc.edu.ph'}</span>
      </div>
      <span style={{width: 18 * u, height: 18 * u, border: `${2 * u}px solid #444`, borderRadius: 4 * u, fontSize: 10 * u, display: 'grid', placeItems: 'center', color: '#444', fontWeight: 700, boxSizing: 'border-box'}}>1</span>
      <span style={{fontSize: 18 * u, color: '#444', lineHeight: 1}}>⋮</span>
    </div>}
  </div>;
};

// First frame (scene-local) at which a word of the scene's narration ends.
const wordFrame = (scene: TimelineScene, word: string, fps: number) => {
  const clean = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, '');
  for (const l of scene.lines) {
    const wd = l.words?.find((x) => clean(x.text) === clean(word));
    if (wd) return l.startFrame - scene.startFrame + Math.round(wd.end * fps);
  }
  return null;
};

// Simplified iOS Safari bottom bar; the Share button glows when the narration says "Share".
const SafariBar: React.FC<{scene: TimelineScene; w: number; h: number; top: number; u: number}> = ({scene, w, h, top, u}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const at = wordFrame(scene, 'Share', fps);
  const glow = at === null ? 0 : smooth((f - at + 10) / 10);
  const pulse = at === null ? 0 : clamp(1 - (f - at) / 16) * (f >= at ? 1 : 0);
  const icon = {fontSize: 22 * u, color: '#0A84FF', lineHeight: 1, width: 30 * u, textAlign: 'center' as const};
  return <div style={{position: 'absolute', left: 0, top, width: w, height: h, background: '#F7F7F8', borderTop: '1px solid #DADADA', fontFamily: '-apple-system, "Segoe UI", Arial, sans-serif'}}>
    <div style={{margin: `${8 * u}px ${12 * u}px`, height: 40 * u, borderRadius: 12 * u, background: '#FFF', boxShadow: '0 1px 4px #0002', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${12 * u}px`, fontSize: 15 * u, color: '#111'}}>
      <span style={{fontSize: 13 * u, fontWeight: 600}}>AA</span><span>🔒 {scene.visual.type === 'phone' ? scene.visual.url ?? 'sms.idsc.edu.ph' : ''}</span><span style={{fontSize: 15 * u}}>↻</span>
    </div>
    <div style={{display: 'flex', justifyContent: 'space-around', alignItems: 'center', height: 40 * u, padding: `0 ${8 * u}px`}}>
      <span style={icon}>‹</span><span style={{...icon, color: '#BBB'}}>›</span>
      <span style={{position: 'relative', width: 34 * u, height: 34 * u, display: 'grid', placeItems: 'center', borderRadius: 10 * u, outline: glow ? `${3 * u}px solid ${GOLD}` : 'none', boxShadow: glow ? `0 0 ${14 * u}px ${GOLD}` : 'none', background: glow ? `${GOLD}33` : 'transparent'}}>
        <svg width={20 * u} height={24 * u} viewBox="0 0 20 24"><path d="M6 9 H3 V22 H17 V9 H14" stroke="#0A84FF" strokeWidth="2" fill="none" strokeLinejoin="round" /><path d="M10 15 V2 M5.5 6 L10 1.5 L14.5 6" stroke="#0A84FF" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        {pulse > 0 && <span style={{position: 'absolute', inset: -14 * u * (1 - pulse), borderRadius: 99, border: `${3 * u}px solid ${GOLD}`, opacity: pulse}} />}
      </span>
      <span style={icon}>▯</span><span style={icon}>⧉</span>
    </div>
  </div>;
};

const Phone: React.FC<{scene: TimelineScene; sh: number}> = ({scene, sh}) => {
  const sw = sh * RATIO, bezel = 14;
  const isVideo = VIDEO_EXT.test(vis(scene).src ?? '');
  return <div style={{position: 'relative', width: sw + 2 * bezel, height: sh + 2 * bezel, padding: bezel, boxSizing: 'border-box', borderRadius: 52, background: 'linear-gradient(145deg,#1D2A25,#060B09)', boxShadow: '0 40px 90px #000B, 0 0 0 2px #3F6B55, inset 0 0 0 2px #2A3B33'}}>
    <div style={{position: 'relative', width: sw, height: sh, borderRadius: 40, overflow: 'hidden', background: '#FFF'}}>
      {isVideo ? <RecordingScreen scene={scene} w={sw} h={sh} /> : <PageScreen scene={scene} w={sw} h={sh} />}
    </div>
  </div>;
};

// "*word*" → gold emphasis
const Marked: React.FC<{text: string}> = ({text}) => <>{text.split(/(\*[^*]+\*)/).map((p, i) => p.startsWith('*') && p.endsWith('*')
  ? <span key={i} style={{color: GOLD}}>{p.slice(1, -1)}</span> : <React.Fragment key={i}>{p}</React.Fragment>)}</>;

const SidePanel: React.FC<{scene: TimelineScene; total: number; logo?: string}> = ({scene, total, logo}) => {
  const f = useCurrentFrame();
  const v = vis(scene);
  const inA = smooth(f / 14), inB = smooth((f - 6) / 14), inC = smooth((f - 12) / 14);
  const lift = (p: number) => ({opacity: p, transform: `translateY(${(1 - p) * 34}px)`});
  const step = v.step;
  return <div style={{position: 'absolute', left: 960, top: 0, width: 860, height: 1080, display: 'flex', flexDirection: 'column', justifyContent: 'center', fontFamily: '"Segoe UI", Roboto, Arial, sans-serif', color: '#FFF'}}>
    {step !== undefined
      ? <div style={{...lift(inA), display: 'flex', alignItems: 'baseline', gap: 22, marginBottom: 18}}>
          <span style={{fontSize: 34, fontWeight: 800, letterSpacing: 6, color: MINT}}>STEP</span>
          <span style={{fontSize: 150, fontWeight: 900, lineHeight: 0.9, color: GOLD, textShadow: '0 6px 24px #0008'}}>{String(step).padStart(2, '0')}</span>
          <span style={{fontSize: 34, fontWeight: 700, color: '#ffffff66'}}>/ {String(total).padStart(2, '0')}</span>
        </div>
      : v.kicker && <div style={{...lift(inA), alignSelf: 'flex-start', marginBottom: 26, padding: '10px 22px', borderRadius: 99, background: '#ffffff14', border: `2px solid ${MINT}66`, fontSize: 28, fontWeight: 800, letterSpacing: 4, color: MINT}}>{v.kicker}</div>}
    <div style={{...lift(inB), fontSize: step !== undefined ? 76 : 88, fontWeight: 800, lineHeight: 1.08, letterSpacing: -1, textShadow: '0 4px 20px #0007'}}><Marked text={v.label ?? ''} /></div>
    {v.sub && <div style={{...lift(inC), marginTop: 28, fontSize: 44, fontWeight: 600, lineHeight: 1.25, color: MINT}}><Marked text={v.sub} /></div>}
    {step !== undefined && <div style={{...lift(inC), display: 'flex', gap: 12, marginTop: 64}}>
      {Array.from({length: total}, (_, i) => <div key={i} style={{width: 74, height: 10, borderRadius: 99, background: i + 1 < step ? '#4FB27C' : i + 1 === step ? GOLD : '#ffffff22', boxShadow: i + 1 === step ? `0 0 16px ${GOLD}88` : 'none'}} />)}
    </div>}
    {logo && <div style={{position: 'absolute', left: 0, top: 64, display: 'flex', alignItems: 'center', gap: 18, opacity: 0.95}}>
      <Img src={staticFile(logo)} style={{width: 64, height: 64, borderRadius: 99, background: '#FFF'}} />
      <div style={{fontSize: 26, fontWeight: 800, letterSpacing: 4, color: '#E9F5EE'}}>IDSC STUDENT APP</div>
      <div style={{fontSize: 20, fontWeight: 800, letterSpacing: 3, color: '#0A2119', background: MINT, borderRadius: 99, padding: '5px 14px'}}>{v.platform ?? 'ANDROID'}</div>
    </div>}
  </div>;
};

export const PhoneSideVideo: React.FC<{timeline: Timeline}> = ({timeline: t}) => {
  const frame = useCurrentFrame();
  const {height, fps} = useVideoConfig();
  const total = Math.max(0, ...t.scenes.map((s) => vis(s).step ?? 0));
  const logo = t.scenes.map((s) => vis(s).appIcon).find(Boolean);
  const sh = height - 2 * 14 - 44; // phone screen height: nearly the full frame
  const last = t.scenes.length - 1;
  const tail = (i: number, s: TimelineScene) => s.durationInFrames + (i === last ? t.durationInFrames - s.startFrame - s.durationInFrames : 0);
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 85% at 28% 50%, #23573F 0%, #0D2C1F 55%, #061710 100%)'}}>
    <AbsoluteFill style={{backgroundImage: 'radial-gradient(#ffffff0c 1.5px, transparent 1.5px)', backgroundSize: '34px 34px'}} />
    <div style={{position: 'absolute', left: 900, top: 140, width: 2, height: 800, background: 'linear-gradient(#ffffff00,#ffffff22,#ffffff00)'}} />
    {t.scenes.map((s, i) => <Sequence key={i} from={s.startFrame} durationInFrames={tail(i, s)} layout="none">
      <div style={{position: 'absolute', left: 540 - (sh * RATIO + 28) / 2, top: 22, opacity: i === 0 ? smooth(frame / 12) : 1}}><Phone scene={s} sh={sh} /></div>
    </Sequence>)}
    {t.scenes.map((s, i) => <Sequence key={`p${i}`} from={s.startFrame} durationInFrames={tail(i, s)} layout="none"><SidePanel scene={s} total={total} logo={logo} /></Sequence>)}
    {t.scenes.flatMap((s) => s.lines).map((l, i) => <Sequence key={`v${i}`} from={l.startFrame} durationInFrames={l.durationInFrames + 3}><Audio src={staticFile(l.audio)} /></Sequence>)}
    {t.sfx !== false && t.scenes.flatMap((s, si) => VIDEO_EXT.test(vis(s).src ?? '') ? (vis(s).recording?.actions ?? []).filter((a) => a.at !== undefined).map((a, ai) =>
      <Sequence key={`c${si}-${ai}`} from={s.startFrame + Math.round(phoneTimeMap(s, fps).frameAt(a.at!))} durationInFrames={10}><Audio src={staticFile('assets/sfx/click.wav')} volume={t.sfxVolume ?? 0.6} /></Sequence>) : [])}
  </AbsoluteFill>;
};
