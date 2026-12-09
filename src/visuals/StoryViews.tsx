import React from 'react';
import {Img, OffthreadVideo, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {itemCue, itemText, revealFrames} from '../reveal';
import {useTheme} from '../theme';
import {tokenize} from '../markup';
import type {PaperChatMessage, SyncState, TimelineScene, Visual} from '../types';

// Story components: phone with a push notification, desktop window with a sync chip,
// paper lists + chat bubbles, kinetic typography, and the location label of a story scene.
type P = {scene: TimelineScene; w: number; h: number};
const FONT = 'Inter, Arial, sans-serif';
const isVideo = (p?: string) => !!p && /\.(webm|mov|mp4|m4v)$/i.test(p);

const useSpringAt = (at: number, damping = 15, mass = 0.7) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return frame < at ? 0 : spring({frame: frame - at, fps, config: {damping, mass}});
};

const Media: React.FC<{src: string; style?: React.CSSProperties; startFrom?: number}> = ({src, style, startFrom}) =>
  isVideo(src) ? (
    <OffthreadVideo src={staticFile(src)} muted startFrom={startFrom ?? 0} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', ...style}} />
  ) : (
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', ...style}} />
  );

// ---------------- timing helpers (also used for sound effects) ----------------
export const phoneNotifyFrame = (scene: TimelineScene, fps: number) => {
  const v = scene.visual as Extract<Visual, {type: 'phone'}>;
  if (!v.notification) return null;
  return v.cue ? revealFrames(scene, [v.cue], fps)[0] : 14;
};
export const syncStateFrames = (scene: TimelineScene, fps: number) => {
  const v = scene.visual as Extract<Visual, {type: 'desktop-window'}>;
  const states = v.states ?? [];
  if (!states.length) return [];
  const at = revealFrames(scene, states.map((s) => s.cue), fps);
  at[0] = states[0].cue ? at[0] : 0;
  return at;
};
export const shotFrames = (scene: TimelineScene, fps: number) => {
  const v = scene.visual as Extract<Visual, {type: 'desktop-window'}>;
  const shots = v.shots ?? [];
  if (!shots.length) return [];
  const at = revealFrames(scene, shots.map((s) => s.cue), fps);
  at[0] = shots[0].cue ? at[0] : 0;
  return at;
};
export const paperChatFrames =(scene: TimelineScene, fps: number) => {
  const v = scene.visual as Extract<Visual, {type: 'paper-chat'}>;
  const n = v.messages.length;
  const span = Math.max(30, scene.durationInFrames - 30);
  // messages with a cue wait for it; the rest are spread evenly over the scene
  const cued = revealFrames(scene, v.messages.map((m) => m.cue), fps, {useCue: true});
  return v.messages.map((m, i) => (m.cue ? cued[i] : Math.round(20 + (i * span) / Math.max(1, n))));
};

// ---------------- story location label ----------------
export const StoryLabel: React.FC<{label?: string; sub?: string; vertical: boolean}> = ({label, sub, vertical}) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const s = useSpringAt(8, 18);
  const bar = interpolate(frame, [6, 22], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (!label) return null;
  const big = vertical ? 46 : 38;
  return (
    <div style={{position: 'absolute', left: vertical ? 40 : 60, top: vertical ? 230 : 120, fontFamily: FONT, opacity: s, translate: `${(1 - s) * -40}px 0px`}}>
      <div style={{display: 'flex', alignItems: 'stretch', gap: 16}}>
        <div style={{width: 8, borderRadius: 4, background: theme.accent, scale: `1 ${bar}`, transformOrigin: 'top'}} />
        <div>
          <div style={{color: '#FFFFFF', fontSize: big, fontWeight: 900, letterSpacing: 1, textTransform: 'uppercase', textShadow: '0 3px 14px rgba(0,0,0,.55)'}}>{label}</div>
          {sub && <div style={{color: '#E5E7EB', fontSize: big * 0.55, fontWeight: 600, marginTop: 4, textShadow: '0 2px 10px rgba(0,0,0,.6)'}}>{sub}</div>}
        </div>
      </div>
    </div>
  );
};

// ---------------- phone ----------------
const AppIcon: React.FC<{src?: string; size: number}> = ({src, size}) =>
  src ? (
    <div style={{width: size, height: size, borderRadius: size * 0.24, background: '#FFFFFF', overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Img src={staticFile(src)} style={{width: '88%', height: '88%', objectFit: 'contain'}} />
    </div>
  ) : (
    <div style={{width: size, height: size, borderRadius: size * 0.24, background: '#2B3D33', color: '#F6C400', fontWeight: 900, fontSize: size * 0.55, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>E</div>
  );

const NotificationCard: React.FC<{icon?: string; app: string; when: string; title: string; body: string; scale: number; glass?: boolean}> = ({icon, app, when, title, body, scale, glass = true}) => (
  <div style={{background: glass ? 'rgba(245,247,250,.94)' : '#FFFFFF', borderRadius: 26 * scale, padding: `${16 * scale}px ${18 * scale}px`, boxShadow: '0 18px 40px rgba(0,0,0,.35)', fontFamily: FONT, color: '#111827'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 10 * scale, marginBottom: 8 * scale}}>
      <AppIcon src={icon} size={30 * scale} />
      <div style={{fontSize: 17 * scale, fontWeight: 700, color: '#374151', letterSpacing: 0.4}}>{app}</div>
      <div style={{marginLeft: 'auto', fontSize: 15 * scale, color: '#6B7280'}}>{when}</div>
    </div>
    <div style={{fontSize: 21 * scale, fontWeight: 800, lineHeight: 1.2, marginBottom: 4 * scale}}>{title}</div>
    {body.split('\n').map((ln, i) => (
      <div key={i} style={{fontSize: 18 * scale, lineHeight: 1.3, color: i === 0 ? '#1F2937' : '#4B5563', marginTop: i ? 6 * scale : 0, fontStyle: i ? 'italic' : 'normal'}}>{ln}</div>
    ))}
  </div>
);

export const PhoneView: React.FC<P & {v: Extract<Visual, {type: 'phone'}>}> = ({scene, v, w, h}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const notifyAt = phoneNotifyFrame(scene, fps);
  const n = v.notification;
  const drop = useSpringAt(notifyAt ?? 1e9, 13, 0.8);
  const callout = n && (v.layout ?? (w > h ? 'callout' : 'center')) === 'callout';
  const ph = Math.min(h * 0.97, w * (callout ? 0.95 : 1.6));
  const pw = ph * 0.49;
  const s = pw / 400; // scale relative to a 400px wide phone
  // buzz when the notification lands
  const since = notifyAt === null ? -1 : frame - notifyAt;
  const buzz = since >= 0 && since < 14 ? Math.sin(since * 2.4) * 5 * (1 - since / 14) : 0;
  const glow = since >= 0 ? interpolate(since, [0, 6, 40], [0, 1, 0.35], {extrapolateRight: 'clamp'}) : 0;
  const callIn = useSpringAt((notifyAt ?? 1e9) + 10, 16);
  const appName = n?.app ?? v.appName ?? 'E-LIKAS';
  const showStatus = (v as any).statusBar === true; // default off for real recordings/screens
  const showNotch = (v as any).notch === true;
  const screenTop = showStatus ? 40 * s : 0;
  const tap = (v as any).tap as {x: number; y: number; at?: number; label?: string} | undefined;
  const tapAt = tap ? (tap.at ?? 18) : -1;
  const tapIn = tap ? useSpringAt(tapAt, 14, 0.7) : 0;
  const tapPulse = tap ? (frame >= tapAt ? 1 - Math.min(1, (frame - tapAt) / 18) : 0) : 0;
  const focus = (v as any).focus as {x: number; y: number; w: number; h: number; label?: string} | undefined;
  const focusIn = focus ? useSpringAt(10, 16) : 0;
  const phone = (
    <div style={{width: pw, height: ph, borderRadius: 56 * s, background: '#0B0F14', padding: 14 * s, boxShadow: `0 30px 60px rgba(0,0,0,.35), 0 0 ${80 * glow}px rgba(246,196,0,${0.55 * glow})`, rotate: `${buzz * 0.4}deg`, translate: `${buzz}px 0px`, flexShrink: 0, position: 'relative'}}>
      <div style={{width: '100%', height: '100%', borderRadius: 44 * s, overflow: 'hidden', position: 'relative', background: '#F8FAFC'}}>
        {v.src ? (
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, top: screenTop, background: '#F8FAFC'}}>
            <Media src={v.src} startFrom={(v as any).startFrom} />
            {focus && (
              <div style={{position: 'absolute', left: `${focus.x * 100}%`, top: `${focus.y * 100}%`, width: `${focus.w * 100}%`, height: `${focus.h * 100}%`, borderRadius: 14 * s, boxShadow: `0 0 0 999px rgba(0,0,0,${0.45 * focusIn})`, border: `${3 * s}px solid #7FD49A`, opacity: focusIn}}>
                {focus.label && <div style={{position: 'absolute', left: 0, top: -34 * s, background: '#1F7A45', color: '#fff', fontSize: 16 * s, fontWeight: 800, padding: `${5 * s}px ${10 * s}px`, borderRadius: 8 * s, whiteSpace: 'nowrap', fontFamily: FONT}}>{focus.label}</div>}
              </div>
            )}
            {tap && (
              <>
                <div style={{position: 'absolute', left: `${tap.x * 100}%`, top: `${tap.y * 100}%`, width: 36 * s, height: 36 * s, marginLeft: -18 * s, marginTop: -18 * s, borderRadius: 99, border: `${3 * s}px solid #7FD49A`, opacity: tapPulse, transform: `scale(${1 + (1 - tapPulse) * 1.8})`}} />
                <div style={{position: 'absolute', left: `${tap.x * 100}%`, top: `${tap.y * 100}%`, opacity: tapIn, transform: `translate(${(1 - tapIn) * 30 * s}px, ${(1 - tapIn) * -30 * s}px)`}}>
                  <svg width={44 * s} height={44 * s} viewBox="0 0 24 24" style={{filter: 'drop-shadow(0 3px 4px rgba(0,0,0,.5))'}}>
                    <path d="M4 2 L20 12 L12 13.5 L9 21 Z" fill="#fff" stroke="#111" strokeWidth="1.5" strokeLinejoin="round" />
                  </svg>
                </div>
                {tap.label && <div style={{position: 'absolute', left: `${tap.x * 100}%`, top: `calc(${tap.y * 100}% + ${28 * s}px)`, transform: 'translateX(-50%)', background: '#1F7A45', color: '#fff', fontSize: 15 * s, fontWeight: 800, padding: `${5 * s}px ${10 * s}px`, borderRadius: 8 * s, whiteSpace: 'nowrap', fontFamily: FONT, opacity: tapIn}}>{tap.label}</div>}
              </>
            )}
          </div>
        ) : (
          <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 70 * s, fontFamily: FONT, color: '#FFFFFF'}}>
            <div style={{fontSize: 22 * s, fontWeight: 600, opacity: 0.85}}>{v.date ?? 'Sabado, Nobyembre 29'}</div>
            <div style={{fontSize: 104 * s, fontWeight: 300, letterSpacing: -2, lineHeight: 1}}>{v.time ?? '2:14'}</div>
          </div>
        )}
        {/* status bar */}
        {showStatus && <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 40 * s, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: `0 ${28 * s}px`, color: '#FFFFFF', fontSize: 16 * s, fontWeight: 700, fontFamily: FONT, textShadow: '0 1px 3px rgba(0,0,0,.5)'}}>
          <span>{v.time ?? '2:14'}</span>
          <span style={{letterSpacing: 2}}>▮▮▮ ▰</span>
        </div>}
        {/* notch */}
        {showNotch && <div style={{position: 'absolute', top: 12 * s, left: '50%', width: 110 * s, height: 30 * s, marginLeft: -55 * s, borderRadius: 20 * s, background: '#0B0F14'}} />}
        {n && (
          <div style={{position: 'absolute', left: 12 * s, right: 12 * s, top: (v.src ? 50 : 230) * s, translate: `0px ${(1 - drop) * -320 * s}px`, opacity: Math.min(1, drop * 1.4)}}>
            <NotificationCard icon={v.appIcon} app={appName} when={n.when ?? 'now'} title={n.title} body={n.body} scale={s} />
          </div>
        )}
      </div>
    </div>
  );
  if (!callout || !n) return <div style={{width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{phone}</div>;
  // callout: the phone on the left, the same notification big and readable on the right
  const cw = Math.min(w - pw - 80, 720);
  return (
    <div style={{width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 60}}>
      {phone}
      <div style={{width: cw, opacity: callIn, translate: `${(1 - callIn) * 60}px 0px`}}>
        <NotificationCard icon={v.appIcon} app={appName} when={n.when ?? 'now'} title={n.title} body={n.body} scale={cw / 470} glass={false} />
        {v.caption && <div style={{marginTop: 18, color: '#FFFFFF', fontSize: 24, fontWeight: 600, fontFamily: FONT, textShadow: '0 2px 8px rgba(0,0,0,.5)'}}>{v.caption}</div>}
      </div>
    </div>
  );
};

// ---------------- desktop window + sync chip ----------------
const TONES: Record<NonNullable<SyncState['tone']>, {bg: string; fg: string; dot: string}> = {
  warning: {bg: '#FEF3C7', fg: '#92400E', dot: '#D97706'},
  info: {bg: '#DBEAFE', fg: '#1E40AF', dot: '#2563EB'},
  success: {bg: '#DCFCE7', fg: '#166534', dot: '#15803D'},
  neutral: {bg: '#E5E7EB', fg: '#374151', dot: '#6B7280'},
};

const WifiIcon: React.FC<{on: boolean; size: number}> = ({on, size}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={on ? '#FFFFFF' : '#FCA5A5'} strokeWidth={2.2} strokeLinecap="round">
    <path d="M2 8.5a15 15 0 0 1 20 0" opacity={on ? 1 : 0.4} />
    <path d="M5.5 12a10 10 0 0 1 13 0" opacity={on ? 1 : 0.4} />
    <path d="M9 15.5a5 5 0 0 1 6 0" opacity={on ? 1 : 0.4} />
    <circle cx="12" cy="19" r="1.2" fill={on ? '#FFFFFF' : '#FCA5A5'} />
    {!on && <path d="M3 3l18 18" stroke="#F87171" />}
  </svg>
);

export const DesktopWindowView: React.FC<P & {v: Extract<Visual, {type: 'desktop-window'}>}> = ({scene, v, w, h}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const states = v.states ?? [];
  const at = syncStateFrames(scene, fps);
  let cur = -1;
  at.forEach((f, i) => {
    if (frame >= f) cur = i;
  });
  const st = cur >= 0 ? states[cur] : null;
  const pop = cur >= 0 ? spring({frame: frame - at[cur], fps, config: {damping: 11, mass: 0.6}}) : 0;
  const tone = TONES[st?.tone ?? 'neutral'];
  const online = st ? (st.wifi ?? !/^offline/i.test(st.label)) : true;
  const noNet = v.noInternet ? revealFrames(scene, [v.noInternet.cue], fps)[0] : null;
  const netOn = noNet !== null && frame >= noNet ? interpolate(frame - noNet, [0, 10], [0, 1], {extrapolateRight: 'clamp'}) : 0;
  const ww = Math.min(w, h * 1.72);
  const wh = Math.min(h, ww / 1.6);
  const bar = Math.round(wh * 0.065);
  const spin = (frame * 12) % 360;
  return (
    <div style={{width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT}}>
      <div style={{width: ww, height: wh, borderRadius: 14, overflow: 'hidden', background: '#FFFFFF', boxShadow: '0 30px 70px rgba(0,0,0,.35)', border: '1px solid rgba(0,0,0,.25)', display: 'flex', flexDirection: 'column'}}>
        {/* title bar (Windows style) */}
        <div style={{height: bar, background: '#2B3D33', display: 'flex', alignItems: 'center', padding: `0 ${bar * 0.4}px`, gap: bar * 0.3, color: '#FFFFFF', flexShrink: 0}}>
          <div style={{width: bar * 0.5, height: bar * 0.5, borderRadius: 6, background: '#F6C400', color: '#2B3D33', fontWeight: 900, fontSize: bar * 0.34, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>E</div>
          <div style={{fontSize: bar * 0.4, fontWeight: 700}}>{v.title ?? 'E-LIKAS Offline Companion'}</div>
          {v.url && <div style={{marginLeft: bar * 0.4, fontSize: bar * 0.34, background: 'rgba(255,255,255,.14)', padding: `${bar * 0.08}px ${bar * 0.3}px`, borderRadius: 99, opacity: 0.9}}>{v.url}</div>}
          <div style={{marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: bar * 0.5}}>
            {st && <WifiIcon on={online} size={bar * 0.5} />}
            <span style={{fontSize: bar * 0.4, opacity: 0.8, letterSpacing: bar * 0.3}}>— ▢ ✕</span>
          </div>
        </div>
        <div style={{flex: 1, position: 'relative', background: '#F3F5EF'}}>
          {v.src && <Media src={v.src} />}
          {/* real screenshots swapped on cue words (e.g. Offline -> Sending… -> All sent), with a short crossfade */}
          {(v.shots ?? []).map((s, i) => {
            const sa = shotFrames(scene, fps)[i];
            const next = shotFrames(scene, fps)[i + 1];
            const op = Math.min(interpolate(frame, [sa, sa + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), next === undefined ? 1 : interpolate(frame, [next + 8, next + 9], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
            return op > 0 ? <div key={i} style={{position: 'absolute', inset: 0, opacity: op}}><Media src={s.src} /></div> : null;
          })}
          {netOn > 0 && (
            <div style={{position: 'absolute', inset: 0, background: '#F3F4F6', opacity: netOn, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, color: '#374151'}}>
              <WifiIcon on={false} size={wh * 0.14} />
              <div style={{fontSize: wh * 0.06, fontWeight: 800}}>No internet</div>
              <div style={{fontSize: wh * 0.032, color: '#6B7280'}}>Check your connection, then try again.</div>
            </div>
          )}
          {st && (
            <div style={{position: 'absolute', top: wh * 0.035, right: wh * 0.035, display: 'flex', alignItems: 'center', gap: 12, background: tone.bg, color: tone.fg, fontWeight: 800, fontSize: wh * 0.042, padding: `${wh * 0.016}px ${wh * 0.03}px`, borderRadius: 99, border: `3px solid ${tone.dot}`, boxShadow: '0 10px 26px rgba(0,0,0,.18)', scale: `${0.85 + 0.15 * pop}`}}>
              {st.tone === 'info' ? (
                <svg width={wh * 0.036} height={wh * 0.036} viewBox="0 0 20 20" style={{rotate: `${spin}deg`}}>
                  <circle cx="10" cy="10" r="7" fill="none" stroke={tone.dot} strokeWidth="3" strokeDasharray="30 14" />
                </svg>
              ) : st.tone === 'success' ? (
                <span style={{color: tone.dot}}>✓</span>
              ) : (
                <span style={{width: wh * 0.02, height: wh * 0.02, borderRadius: 99, background: tone.dot, display: 'inline-block'}} />
              )}
              {st.label}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ---------------- paper lists + chat bubbles ----------------
const Paper: React.FC<{seed: number; width: number}> = ({seed, width}) => {
  const lines = 9;
  return (
    <div style={{width, height: width * 1.3, background: '#FFFDF5', borderRadius: 6, boxShadow: '0 8px 20px rgba(0,0,0,.25)', padding: width * 0.08, boxSizing: 'border-box', fontFamily: FONT}}>
      <div style={{fontSize: width * 0.065, fontWeight: 800, color: '#374151', letterSpacing: 0.5}}>LISTAHAN NG EVACUEES</div>
      <div style={{height: 2, background: '#9CA3AF', margin: `${width * 0.03}px 0`}} />
      <svg width="100%" height={width * 0.95} viewBox="0 0 100 100" preserveAspectRatio="none">
        {Array.from({length: lines}, (_, k) => {
          const y = 6 + k * 10.5;
          const len = 55 + random(`p${seed}-${k}`) * 40;
          const wav = Array.from({length: 8}, (_, j) => `${(j / 7) * len},${y + Math.sin(j * 1.7 + seed + k) * 1.6}`).join(' ');
          return (
            <g key={k}>
              <line x1="0" x2="100" y1={y + 3} y2={y + 3} stroke="#BFDBFE" strokeWidth="0.6" />
              <polyline points={wav} fill="none" stroke="#1E3A8A" strokeWidth="1.1" strokeLinecap="round" opacity={0.75} />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const ChatBubble: React.FC<{m: PaperChatMessage; at: number; width: number; i: number}> = ({m, at, width, i}) => {
  const s = useSpringAt(at, 14, 0.6);
  const mine = i % 3 === 2; // a few replies from the office side
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: mine ? 'flex-end' : 'flex-start', opacity: s, translate: `0px ${(1 - s) * 30}px`, scale: `${0.9 + 0.1 * s}`}}>
      {m.from && !mine && <div style={{fontSize: width * 0.032, color: '#6B7280', margin: '0 0 4px 12px', fontWeight: 600}}>{m.from}</div>}
      <div style={{maxWidth: width * 0.78, background: mine ? '#2B3D33' : '#E5E7EB', color: mine ? '#FFFFFF' : '#111827', borderRadius: 22, padding: m.photo ? 8 : `${width * 0.022}px ${width * 0.035}px`, fontSize: width * 0.04, lineHeight: 1.3}}>
        {m.photo ? (
          <div style={{width: width * 0.34, height: width * 0.3, borderRadius: 16, overflow: 'hidden', background: '#D1D5DB', display: 'flex', alignItems: 'center', justifyContent: 'center', rotate: `${(random(`r${i}`) - 0.5) * 4}deg`}}>
            <div style={{scale: '0.92', filter: 'blur(0.6px) saturate(0.8)'}}>
              <Paper seed={i} width={width * 0.22} />
            </div>
          </div>
        ) : null}
        {m.text && <div style={{padding: m.photo ? '6px 10px 4px' : 0}}>{m.text}</div>}
      </div>
    </div>
  );
};

export const PaperChatView: React.FC<P & {v: Extract<Visual, {type: 'paper-chat'}>}> = ({scene, v, w, h}) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const vertical = h > w;
  const at = paperChatFrames(scene, fps);
  const nPapers = v.papers ?? 7;
  const span = Math.max(30, scene.durationInFrames - 40);
  const paperW = (vertical ? w * 0.42 : w * 0.2);
  const chatW = vertical ? w * 0.92 : w * 0.46;
  const chatH = vertical ? h * 0.5 : h * 0.92;
  const shown = at.filter((f) => frame >= f).length;
  // keep only the newest bubbles that fit: older ones scroll up
  const visible = vertical ? 4 : 5;
  const first = Math.max(0, shown - visible);
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: vertical ? 30 : 70, fontFamily: FONT}}>
      {/* a growing pile of paper lists */}
      <div style={{position: 'relative', width: paperW * 1.9, height: paperW * 1.6}}>
        {Array.from({length: nPapers}, (_, k) => {
          const pAt = Math.round(6 + (k * span * 0.8) / nPapers);
          const s = frame < pAt ? 0 : spring({frame: frame - pAt, fps, config: {damping: 13, mass: 0.7}});
          const rx = (random(`px${k}`) - 0.5) * paperW * 0.7;
          const ry = (random(`py${k}`) - 0.5) * paperW * 0.2 - k * 3;
          const rot = (random(`pr${k}`) - 0.5) * 26;
          return (
            <div key={k} style={{position: 'absolute', left: paperW * 0.45 + rx, top: ry + paperW * 0.15, opacity: s, rotate: `${rot}deg`, translate: `0px ${(1 - s) * -260}px`}}>
              <Paper seed={k} width={paperW} />
            </div>
          );
        })}
        {v.title && <div style={{position: 'absolute', bottom: -paperW * 0.12, left: 0, right: 0, textAlign: 'center', color: theme.text, fontWeight: 800, fontSize: vertical ? 40 : 30}}>{v.title}</div>}
      </div>
      {/* generic group chat: no brand, no logo */}
      <div style={{width: chatW, height: chatH, background: '#FFFFFF', borderRadius: 28, boxShadow: '0 24px 50px rgba(0,0,0,.25)', overflow: 'hidden', display: 'flex', flexDirection: 'column'}}>
        <div style={{background: '#F3F4F6', padding: `${chatW * 0.03}px ${chatW * 0.045}px`, display: 'flex', alignItems: 'center', gap: 14, borderBottom: '1px solid #E5E7EB'}}>
          <div style={{width: chatW * 0.075, height: chatW * 0.075, borderRadius: 99, background: '#9CA3AF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF', fontWeight: 900, fontSize: chatW * 0.035}}>GC</div>
          <div>
            <div style={{fontWeight: 800, fontSize: chatW * 0.042, color: '#111827'}}>Evacuation Report GC</div>
            <div style={{fontSize: chatW * 0.03, color: '#6B7280'}}>{Math.max(1, shown) * 3 + 21} messages</div>
          </div>
          {shown > 0 && <div style={{marginLeft: 'auto', background: '#DC2626', color: '#FFFFFF', fontWeight: 900, borderRadius: 99, padding: '4px 14px', fontSize: chatW * 0.034}}>{shown * 4 + 7}</div>}
        </div>
        <div style={{flex: 1, padding: chatW * 0.04, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: chatW * 0.025, overflow: 'hidden'}}>
          {v.messages.slice(first, shown).map((m, j) => (
            <ChatBubble key={first + j} m={m} at={at[first + j]} width={chatW} i={first + j} />
          ))}
        </div>
      </div>
    </div>
  );
};

// ---------------- kinetic typography ----------------
export const KineticView: React.FC<P & {v: Extract<Visual, {type: 'kinetic'}>}> = ({scene, v, w, h}) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const vertical = h > w;
  const at = revealFrames(scene, v.lines.map((it) => itemCue(it)), fps);
  const size = vertical ? 92 : 84;
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: size * 0.25, fontFamily: FONT, textAlign: 'center'}}>
      {v.lines.map((it, li) => {
        // punctuation sticks to the word before it
        const words = tokenize(itemText(it)).reduce<{word: string; term: boolean}[]>((acc, t) => {
          if ((t as any).glue && acc.length) acc[acc.length - 1] = {...acc[acc.length - 1], word: acc[acc.length - 1].word + t.word};
          else acc.push({word: t.word, term: t.term});
          return acc;
        }, []);
        return (
          <div key={li} style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `0 ${size * 0.26}px`, fontSize: size, fontWeight: 900, lineHeight: 1.08, letterSpacing: -1}}>
            {words.map((word, k) => {
              const start = at[li] + k * 3;
              const s = frame < start ? 0 : spring({frame: frame - start, fps, config: {damping: 13, mass: 0.55}});
              const accent = word.term;
              return (
                <span key={k} style={{display: 'inline-block', opacity: s, translate: `0px ${(1 - s) * size * 0.6}px`, rotate: `${(1 - s) * 6}deg`, color: accent ? (theme.mode === 'light' ? theme.primary : theme.accent) : theme.text,
                  // highlighter stroke behind a term on light backgrounds (yellow text would be unreadable)
                  backgroundImage: accent && theme.mode === 'light' ? `linear-gradient(transparent 60%, ${theme.accent}CC 60%, ${theme.accent}CC 92%, transparent 92%)` : undefined, padding: accent ? '0 6px' : undefined}}>
                  {word.word}
                </span>
              );
            })}
          </div>
        );
      })}
      {v.sub && (
        <div style={{marginTop: size * 0.2, fontSize: size * 0.36, fontWeight: 600, color: theme.muted, opacity: interpolate(frame, [at[at.length - 1] + 10, at[at.length - 1] + 25], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
          {v.sub.replace(/\*/g, '')}
        </div>
      )}
    </div>
  );
};
