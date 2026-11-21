import React from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {itemCue, itemText, revealFrames} from '../reveal';
import {onColor, useTheme} from '../theme';
import type {Item, TimelineScene, Visual} from '../types';

// Style 2.0 components. Every item appears when it is mentioned (see src/reveal.ts).
type P = {scene: TimelineScene; w: number; h: number};
const FONT = 'Inter, Arial, sans-serif';

const useIn = (at: number, damping = 14) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return frame < at ? 0 : spring({frame: frame - at, fps, config: {damping, mass: 0.6}});
};

const Pop: React.FC<{at: number; children: React.ReactNode; from?: 'up' | 'left' | 'scale'; style?: React.CSSProperties}> = ({at, children, from = 'up', style}) => {
  const s = useIn(at);
  const tf = from === 'left' ? `translateX(${(1 - s) * -50}px)` : from === 'scale' ? `scale(${0.6 + 0.4 * s})` : `translateY(${(1 - s) * 34}px) scale(${0.94 + 0.06 * s})`;
  return <div style={{opacity: s, transform: tf, ...style}}>{children}</div>;
};

const Title: React.FC<{text?: string; size: number}> = ({text, size}) => {
  const theme = useTheme();
  if (!text) return null;
  return (
    <Pop at={0}>
      <div style={{fontSize: size, fontWeight: 900, color: theme.text, textAlign: 'center', lineHeight: 1.1, marginBottom: size * 0.35}}>{text}</div>
    </Pop>
  );
};

const card = (theme: ReturnType<typeof useTheme>): React.CSSProperties => ({
  background: theme.mode === 'light' ? '#FFFFFF' : 'rgba(255,255,255,.10)',
  border: `2px solid ${theme.mode === 'light' ? theme.primary + '1F' : 'rgba(255,255,255,.14)'}`,
  borderRadius: 24,
  boxShadow: theme.mode === 'light' ? '0 10px 28px rgba(30,27,75,.10)' : '0 10px 28px rgba(0,0,0,.25)',
});

const Icon: React.FC<{icon?: string; image?: string; size: number}> = ({icon, image, size}) =>
  image ? <Img src={staticFile(image)} style={{width: size, height: size, objectFit: 'contain', flexShrink: 0}} /> : icon ? <span style={{fontSize: size * 0.82, lineHeight: 1, flexShrink: 0}}>{icon}</span> : null;

const useFps = () => useVideoConfig().fps;
const isSmall = (w: number) => w < 1100;

// ---------------- pros-cons ----------------
export const ProsConsView: React.FC<P & {v: Extract<Visual, {type: 'pros-cons'}>}> = ({scene, v, w, h}) => {
  const theme = useTheme();
  const fps = useFps();
  const small = isSmall(w);
  const all = [...v.pros, ...v.cons];
  const at = revealFrames(scene, all.map((it) => itemCue(it)), fps);
  const col = (items: Item[], offset: number, good: boolean) => (
    <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: small ? 20 : 14}}>
      <Pop at={at[offset] ?? 0}>
        <div style={{alignSelf: 'flex-start', display: 'inline-block', background: good ? theme.good : theme.bad, color: '#fff', fontWeight: 900, fontSize: small ? 46 : 32, padding: '8px 24px', borderRadius: 14, letterSpacing: 2}}>
          {good ? v.prosLabel ?? 'PROS' : v.consLabel ?? 'CONS'}
        </div>
      </Pop>
      {items.map((it, i) => (
        <Pop key={i} at={at[offset + i]} from="left">
          <div style={{...card(theme), display: 'flex', alignItems: 'center', gap: 18, padding: small ? '18px 22px' : '14px 20px'}}>
            <div style={{width: small ? 56 : 40, height: small ? 56 : 40, borderRadius: 99, background: good ? theme.good : theme.bad, color: '#fff', fontWeight: 900, fontSize: small ? 37 : 26, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{good ? '✓' : '✕'}</div>
            <div style={{fontSize: small ? 46 : 32, fontWeight: 700, color: theme.text, lineHeight: 1.2}}>{itemText(it)}</div>
          </div>
        </Pop>
      ))}
    </div>
  );
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: small ? '0 20px' : '0 40px', fontFamily: FONT}}>
      <Title text={v.title} size={small ? 73 : 50} />
      <div style={{display: 'flex', flexDirection: small ? 'column' : 'row', gap: small ? 37 : 36}}>
        {col(v.pros, 0, true)}
        {col(v.cons, v.pros.length, false)}
      </div>
    </div>
  );
};

// ---------------- ranking ----------------
export const RankingView: React.FC<P & {v: Extract<Visual, {type: 'ranking'}>}> = ({scene, v, w, h}) => {
  const theme = useTheme();
  const fps = useFps();
  const small = isSmall(w);
  const at = revealFrames(scene, v.items.map((it) => itemCue(it)), fps);
  const n = v.items.length;
  const rowH = Math.min(small ? 183 : 110, (h - (v.title ? 140 : 40)) / n - 14);
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: small ? '0 20px' : '0 60px', gap: 14, fontFamily: FONT}}>
      <Title text={v.title} size={small ? 73 : 50} />
      {v.items.map((it, i) => (
        <Pop key={i} at={at[i]} from="left">
          <div style={{...card(theme), height: rowH, display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px'}}>
            <div style={{width: rowH * 0.62, height: rowH * 0.62, borderRadius: 99, background: i === 0 ? theme.accent : theme.primary, color: i === 0 ? onColor(theme.accent) : '#fff', fontWeight: 900, fontSize: rowH * 0.3, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>#{i + 1}</div>
            <Icon icon={it.icon} image={it.image} size={rowH * 0.56} />
            <div style={{display: 'flex', flexDirection: 'column', minWidth: 0}}>
              <div style={{fontSize: Math.min(small ? 54 : 38, rowH * 0.36), fontWeight: 900, color: theme.text, lineHeight: 1.1}}>{it.name}</div>
              {it.note && <div style={{fontSize: Math.min(small ? 37 : 26, rowH * 0.24), color: theme.muted, fontWeight: 600, marginTop: 4}}>{it.note}</div>}
            </div>
          </div>
        </Pop>
      ))}
    </div>
  );
};

// ---------------- chips ----------------
export const ChipsView: React.FC<P & {v: Extract<Visual, {type: 'chips'}>}> = ({scene, v, w, h}) => {
  const theme = useTheme();
  const fps = useFps();
  const small = isSmall(w);
  const at = revealFrames(scene, v.chips.map((it) => itemCue(it)), fps, {gap: 6});
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '0 30px', fontFamily: FONT}}>
      <Title text={v.title} size={small ? 73 : 50} />
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: small ? 22 : 16, maxWidth: w * 0.95}}>
        {v.chips.map((it, i) => (
          <Pop key={i} at={at[i]} from="scale">
            <div style={{display: 'flex', alignItems: 'center', gap: 10, background: i % 3 === 0 ? theme.primary : theme.mode === 'light' ? '#FFFFFF' : 'rgba(255,255,255,.12)', color: i % 3 === 0 ? '#fff' : theme.text, border: `3px solid ${theme.primary}`, borderRadius: 999, padding: small ? '14px 30px' : '10px 24px', fontSize: small ? 49 : 34, fontWeight: 800}}>
              {typeof it !== 'string' && it.icon && <span>{it.icon}</span>}
              {itemText(it)}
            </div>
          </Pop>
        ))}
      </div>
    </div>
  );
};

// ---------------- comparison ----------------
export const ComparisonView: React.FC<P & {v: Extract<Visual, {type: 'comparison'}>}> = ({scene, v, w, h}) => {
  const theme = useTheme();
  const fps = useFps();
  const small = isSmall(w);
  const at = revealFrames(scene, v.rows.map((r) => itemCue(r)), fps);
  const cols = v.columns.length;
  const fs = small ? (cols > 2 ? 38 : 46) : 30;
  const labelW = small ? 0.3 : 0.26;
  const cellW = (1 - labelW) / cols;
  const hl = v.highlight;
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: small ? '0 14px' : '0 40px', fontFamily: FONT}}>
      <Title text={v.title} size={small ? 71 : 50} />
      <div style={{...card(theme), overflow: 'hidden', padding: 0}}>
        <Pop at={0}>
          <div style={{display: 'flex', background: theme.primary, color: '#fff', fontWeight: 900, fontSize: fs}}>
            <div style={{width: `${labelW * 100}%`, padding: '18px 18px'}} />
            {v.columns.map((c, i) => (
              <div key={i} style={{width: `${cellW * 100}%`, padding: '18px 12px', textAlign: 'center', background: hl === i ? theme.accent : undefined, color: hl === i ? onColor(theme.accent) : '#fff'}}>{c}</div>
            ))}
          </div>
        </Pop>
        {v.rows.map((r, i) => (
          <Pop key={i} at={at[i]} from="left">
            <div style={{display: 'flex', alignItems: 'stretch', borderTop: `2px solid ${theme.primary}18`, fontSize: fs, color: theme.text}}>
              <div style={{width: `${labelW * 100}%`, padding: '18px 18px', fontWeight: 900, background: theme.primary + '0D'}}>{r.label}</div>
              {r.values.map((val, j) => (
                <div key={j} style={{width: `${cellW * 100}%`, padding: '18px 12px', textAlign: 'center', fontWeight: 700, background: hl === j ? theme.accent + '33' : undefined}}>{val}</div>
              ))}
            </div>
          </Pop>
        ))}
      </div>
    </div>
  );
};

// ---------------- checklist ----------------
export const ChecklistView: React.FC<P & {v: Extract<Visual, {type: 'checklist'}>}> = ({scene, v, w, h}) => {
  const theme = useTheme();
  const fps = useFps();
  const frame = useCurrentFrame();
  const small = isSmall(w);
  const at = revealFrames(scene, v.items.map((it) => itemCue(it)), fps);
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: small ? '0 26px' : '0 70px', gap: small ? 22 : 14, fontFamily: FONT}}>
      <Title text={v.title} size={small ? 73 : 50} />
      {v.items.map((it, i) => {
        const check = frame < at[i] + 10 ? 0 : spring({frame: frame - at[i] - 10, fps, config: {damping: 12}});
        return (
          <Pop key={i} at={at[i]} from="left">
            <div style={{...card(theme), display: 'flex', alignItems: 'center', gap: 22, padding: small ? '20px 24px' : '14px 22px'}}>
              <div style={{width: small ? 68 : 46, height: small ? 68 : 46, borderRadius: 14, border: `4px solid ${theme.good}`, background: check > 0.5 ? theme.good : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
                <svg viewBox="0 0 24 24" width="80%" height="80%">
                  <path d="M4 12.5 L10 18 L20 6" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="30" strokeDashoffset={30 * (1 - check)} />
                </svg>
              </div>
              <div style={{fontSize: small ? 49 : 34, fontWeight: 700, color: theme.text, lineHeight: 1.2}}>{itemText(it)}</div>
            </div>
          </Pop>
        );
      })}
    </div>
  );
};

// ---------------- timeline ----------------
export const TimelineView: React.FC<P & {v: Extract<Visual, {type: 'timeline'}>}> = ({scene, v, w, h}) => {
  const theme = useTheme();
  const fps = useFps();
  const frame = useCurrentFrame();
  const small = isSmall(w);
  const at = revealFrames(scene, v.nodes.map((n) => itemCue(n)), fps);
  const n = v.nodes.length;
  const last = at[n - 1] ?? 0;
  const grow = interpolate(frame, [0, last + 12], [0, 1], {extrapolateRight: 'clamp'});
  if (small) {
    // vertical line, nodes stacked
    const rowH = Math.min(210, (h - (v.title ? 170 : 40)) / n);
    return (
      <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 40px', fontFamily: FONT}}>
        <Title text={v.title} size={72} />
        <div style={{position: 'relative'}}>
          <div style={{position: 'absolute', left: 30, top: rowH * 0.25, width: 8, height: (n - 1) * rowH * grow, background: theme.primary, borderRadius: 4}} />
          {v.nodes.map((node, i) => (
            <Pop key={i} at={at[i]} from="left">
              <div style={{height: rowH, display: 'flex', alignItems: 'flex-start', gap: 30}}>
                <div style={{width: 68, height: 68, borderRadius: 99, background: theme.accent, border: `8px solid ${theme.primary}`, flexShrink: 0, boxSizing: 'border-box'}} />
                <div>
                  <div style={{fontSize: 56, fontWeight: 900, color: theme.primary}}>{node.label}</div>
                  {node.text && <div style={{fontSize: 40, fontWeight: 600, color: theme.text, marginTop: 4}}>{node.text}</div>}
                </div>
              </div>
            </Pop>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 40px', fontFamily: FONT}}>
      <Title text={v.title} size={50} />
      <div style={{position: 'relative', display: 'flex', justifyContent: 'space-between'}}>
        <div style={{position: 'absolute', top: 30, left: `${50 / n}%`, height: 8, width: `${(100 - 100 / n) * grow}%`, background: theme.primary, borderRadius: 4}} />
        {v.nodes.map((node, i) => (
          <div key={i} style={{width: `${100 / n}%`, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
            <Pop at={at[i]} from="scale">
              <div style={{width: 68, height: 68, borderRadius: 99, background: theme.accent, border: `8px solid ${theme.primary}`, boxSizing: 'border-box'}} />
            </Pop>
            <Pop at={at[i]}>
              <div style={{fontSize: 34, fontWeight: 900, color: theme.primary, marginTop: 16}}>{node.label}</div>
              {node.text && <div style={{fontSize: 26, fontWeight: 600, color: theme.text, marginTop: 6, padding: '0 8px'}}>{node.text}</div>}
            </Pop>
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------------- bar-chart ----------------
export const BarChartView: React.FC<P & {v: Extract<Visual, {type: 'bar-chart'}>}> = ({scene, v, w, h}) => {
  const theme = useTheme();
  const fps = useFps();
  const frame = useCurrentFrame();
  const small = isSmall(w);
  const at = revealFrames(scene, v.bars.map((b) => itemCue(b)), fps);
  const max = v.max ?? Math.max(...v.bars.map((b) => b.value), 1);
  const n = v.bars.length;
  const rowH = Math.min(small ? 159 : 100, (h - (v.title ? 150 : 40)) / n);
  const labelW = small ? 317 : 240;
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: small ? '0 24px' : '0 60px', fontFamily: FONT}}>
      <Title text={v.title} size={small ? 71 : 50} />
      {v.bars.map((b, i) => {
        const g = frame < at[i] ? 0 : spring({frame: frame - at[i], fps, config: {damping: 18, mass: 0.9}});
        const pct = (b.value / max) * g;
        return (
          <div key={i} style={{height: rowH, display: 'flex', alignItems: 'center', gap: 18, opacity: Math.min(1, g * 3)}}>
            <div style={{width: labelW, flexShrink: 0, textAlign: 'right', fontSize: small ? 44 : 30, fontWeight: 800, color: theme.text}}>{b.label}</div>
            <div style={{flex: 1, height: rowH * 0.58, background: theme.primary + '14', borderRadius: 14, position: 'relative'}}>
              <div style={{width: `${pct * 100}%`, height: '100%', borderRadius: 14, background: b.color ?? (i === 0 ? theme.accent : theme.primary)}} />
            </div>
            <div style={{width: small ? 171 : 120, fontSize: small ? 46 : 32, fontWeight: 900, color: theme.text}}>
              {b.display ?? `${Math.round(b.value * g)}${v.unit ?? ''}`}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ---------------- strike: ~~from~~ → to ----------------
export const StrikeView: React.FC<P & {v: Extract<Visual, {type: 'strike'}>}> = ({scene, v, w, h}) => {
  const theme = useTheme();
  const fps = useFps();
  const frame = useCurrentFrame();
  const small = isSmall(w);
  const [strikeAt] = revealFrames(scene, [v.cue ?? v.from], fps);
  const s = frame < strikeAt + 6 ? 0 : spring({frame: frame - strikeAt - 6, fps, config: {damping: 16}});
  const swapAt = strikeAt + 20;
  const fs = small ? 117 : 92;
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, textAlign: 'center', gap: 20, padding: '0 30px'}}>
      <Title text={v.title} size={small ? 66 : 46} />
      {v.before && <Pop at={0}><div style={{fontSize: fs * 0.55, fontWeight: 800, color: theme.muted}}>{v.before}</div></Pop>}
      <Pop at={0}>
        <div style={{position: 'relative', display: 'inline-block', fontSize: fs, fontWeight: 900, color: s > 0.5 ? theme.muted : theme.text}}>
          {v.from}
          <div style={{position: 'absolute', left: -10, top: '52%', height: fs * 0.11, width: `calc(${s * 100}% + ${20 * s}px)`, background: theme.bad, borderRadius: 8, transform: 'rotate(-4deg)'}} />
        </div>
      </Pop>
      <Pop at={swapAt} from="scale">
        <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
          <span style={{fontSize: fs * 0.6, color: theme.primary, fontWeight: 900}}>→</span>
          <span style={{fontSize: fs, fontWeight: 900, color: onColor(theme.accent), background: theme.accent, padding: '4px 30px', borderRadius: 22}}>{v.to}</span>
        </div>
      </Pop>
      {v.after && <Pop at={swapAt + 6}><div style={{fontSize: fs * 0.5, fontWeight: 800, color: theme.text}}>{v.after}</div></Pop>}
    </div>
  );
};

// ---------------- cta-button ----------------
export const CtaButtonView: React.FC<P & {v: Extract<Visual, {type: 'cta-button'}>}> = ({scene, v, w, h}) => {
  const theme = useTheme();
  const fps = useFps();
  const frame = useCurrentFrame();
  const small = isSmall(w);
  const [at] = v.cue ? revealFrames(scene, [v.cue], fps) : [0];
  const a = frame < at ? 0 : spring({frame: frame - at, fps, config: {damping: 10, mass: 0.7}});
  const pulse = 1 + Math.sin((frame - at) / 6) * 0.03 * a;
  const tap = (frame - at) % 45;
  const tapS = tap < 8 ? 0.92 : 1;
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34, fontFamily: FONT}}>
      <div style={{position: 'relative', transform: `scale(${a * pulse * tapS})`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22, background: theme.primary, color: '#fff', fontWeight: 900, fontSize: small ? 95 : 70, padding: small ? '34px 64px' : '28px 56px', borderRadius: 999, boxShadow: `0 16px 0 ${theme.primary}66, 0 0 0 ${10 + Math.sin(frame / 7) * 8}px ${theme.accent}55`}}>
          {v.icon && <span>{v.icon}</span>}
          {v.label}
        </div>
        <div style={{position: 'absolute', right: -40, bottom: -70, fontSize: small ? 134 : 96, transform: `translateY(${tap < 8 ? -6 : 0}px) rotate(-18deg)`, opacity: a}}>👆</div>
      </div>
      {v.sub && <Pop at={at + 10}><div style={{fontSize: small ? 54 : 38, fontWeight: 800, color: theme.text, textAlign: 'center'}}>{v.sub}</div></Pop>}
    </div>
  );
};

// ---------------- terminal (typing, cursor, highlight) ----------------
export const TerminalView: React.FC<P & {v: Extract<Visual, {type: 'terminal'}>}> = ({scene, v, w, h}) => {
  const theme = useTheme();
  const fps = useFps();
  const frame = useCurrentFrame();
  const small = isSmall(w);
  const prompt = v.prompt ?? 'PS C:\\studio> ';
  const cued = revealFrames(scene, v.lines.map((l) => l.cue), fps, {useCue: true});
  // a line starts at its cue (if it has one), but never before the previous line finished typing
  const speed = 1.4; // characters per frame
  const starts: number[] = [];
  let free = 8;
  v.lines.forEach((l, i) => {
    const start = Math.max(l.cue ? cued[i] : free, free);
    starts.push(start);
    free = start + (l.cmd ? Math.ceil(l.cmd.length / speed) + 10 : 4);
  });
  const fs = small ? 41 : 30;
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', fontFamily: FONT}}>
      {v.title && <div style={{fontSize: small ? 63 : 44, fontWeight: 900, color: theme.text, marginBottom: 22}}>{v.title}</div>}
      <div style={{width: w * 0.96, background: '#0C0C14', borderRadius: 20, overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,.35)', border: '1px solid #2A2A3A'}}>
        <div style={{height: 50, background: '#1B1B28', display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px'}}>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
            <div key={c} style={{width: 14, height: 14, borderRadius: 7, background: c}} />
          ))}
          <div style={{marginLeft: 14, color: '#A9A9C2', fontSize: 20, fontFamily: 'Consolas, monospace'}}>Terminal</div>
        </div>
        <div style={{padding: '26px 28px', fontFamily: '"JetBrains Mono", Consolas, monospace', fontSize: fs, lineHeight: 1.6, minHeight: h * 0.35}}>
          {v.lines.map((l, i) => {
            if (frame < starts[i]) return null;
            if (l.out !== undefined && !l.cmd) return <div key={i} style={{color: '#9CA3AF', whiteSpace: 'pre-wrap'}}>{l.out}</div>;
            const cmd = l.cmd ?? '';
            const shown = Math.min(cmd.length, Math.floor((frame - starts[i]) * speed));
            const typed = cmd.slice(0, shown);
            const done = shown >= cmd.length;
            const typing = !done || i === v.lines.length - 1 || frame < (starts[i + 1] ?? Infinity);
            const hi = l.highlight && done ? cmd.indexOf(l.highlight) : -1;
            const hs = hi >= 0 ? spring({frame: frame - (starts[i] + Math.ceil(cmd.length / speed)), fps, config: {damping: 14}}) : 0;
            const cursor = typing && frame % 16 < 9 && (i === v.lines.length - 1 || frame < (starts[i + 1] ?? Infinity));
            return (
              <div key={i} style={{whiteSpace: 'pre-wrap', wordBreak: 'break-all'}}>
                <span style={{color: '#7EE787'}}>{prompt}</span>
                {hi >= 0 ? (
                  <span style={{color: '#E6EDF3'}}>
                    {cmd.slice(0, hi)}
                    <span style={{background: `rgba(255, 212, 59, ${0.9 * hs})`, color: hs > 0.5 ? '#111' : '#E6EDF3', borderRadius: 6, padding: '0 4px', boxShadow: hs > 0.5 ? `0 0 0 3px ${theme.accent}` : 'none'}}>{l.highlight}</span>
                    {cmd.slice(hi + (l.highlight?.length ?? 0))}
                  </span>
                ) : (
                  <span style={{color: '#E6EDF3'}}>{typed}</span>
                )}
                {cursor && <span style={{background: '#E6EDF3', marginLeft: 2}}>&nbsp;</span>}
                {l.out && done && <div style={{color: '#9CA3AF'}}>{l.out}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const STYLE2_TYPES = ['pros-cons', 'ranking', 'chips', 'comparison', 'checklist', 'timeline', 'bar-chart', 'strike', 'cta-button', 'terminal'] as const;

export const Style2View: React.FC<P> = ({scene, w, h}) => {
  const v = scene.visual as any;
  switch (v.type) {
    case 'pros-cons':
      return <ProsConsView scene={scene} v={v} w={w} h={h} />;
    case 'ranking':
      return <RankingView scene={scene} v={v} w={w} h={h} />;
    case 'chips':
      return <ChipsView scene={scene} v={v} w={w} h={h} />;
    case 'comparison':
      return <ComparisonView scene={scene} v={v} w={w} h={h} />;
    case 'checklist':
      return <ChecklistView scene={scene} v={v} w={w} h={h} />;
    case 'timeline':
      return <TimelineView scene={scene} v={v} w={w} h={h} />;
    case 'bar-chart':
      return <BarChartView scene={scene} v={v} w={w} h={h} />;
    case 'strike':
      return <StrikeView scene={scene} v={v} w={w} h={h} />;
    case 'cta-button':
      return <CtaButtonView scene={scene} v={v} w={w} h={h} />;
    case 'terminal':
      return <TerminalView scene={scene} v={v} w={w} h={h} />;
    default:
      return null;
  }
};
