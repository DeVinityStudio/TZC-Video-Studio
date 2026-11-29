import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {rectStyle, type Layout} from './layout';
import {onColor, useTheme} from './theme';
import type {Timeline} from './types';

// Beat titles (Style 2.0): short titles at the top that change with the scene or line
// ("title" on a scene or a line in script.json). Without any beat titles the video title is shown.
export const currentBeat = (t: Timeline, frame: number): {text: string; from: number} => {
  let beat: {text: string; from: number} | null = null;
  for (const s of t.scenes) {
    if (s.startFrame > frame) break;
    if (s.title) beat = {text: s.title, from: s.startFrame};
    for (const l of s.lines) {
      if (l.startFrame > frame) break;
      if (l.title) beat = {text: l.title, from: l.startFrame};
    }
  }
  return beat ?? {text: t.title, from: 0};
};

export const Header: React.FC<{t: Timeline; L: Layout; vertical: boolean}> = ({t, L, vertical}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const theme = useTheme();
  const beat = currentBeat(t, frame);
  const pop = spring({frame: frame - beat.from, fps, config: {damping: 13, mass: 0.6}});
  const light = theme.mode === 'light';
  const fs = vertical ? (beat.text.length > 28 ? 40 : 48) : 34;
  // story scenes have their own location label: no beat title over the picture
  const scene = t.scenes.find((s) => frame >= s.startFrame && frame < s.startFrame + s.durationInFrames);
  const hide = scene?.visual.type === 'story';
  return (
    <>
      <div style={{...rectStyle(L.header), opacity: hide ? 0 : 1, display: 'flex', alignItems: 'center', justifyContent: vertical ? 'center' : 'space-between'}}>
        <div
          key={beat.text}
          style={{
            color: light ? '#fff' : theme.text,
            background: light ? theme.primary : '#00000033',
            fontWeight: 900,
            fontSize: fs,
            padding: vertical ? '14px 34px' : '8px 26px',
            borderRadius: 999,
            textAlign: 'center',
            maxWidth: L.header.w,
            boxShadow: light ? `0 8px 0 ${theme.primary}33` : 'none',
            transform: `scale(${0.85 + 0.15 * pop}) translateY(${(1 - pop) * -12}px)`,
            opacity: pop,
          }}
        >
          {beat.text}
        </div>
        {!vertical && t.watermark && !t.series && <div style={{color: theme.muted, fontWeight: 700, fontSize: 24}}>{t.watermark}</div>}
      </div>
      {t.series && <SeriesChips t={t} L={L} vertical={vertical} />}
    </>
  );
};

// Series branding: handle / brand chip (left) and episode badge (right).
const SeriesChips: React.FC<{t: Timeline; L: Layout; vertical: boolean}> = ({t, L, vertical}) => {
  const theme = useTheme();
  const s = t.series!;
  const fs = vertical ? 26 : 22;
  const chip: React.CSSProperties = {fontWeight: 800, fontSize: fs, padding: '6px 16px', borderRadius: 999};
  return (
    // Horizontal: the beat title sits top-left, so both chips go to the right.
    <div style={{...rectStyle(L.series), display: 'flex', alignItems: 'center', justifyContent: vertical ? 'space-between' : 'flex-end', gap: 12, pointerEvents: 'none'}}>
      <div style={{...chip, background: theme.mode === 'light' ? '#fff' : 'rgba(255,255,255,.12)', color: theme.text, border: `2px solid ${theme.primary}33`}}>
        {[s.brand, s.handle].filter(Boolean).join(' · ') || ' '}
      </div>
      {s.episode !== undefined && <div style={{...chip, background: theme.accent, color: onColor(theme.accent)}}>EP {s.episode}</div>}
    </div>
  );
};

// End card: "Next: ..." with progress dots, during the last seconds of the video.
export const NextCard: React.FC<{t: Timeline; L: Layout; vertical: boolean}> = ({t, L, vertical}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const theme = useTheme();
  const s = t.series;
  if (!s?.next) return null;
  const from = durationInFrames - Math.round(3.6 * fps);
  if (frame < from) return null;
  const a = spring({frame: frame - from, fps, config: {damping: 14}});
  const ep = Number(s.episode);
  const total = s.total ?? (Number.isFinite(ep) ? ep + 1 : 0);
  const w = Math.min(L.panel.w * 0.9, vertical ? 900 : 760);
  return (
    <div style={{position: 'absolute', left: L.panel.x + (L.panel.w - w) / 2, top: L.panel.y + L.panel.h - (vertical ? 210 : 150), width: w, opacity: a, transform: `translateY(${(1 - a) * 60}px)`}}>
      <div style={{background: theme.primary, color: '#fff', borderRadius: 28, padding: vertical ? '22px 34px' : '16px 28px', boxShadow: '0 18px 40px rgba(0,0,0,.25)', fontFamily: 'Inter, Arial, sans-serif'}}>
        <div style={{fontSize: vertical ? 28 : 22, fontWeight: 800, opacity: 0.85, letterSpacing: 2}}>NEXT</div>
        <div style={{fontSize: vertical ? 46 : 36, fontWeight: 900, lineHeight: 1.15}}>{s.next}</div>
        {total > 0 && (
          <div style={{display: 'flex', gap: 10, marginTop: 14}}>
            {Array.from({length: total}).map((_, i) => {
              const done = Number.isFinite(ep) && i < ep;
              const next = Number.isFinite(ep) && i === ep;
              return <div key={i} style={{width: next ? 44 : 18, height: 18, borderRadius: 99, background: done ? theme.accent : next ? '#fff' : 'rgba(255,255,255,.3)', opacity: next ? interpolate(Math.sin(frame / 6), [-1, 1], [0.6, 1]) : 1}} />;
            })}
          </div>
        )}
      </div>
    </div>
  );
};
