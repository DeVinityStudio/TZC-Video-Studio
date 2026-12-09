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

// Motion (editor rules): the phone always stays whole on screen. At rest it is angled toward the
// text and floats slowly (3D). On a target it turns flat to the camera and pushes in a little, and a
// the phone itself comes closer (target centered), then backs out; the sway never fully stops. Every move eases in/out over ~0.7 s; nothing snaps.
const easeIO = (n: number) => {const p = clamp(n); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;};
const RAMP_IN = 26, RAMP_OUT = 24, PUSH = 0.35;
type Focus = {e: number; box?: Highlight; point?: [number, number]};
const NONE: Focus = {e: 0};

const recordingFocus = (scene: TimelineScene, f: number, fps: number): Focus => {
  const v = vis(scene);
  if (v.camera === 'still' || !v.recording) return NONE;
  const map = phoneTimeMap(scene, fps);
  let best = NONE;
  for (const a of v.recording.actions ?? []) {
    const e = Math.min(easeIO((f - map.frameAt(a.from) + 6) / RAMP_IN), easeIO((map.frameAt(a.to) - f + 4) / RAMP_OUT));
    if (e > best.e) best = {e, box: a.box, point: a.point};
  }
  return best;
};

const Spotlight: React.FC<{box: Highlight; edge: number; zoom: number; w: number; h: number; point?: [number, number]; arrow: number; pulse: number; dim?: boolean; frame?: boolean}> = ({box, edge, zoom, w, h, point, arrow, pulse, dim = true, frame = true}) => {
  const pt = point ?? [box.x + box.w / 2, box.y + box.h / 2];
  const px = pt[0] * w, py = pt[1] * h, dir = pt[0] > 0.5 ? -1 : 1;
  return <>
    {frame && <div style={{position: 'absolute', left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.w * 100}%`, height: `${box.h * 100}%`, borderRadius: 8 / zoom,
      boxShadow: `0 0 0 4000px rgba(4,20,13,${dim ? 0.58 * edge : 0}), 0 0 ${18 / zoom}px ${GOLD}AA`, outline: `${3 / zoom}px solid ${GOLD}`, opacity: edge}} />}
    <svg width={w} height={h} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: arrow}}>
      <defs><marker id="side-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8Z" fill={GOLD} /></marker></defs>
      <path d={`M${px + dir * 70 / zoom} ${py - 90 / zoom} Q${px} ${py - 90 / zoom} ${px} ${py - 12 / zoom}`} stroke={GOLD} strokeWidth={4.5 / zoom} fill="none" markerEnd="url(#side-arrow)" style={{filter: 'drop-shadow(0 2px 3px #000A)'}} />
      {pulse > 0 && <circle cx={px} cy={py} r={(10 + 30 * (1 - pulse)) / zoom} fill={`${GOLD}33`} stroke={GOLD} strokeWidth={4 / zoom} opacity={pulse} />}
    </svg>
  </>;
};

// Actual recording, retimed to the voice by word cues (phoneTimeMap).
// plain = inside the magnifier: no dimming; "scale" keeps strokes the same on-screen size.
const RecordingScreen: React.FC<{scene: TimelineScene; w: number; h: number; plain?: boolean; scale?: number}> = ({scene, w, h, plain, scale}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const v = vis(scene);
  const r = v.recording!, map = phoneTimeMap(scene, fps), source = map.sourceAt(f);
  const a: PhoneAction | undefined = r.actions?.find((x) => source >= x.from && source < x.to);
  const edge = a ? Math.min(smooth((f - map.frameAt(a.from)) / 9), smooth((map.frameAt(a.to) - f) / 8)) : 0;
  const zoom = scale ?? 1 + PUSH * recordingFocus(scene, f, fps).e;
  const click = a?.at === undefined ? null : map.frameAt(a.at);
  const arrow = click === null ? 0 : edge * smooth((f - (click - 24)) / 12);
  const pulse = click === null ? 0 : clamp(1 - (f - click) / 15) * (f >= click ? 1 : 0);
  return <div style={{position: 'absolute', inset: 0}}>
    {/* Seek with trimBefore inside Freeze (see PhoneDemoVideo): keeps retimed scenes exact. */}
    <Freeze frame={0}>
      <OffthreadVideo src={staticFile(v.src!)} trimBefore={Math.round(source * fps)} muted style={{display: 'block', width: '100%', height: '100%'}} />
    </Freeze>
    {a && a.spotlight !== false && <Spotlight box={a.box} edge={edge} zoom={zoom} w={w} h={h} point={a.point} arrow={arrow} pulse={pulse} dim={!plain} frame={a.outline !== false} />}
  </div>;
};

const pageGeom = (scene: TimelineScene, f: number, w: number, h: number) => {
  const v = vis(scene), d = scene.durationInFrames, s = v.scroll ?? {};
  const imgW = v.size?.w ?? 1080, imgH = v.size?.h ?? 2712;
  const safari = v.browser === 'safari';
  // Android Chrome: address bar on top. iOS Safari: address bar + toolbar at the bottom.
  const status = h * (safari ? 0.05 : 0.032), bar = h * (safari ? 0.13 : 0.068), view = h - status - bar;
  const pageH = w * imgH / imgW, maxScroll = Math.max(0, pageH - view);
  const p = smooth(interpolate(f, [d * (s.start ?? 0.25), d * (s.end ?? 0.7)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return {safari, status, bar, view, pageH, y: maxScroll * p, maxScroll, viewTop: safari ? status : status + bar};
};

const pageFocus = (scene: TimelineScene, f: number, fps: number, sw: number, sh: number): Focus => {
  const v = vis(scene), d = scene.durationInFrames, box = v.scroll?.focus;
  if (!box || v.camera === 'still') return NONE;
  const g = pageGeom(scene, f, sw, sh);
  let e = easeIO((f - d * (v.scroll?.end ?? 0.7)) / RAMP_IN);
  const share = v.browser === 'safari' ? wordFrame(scene, 'Share', fps) : null;
  if (share !== null) e *= 1 - easeIO((f - (share - 26)) / RAMP_OUT); // back out so the Share button shows
  const y = (g.viewTop + box.y * g.pageH - g.maxScroll) / sh, hh = box.h * g.pageH / sh;
  return {e, box: {x: box.x, y, w: box.w, h: hh}};
};

// A captured full-page screenshot inside a simple Android Chrome frame, scrolled over the scene.
const PageScreen: React.FC<{scene: TimelineScene; w: number; h: number; plain?: boolean}> = ({scene, w, h, plain}) => {
  const f = useCurrentFrame();
  const v = vis(scene);
  const d = scene.durationInFrames;
  const s = v.scroll ?? {};
  const {safari, status, bar, view, pageH, y} = pageGeom(scene, f, w, h);
  const box = s.focus;
  const edge = box ? smooth((f - d * (s.end ?? 0.7)) / 10) : 0;
  const u = w / 360; // css px of the captured 360-wide viewport
  return <div style={{position: 'absolute', inset: 0, background: '#FFF', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 0, top: safari ? status : status + bar, width: w, height: view, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: -y, width: w, height: pageH}}>
        <Img src={staticFile(v.src!)} style={{width: w, height: pageH, display: 'block'}} />
        {box && <Spotlight box={box} edge={edge} zoom={1} w={w} h={pageH} arrow={0} pulse={0} dim={!plain} />}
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

const AREA_X = 540; // center of the phone area (left half)
const BEZEL = 14;
const focusOf = (scene: TimelineScene, f: number, fps: number, sw: number, sh: number) =>
  VIDEO_EXT.test(vis(scene).src ?? '') ? recordingFocus(scene, f, fps) : pageFocus(scene, f, fps, sw, sh);

// Phone pose for a frame: g = global frame (the sway continues across scenes), e = focus amount.
// At rest it sways left AND right in 3D (about ±13°), bobs and rolls; on a target the phone comes
// closer with the target near the middle, and keeps a quarter of its motion so it still feels alive.
const poseOf = (g: number, local: number, first: boolean, e: number, W: number, H: number, fx: number, fy: number) => {
  const enter = first ? easeIO(local / 34) : 1;
  const calm = 1 - 0.75 * e;
  const ry = 13 * Math.sin(g / 62) * calm - (1 - enter) * 38;
  const rx = (3 + 3.5 * Math.sin(g / 47 + 1.3)) * calm;
  const rz = 1.6 * Math.sin(g / 74 + 0.6) * calm;
  const z = 1 + PUSH * e;
  // target (phone px from the center) → bring it toward the middle of the phone area
  const dx = BEZEL + fx * (W - 2 * BEZEL) - W / 2, dy = BEZEL + fy * (H - 2 * BEZEL) - H / 2;
  const toX = Math.min(-z * dx * 0.85, 950 - AREA_X - z * W / 2); // never far into the text column
  const toY = -z * dy * 0.9;
  const ty = 18 * Math.sin(g / 41) * calm + e * toY + (1 - enter) * 70;
  const tx = 10 * Math.sin(g / 57 + 2) * calm + e * toX + (1 - enter) * -90;
  return {ry, rx, rz, z, tx, ty, opacity: first ? smooth(local / 14) : 1};
};

const Phone: React.FC<{scene: TimelineScene; sh: number; first: boolean}> = ({scene, sh, first}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sw = sh * RATIO, W = sw + 2 * BEZEL, H = sh + 2 * BEZEL;
  const isVideo = VIDEO_EXT.test(vis(scene).src ?? '');
  const fo = focusOf(scene, f, fps, sw, sh);
  const pt = fo.point ?? (fo.box ? [fo.box.x + fo.box.w / 2, fo.box.y + fo.box.h / 2] : [0.5, 0.5]);
  const p = poseOf(f + scene.startFrame, f, first, fo.e, W, H, pt[0], pt[1]);
  const sheen = 50 + p.ry * 2.2; // reflection slides as the phone turns
  return <div style={{position: 'absolute', left: AREA_X - W / 2, top: (1080 - H) / 2, width: W, height: H, opacity: p.opacity,
    transform: `perspective(2200px) translate3d(${p.tx}px, ${p.ty}px, 0) rotateY(${p.ry}deg) rotateX(${p.rx}deg) rotateZ(${p.rz}deg) scale(${p.z})`, transformOrigin: '50% 50%'}}>
  <div style={{position: 'relative', width: W, height: H, padding: BEZEL, boxSizing: 'border-box', borderRadius: 52, background: 'linear-gradient(145deg,#1D2A25,#060B09)', boxShadow: `${-p.ry * 2}px 40px 90px #000B, 0 0 0 2px #3F6B55, inset 0 0 0 2px #2A3B33`}}>
    <div style={{position: 'relative', width: sw, height: sh, borderRadius: 40, overflow: 'hidden', background: '#FFF'}}>
      {isVideo ? <RecordingScreen scene={scene} w={sw} h={sh} /> : <PageScreen scene={scene} w={sw} h={sh} />}
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: `linear-gradient(115deg, transparent ${sheen - 18}%, #ffffff14 ${sheen}%, transparent ${sheen + 18}%)`}} />
    </div>
  </div>
  </div>;
};

// "*word*" → gold emphasis
const Marked: React.FC<{text: string}> = ({text}) => <>{text.split(/(\*[^*]+\*)/).map((p, i) => p.startsWith('*') && p.endsWith('*')
  ? <span key={i} style={{color: GOLD}}>{p.slice(1, -1)}</span> : <React.Fragment key={i}>{p}</React.Fragment>)}</>;

const SidePanel: React.FC<{scene: TimelineScene; total: number; logo?: string}> = ({scene, total, logo}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const v = vis(scene);
  const hero = v.hero === true;
  const inA = smooth(f / 14), inB = smooth((f - 6) / 14), inC = smooth((f - 12) / 14);
  const lift = (p: number) => ({opacity: p, transform: `translateY(${(1 - p) * 34}px)`});
  const step = v.step;
  return <div style={{position: 'absolute', left: 960, top: 0, width: 860, height: 1080, display: 'flex', flexDirection: 'column', justifyContent: 'center', fontFamily: '"Segoe UI", Roboto, Arial, sans-serif', color: '#FFF'}}>
    {hero && logo && <div style={{...lift(smooth(f / 16)), marginBottom: 34}}><Img src={staticFile(logo)} style={{width: 132, height: 132, borderRadius: 99, background: '#FFF', boxShadow: `0 0 0 6px ${MINT}55, 0 16px 40px #0009`}} /></div>}
    {step !== undefined
      ? <div style={{...lift(inA), display: 'flex', alignItems: 'baseline', gap: 22, marginBottom: 18}}>
          <span style={{fontSize: 34, fontWeight: 800, letterSpacing: 6, color: MINT}}>STEP</span>
          <span style={{fontSize: 150, fontWeight: 900, lineHeight: 0.9, color: GOLD, textShadow: '0 6px 24px #0008'}}>{String(step).padStart(2, '0')}</span>
          <span style={{fontSize: 34, fontWeight: 700, color: '#ffffff66'}}>/ {String(total).padStart(2, '0')}</span>
        </div>
      : v.kicker && <div style={{...lift(inA), alignSelf: 'flex-start', marginBottom: 26, padding: '10px 22px', borderRadius: 99, background: '#ffffff14', border: `2px solid ${MINT}66`, fontSize: 28, fontWeight: 800, letterSpacing: 4, color: MINT}}>{v.kicker}</div>}
    <div style={{...lift(inB), fontSize: step !== undefined ? 76 : hero ? 96 : 88, fontWeight: 800, lineHeight: 1.08, letterSpacing: -1, textShadow: '0 4px 20px #0007'}}><Marked text={v.label ?? ''} /></div>
    {v.sub && <div style={{...lift(inC), marginTop: 28, fontSize: 44, fontWeight: 600, lineHeight: 1.25, color: MINT}}><Marked text={v.sub} /></div>}
    {v.chips && <div style={{display: 'flex', gap: 18, marginTop: 44}}>
      {v.chips.map((c, i) => {
        const at = wordFrame(scene, c.split(/s+/)[0], fps) ?? 30 + i * 12;
        const p = smooth((f - at + 12) / 10);
        return <div key={c} style={{opacity: p, transform: `scale(${0.7 + 0.3 * p})`, padding: '12px 28px', borderRadius: 99, background: GOLD, color: '#0A2119', fontSize: 32, fontWeight: 900, letterSpacing: 2, boxShadow: `0 8px 24px #0007`}}>{c}</div>;
      })}
    </div>}
    {step !== undefined && <div style={{...lift(inC), display: 'flex', gap: 12, marginTop: 64}}>
      {Array.from({length: total}, (_, i) => <div key={i} style={{width: 74, height: 10, borderRadius: 99, background: i + 1 < step ? '#4FB27C' : i + 1 === step ? GOLD : '#ffffff22', boxShadow: i + 1 === step ? `0 0 16px ${GOLD}88` : 'none'}} />)}
    </div>}
    {logo && !hero && <div style={{position: 'absolute', left: 0, top: 64, display: 'flex', alignItems: 'center', gap: 18, opacity: 0.95}}>
      <Img src={staticFile(logo)} style={{width: 64, height: 64, borderRadius: 99, background: '#FFF'}} />
      <div style={{fontSize: 26, fontWeight: 800, letterSpacing: 4, color: '#E9F5EE'}}>{v.appName ?? 'IDSC STUDENT APP'}</div>
      <div style={{fontSize: 20, fontWeight: 800, letterSpacing: 3, color: '#0A2119', background: MINT, borderRadius: 99, padding: '5px 14px'}}>{v.platform ?? 'ANDROID'}</div>
    </div>}
  </div>;
};

export const PhoneSideVideo: React.FC<{timeline: Timeline}> = ({timeline: t}) => {
  const frame = useCurrentFrame();
  const {height, fps} = useVideoConfig();
  const total = Math.max(0, ...t.scenes.map((s) => vis(s).step ?? 0));
  const logo = t.scenes.map((s) => vis(s).appIcon).find(Boolean);
  const sh = height - 120; // phone screen height: room for the 3D tilt and the push-in
  const last = t.scenes.length - 1;
  const tail = (i: number, s: TimelineScene) => s.durationInFrames + (i === last ? t.durationInFrames - s.startFrame - s.durationInFrames : 0);
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 85% at 28% 50%, #23573F 0%, #0D2C1F 55%, #061710 100%)'}}>
    <AbsoluteFill style={{backgroundImage: 'radial-gradient(#ffffff0c 1.5px, transparent 1.5px)', backgroundSize: '34px 34px'}} />
    <div style={{position: 'absolute', left: 900, top: 140, width: 2, height: 800, background: 'linear-gradient(#ffffff00,#ffffff22,#ffffff00)'}} />
    {t.scenes.map((s, i) => <Sequence key={i} from={s.startFrame} durationInFrames={tail(i, s)} layout="none">
      <Phone scene={s} sh={sh} first={i === 0} />
    </Sequence>)}
    {t.scenes.map((s, i) => <Sequence key={`p${i}`} from={s.startFrame} durationInFrames={tail(i, s)} layout="none"><SidePanel scene={s} total={total} logo={logo} /></Sequence>)}
    {t.scenes.flatMap((s) => s.lines).map((l, i) => <Sequence key={`v${i}`} from={l.startFrame} durationInFrames={l.durationInFrames + 3}><Audio src={staticFile(l.audio)} /></Sequence>)}
    {t.watermarkLogo && <Img src={staticFile(t.watermarkLogo)} style={{position: 'absolute', right: 44, bottom: 40, width: 92, height: 92, borderRadius: 99, opacity: 0.55, filter: 'drop-shadow(0 4px 10px #0008)'}} />}
    {t.sfx !== false && t.scenes.filter((s) => vis(s).hero).map((s, i) => <Sequence key={`w${i}`} from={s.startFrame} durationInFrames={30}><Audio src={staticFile('assets/sfx/whoosh.wav')} volume={0.35} /></Sequence>)}
    {t.sfx !== false && t.scenes.flatMap((s, si) => VIDEO_EXT.test(vis(s).src ?? '') ? (vis(s).recording?.actions ?? []).filter((a) => a.at !== undefined).map((a, ai) =>
      <Sequence key={`c${si}-${ai}`} from={s.startFrame + Math.round(phoneTimeMap(s, fps).frameAt(a.at!))} durationInFrames={10}><Audio src={staticFile('assets/sfx/click.wav')} volume={t.sfxVolume ?? 0.6} /></Sequence>) : [])}
  </AbsoluteFill>;
};
