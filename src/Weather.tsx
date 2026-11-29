import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import type {TimelineScene, Weather} from './types';

// Weather overlay for story scenes: rain (with wind), lightning flashes and a "No signal" icon.
// Rain uses the ABSOLUTE frame so it never jumps between scenes; intensity eases from the scene before.

const EASE = 24; // frames to ease rain/wind/dark from the previous scene's values

const lerpWeather = (scenes: TimelineScene[], frame: number) => {
  const i = scenes.findIndex((s) => frame >= s.startFrame && frame < s.startFrame + s.durationInFrames);
  if (i < 0) return {rain: 0, wind: 0, dark: 0, scene: null as TimelineScene | null, index: -1};
  const s = scenes[i];
  const cur = s.weather ?? {};
  const prev = i > 0 ? scenes[i - 1].weather ?? {} : {};
  const t = interpolate(frame - s.startFrame, [0, EASE], [0, 1], {extrapolateRight: 'clamp'});
  const mix = (a = 0, b = 0) => a + (b - a) * t;
  return {rain: mix(prev.rain, cur.rain), wind: mix(prev.wind, cur.wind), dark: mix(prev.dark, cur.dark), scene: s, index: i};
};

// Frames (relative to the scene) where lightning strikes: true = 2 strikes, a number = that many.
export const lightningFrames = (scene: TimelineScene): number[] => {
  const w = scene.weather;
  if (!w?.lightning) return [];
  const n = w.lightning === true ? 2 : Math.max(0, Math.round(w.lightning));
  const d = scene.durationInFrames;
  return Array.from({length: n}, (_, k) => Math.round(18 + (k * (d - 40)) / Math.max(1, n)) + Math.round(random(`ln${scene.startFrame}-${k}`) * 14));
};

const Rain: React.FC<{amount: number; wind: number; width: number; height: number}> = ({amount, wind, width, height}) => {
  const frame = useCurrentFrame();
  if (amount <= 0.01) return null;
  const count = Math.round(260 * amount);
  const slant = 0.18 + wind * 0.55; // horizontal px per vertical px
  const gust = noise2D('gust', frame / 90, 0) * wind * 0.25;
  const drops: React.ReactNode[] = [];
  for (let k = 0; k < count; k++) {
    const speed = 38 + random(`s${k}`) * 26;
    const len = 26 + random(`l${k}`) * 34;
    const span = height + 200;
    const y = ((random(`y${k}`) * span + frame * speed) % span) - 100;
    const x0 = random(`x${k}`) * (width + 600) - 300;
    const x = x0 + (y + 100) * (slant + gust) - 200 * (slant + gust);
    const depth = random(`d${k}`); // far drops are thinner and fainter
    drops.push(
      <line key={k} x1={x} y1={y} x2={x - len * (slant + gust)} y2={y - len} stroke="#DCE9F3" strokeOpacity={0.18 + depth * 0.35} strokeWidth={1 + depth * 1.6} strokeLinecap="round" />,
    );
  }
  return (
    <svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
      {drops}
    </svg>
  );
};

// Darkening + rain + wind-driven mist. Goes under the panel (above the background image).
export const WeatherLayer: React.FC<{scenes: TimelineScene[]; width: number; height: number}> = ({scenes, width, height}) => {
  const frame = useCurrentFrame();
  const {rain, wind, dark} = lerpWeather(scenes, frame);
  if (rain <= 0.01 && dark <= 0.01) return null;
  const mist = noise2D('mist', frame / 120, 1) * 0.5 + 0.5;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(8,20,40,${0.25 * dark + 0.15 * rain}) 0%, rgba(8,20,40,${0.5 * dark + 0.2 * rain}) 100%)`}} />
      <AbsoluteFill style={{opacity: rain * 0.35 * (0.6 + mist * 0.4), background: `linear-gradient(${100 + wind * 30}deg, transparent 20%, rgba(220,233,243,.22) 50%, transparent 80%)`, translate: `${(frame * (2 + wind * 6)) % width - width / 2}px 0px`}} />
      <Rain amount={rain} wind={wind} width={width} height={height} />
    </AbsoluteFill>
  );
};

// Lightning: a white flash + a jagged bolt for a few frames. Goes on top of everything but the captions.
export const LightningLayer: React.FC<{scenes: TimelineScene[]; width: number; height: number}> = ({scenes, width, height}) => {
  const frame = useCurrentFrame();
  let flash = 0;
  let bolt: {seed: string; x: number} | null = null;
  for (const s of scenes) {
    if (frame < s.startFrame || frame >= s.startFrame + s.durationInFrames + 10) continue;
    for (const at of lightningFrames(s)) {
      const d = frame - (s.startFrame + at);
      if (d < 0 || d > 10) continue;
      // double flicker: bright, dip, bright, fade
      const f = d <= 1 ? 1 : d === 2 ? 0.35 : d <= 4 ? 0.85 : interpolate(d, [4, 10], [0.6, 0]);
      if (f > flash) {
        flash = f;
        bolt = d <= 4 ? {seed: `b${s.startFrame}-${at}`, x: width * (0.2 + random(`bx${s.startFrame}-${at}`) * 0.6)} : bolt;
      }
    }
  }
  if (flash <= 0) return null;
  let path = '';
  if (bolt) {
    let x = bolt.x;
    let y = -10;
    path = `M ${x} ${y}`;
    for (let k = 0; k < 9; k++) {
      x += (random(`${bolt.seed}x${k}`) - 0.5) * 120;
      y += height * 0.06 + random(`${bolt.seed}y${k}`) * height * 0.03;
      path += ` L ${x} ${y}`;
    }
  }
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: `rgba(235,242,255,${flash * 0.55})`}} />
      {bolt && (
        <svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
          <path d={path} fill="none" stroke="#FFFFFF" strokeWidth={14} strokeOpacity={0.35 * flash} strokeLinejoin="round" />
          <path d={path} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeOpacity={flash} strokeLinejoin="round" />
        </svg>
      )}
    </AbsoluteFill>
  );
};

// "No signal" icon (top-right): bars fade one by one ('fade'), stay off ('none'), come back ('back').
export const SignalIcon: React.FC<{scene: TimelineScene; size: number}> = ({scene, size}) => {
  const frame = useCurrentFrame(); // local to the scene's Sequence
  const mode = scene.weather?.signal;
  if (!mode) return null;
  const d = scene.durationInFrames;
  const bars = [0, 1, 2, 3].map((k) => {
    if (mode === 'full') return 1;
    if (mode === 'none') return 0;
    if (mode === 'fade') {
      const at = d * 0.12 + k * 0; // all start together, top bar goes first
      const order = 3 - k;
      const start = at + order * Math.min(26, d * 0.12);
      return interpolate(frame, [start, start + 10], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    }
    const start = 10 + k * 8; // back
    return interpolate(frame, [start, start + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  });
  const lost = bars.every((b) => b < 0.05);
  const appear = interpolate(frame, [0, 10], [0, 1], {extrapolateRight: 'clamp'});
  const bw = size * 0.16;
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: size * 0.22, opacity: appear, background: 'rgba(10,20,30,.62)', padding: `${size * 0.16}px ${size * 0.3}px`, borderRadius: size * 0.3, border: '2px solid rgba(255,255,255,.18)'}}>
      <svg width={size} height={size} viewBox="0 0 100 100">
        {[0, 1, 2, 3].map((k) => (
          <rect key={k} x={6 + k * 24} y={78 - (k + 1) * 18} width={bw / size * 100} height={(k + 1) * 18 + 4} rx={4} fill="#FFFFFF" fillOpacity={0.18 + bars[k] * 0.82} />
        ))}
        {lost && <path d="M 18 18 L 86 86 M 86 18 L 18 86" stroke="#F87171" strokeWidth={10} strokeLinecap="round" />}
      </svg>
      <div style={{color: lost ? '#FCA5A5' : '#FFFFFF', fontWeight: 800, fontSize: size * 0.42, fontFamily: 'Inter, Arial, sans-serif', letterSpacing: 0.5, whiteSpace: 'nowrap'}}>{lost ? 'No signal' : mode === 'back' ? 'Online' : 'Signal'}</div>
    </div>
  );
};
