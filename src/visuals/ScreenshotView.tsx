import React from 'react';
import {Img, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Highlight, TimelineLine, Visual} from '../types';
import {BrowserFrame, CHROME_H} from './Frame';

type Props = {
  visual: Extract<Visual, {type: 'screenshot'} | {type: 'video'}> & {size?: {w: number; h: number}; url?: string};
  w: number;
  h: number;
  lines: TimelineLine[];
  sceneStart: number;
  accent: string;
};

// Fit media of size (mw,mh) into a browser frame within (w,h).
const fit = (mw: number, mh: number, w: number, h: number) => {
  const s = Math.min(w / mw, (h - CHROME_H) / mh);
  return {fw: Math.round(mw * s), fh: Math.round(mh * s) + CHROME_H};
};

export const ScreenshotView: React.FC<Props> = ({visual, w, h, lines, sceneStart, accent}) => {
  const frame = useCurrentFrame(); // local to scene
  const {fps} = useVideoConfig();
  const size = visual.size ?? {w: 1600, h: 1000};
  const {fw, fh} = fit(size.w, size.h, w, h - (visual.caption ? 56 : 0));
  const innerH = fh - CHROME_H;

  // which line is active → its highlight (or the scene highlight)
  const abs = frame + sceneStart;
  const activeIdx = Math.max(0, lines.findIndex((l) => abs >= l.startFrame && abs < l.startFrame + l.durationInFrames));
  const sceneHl = visual.highlight;
  const hlFor = (i: number): Highlight | undefined => (i < 0 ? sceneHl : lines[i]?.highlight ?? sceneHl);
  const hl = hlFor(activeIdx);
  const prevHl = hlFor(activeIdx - 1);
  const lineStart = lines[activeIdx] ? lines[activeIdx].startFrame - sceneStart : 0;
  const hlIn = spring({frame: frame - (activeIdx === 0 ? 0 : lineStart), fps, config: {damping: 18}});
  const zoomLevel = visual.zoom ?? 1;

  // Pan & zoom so the highlight sits near the centre, clamped so the image always fills the frame.
  const camFor = (h?: Highlight) => {
    if (!h || zoomLevel <= 1) return {z: 1, tx: 0, ty: 0};
    const z = Math.max(1, Math.min(zoomLevel, 0.86 / h.w, 0.8 / h.h)); // keep the whole highlight (and label) in view
    const cx = (h.x + h.w / 2) * fw * z;
    const cy = (h.y + h.h / 2) * innerH * z;
    const clamp = (v: number, min: number) => Math.min(0, Math.max(min, v));
    return {z, tx: clamp(fw / 2 - cx, fw - fw * z), ty: clamp(innerH / 2 - cy, innerH - innerH * z)};
  };
  const a = camFor(activeIdx === 0 ? undefined : prevHl);
  const b = camFor(hl);
  const mix = (p: number, q: number) => p + (q - p) * hlIn;
  const cam = {z: mix(a.z, b.z), tx: mix(a.tx, b.tx), ty: mix(a.ty, b.ty)};
  const zoom = cam.z;
  const changed = JSON.stringify(prevHl) !== JSON.stringify(hl) || activeIdx === 0;
  const boxIn = changed ? hlIn : 1;

  const media =
    visual.type === 'screenshot' ? (
      <Img src={staticFile(visual.src)} style={{width: '100%', height: '100%', objectFit: 'fill'}} />
    ) : (
      <OffthreadVideo src={staticFile(visual.src)} muted={visual.muted ?? true} startFrom={visual.startFrom ?? 0} style={{width: '100%', height: '100%'}} />
    );

  const pulse = 1 + Math.sin(frame / 6) * 0.015;
  const showCursor = visual.type === 'screenshot' && visual.cursor !== false && hl;
  const pt = (h?: Highlight) => (h ? {x: (h.x + h.w / 2) * fw, y: (h.y + h.h / 2) * innerH} : {x: fw * 0.5, y: innerH * 0.95});
  const p0 = pt(activeIdx === 0 ? undefined : prevHl);
  const p1 = pt(hl);
  const curX = mix(p0.x, p1.x) * zoom + cam.tx;
  const curY = mix(p0.y, p1.y) * zoom + cam.ty;

  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14}}>
      <BrowserFrame w={fw} h={fh} url={visual.url}>
        <div style={{position: 'absolute', inset: 0, transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${zoom})`, transformOrigin: '0 0'}}>
          {media}
          {hl && (
            <>
              {/* dim everything except the highlight */}
              <div
                style={{
                  position: 'absolute',
                  left: `${hl.x * 100}%`,
                  top: `${hl.y * 100}%`,
                  width: `${hl.w * 100}%`,
                  height: `${hl.h * 100}%`,
                  borderRadius: 12,
                  boxShadow: `0 0 0 9999px rgba(10,12,30,${0.45 * boxIn})`,
                  outline: `${5 / zoom}px solid ${accent}`,
                  outlineOffset: 4,
                  opacity: boxIn,
                  transform: `scale(${pulse})`,
                }}
              />
              {hl.label && (
                <div
                  style={{
                    position: 'absolute',
                    ...(hl.x + hl.w > 0.75 ? {right: `${(1 - hl.x - hl.w) * 100}%`} : {left: `${hl.x * 100}%`}),
                    ...(hl.y + hl.h > 0.85 ? {bottom: `calc(${(1 - hl.y) * 100}% + 14px)`} : {top: `calc(${(hl.y + hl.h) * 100}% + 14px)`}),
                    background: accent,
                    color: '#111',
                    fontWeight: 800,
                    fontSize: 24 / zoom,
                    padding: `${6 / zoom}px ${14 / zoom}px`,
                    borderRadius: 10,
                    opacity: boxIn,
                    fontFamily: 'Inter, Arial, sans-serif',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {hl.label}
                </div>
              )}
            </>
          )}
        </div>
        {showCursor && (
          <svg
            width="44"
            height="44"
            viewBox="0 0 24 24"
            style={{
              position: 'absolute',
              left: curX,
              top: curY,
              filter: 'drop-shadow(0 3px 4px rgba(0,0,0,.5))',
            }}
          >
            <path d="M4 2 L20 12 L12 13.5 L9 21 Z" fill="#fff" stroke="#111" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        )}
      </BrowserFrame>
      {visual.caption && (
        <div style={{color: '#fff', fontSize: 30, fontWeight: 700, fontFamily: 'Inter, Arial, sans-serif', opacity: 0.9}}>{visual.caption}</div>
      )}
    </div>
  );
};
