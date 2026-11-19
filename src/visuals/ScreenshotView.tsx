import React, {useMemo} from 'react';
import {Img, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import type {TimelineScene} from '../types';
import {boxAt, camAt, cursorAt, planScene, project} from '../camera';
import {MediaFrame} from './Frame';

type Props = {scene: TimelineScene; w: number; h: number; accent: string};

const DIM = 0.35; // focus dim around the highlight (no blur, so the whole screen stays readable)
const RIPPLE = 18; // click ripple length in frames

// Screenshot / screen recording / image with smart framing, scroll-to-target, zoom, focus dim, cursor and clicks.
// All timing comes from planScene() in ../camera.ts.
export const ScreenshotView: React.FC<Props> = ({scene, w, h, accent}) => {
  const frame = useCurrentFrame(); // local to scene
  const visual = scene.visual as any;
  const plan = useMemo(() => planScene(scene, w, h), [scene, w, h]);
  const {g} = plan;
  const cam = camAt(plan, frame);
  const p = project(g, cam);
  const box = boxAt(plan, frame);

  const media =
    visual.type === 'video' ? (
      <OffthreadVideo src={staticFile(visual.src)} muted={visual.muted ?? true} startFrom={visual.startFrom ?? 0} style={{width: '100%', height: '100%'}} />
    ) : (
      <Img src={staticFile(visual.src)} style={{width: '100%', height: '100%', objectFit: 'fill'}} />
    );

  const showCursor = visual.type !== 'image' && visual.cursor !== false && (visual.type === 'screenshot' || visual.cursor === true) && plan.cursor.length > 0;
  let cur = showCursor ? cursorAt(plan, frame, cam) : null;
  if (showCursor && !cur) {
    const rest = plan.cursor[0].from;
    cur = 'screen' in rest ? rest.screen : null;
  }
  const activeClick = plan.clicks.find((c) => frame >= c - 2 && frame < c + RIPPLE);
  const pressed = activeClick !== undefined && frame >= activeClick - 2 && frame < activeClick + 5;
  const pulse = 1 + Math.sin(frame / 6) * 0.012;
  const hl = box?.hl;
  const op = box?.opacity ?? 0;

  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14}}>
      <MediaFrame type={g.frame} w={g.vw} h={g.vh + g.chromeH} url={visual.url}>
        <div style={{position: 'absolute', left: 0, top: 0, width: g.iw, height: g.ih, transform: `translate(${p.tx}px, ${p.ty}px) scale(${p.z})`, transformOrigin: '0 0'}}>
          {media}
          {hl && op > 0 && (
            <>
              <div
                style={{
                  position: 'absolute',
                  left: `${hl.x * 100}%`,
                  top: `${hl.y * 100}%`,
                  width: `${hl.w * 100}%`,
                  height: `${hl.h * 100}%`,
                  borderRadius: 10,
                  boxShadow: `0 0 0 9999px rgba(10,12,30,${DIM * op})`,
                  outline: `${4 / p.z}px solid ${accent}`,
                  outlineOffset: 4 / p.z,
                  opacity: op,
                  transform: `scale(${pulse})`,
                }}
              />
              {hl.label && (
                <div
                  style={{
                    position: 'absolute',
                    ...(hl.x + hl.w > 0.75 ? {right: `${(1 - hl.x - hl.w) * 100}%`} : {left: `${hl.x * 100}%`}),
                    ...(hl.y + hl.h > 0.85 ? {bottom: `calc(${(1 - hl.y) * 100}% + ${14 / p.z}px)`} : {top: `calc(${(hl.y + hl.h) * 100}% + ${14 / p.z}px)`}),
                    background: accent,
                    color: '#111',
                    fontWeight: 800,
                    fontSize: 24 / p.z, // container px = screen px at zoom 1
                    padding: `${6 / p.z}px ${14 / p.z}px`,
                    borderRadius: 10 / p.z,
                    opacity: op,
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
        {cur && activeClick !== undefined && frame >= activeClick && (
          <div
            style={{
              position: 'absolute',
              left: cur[0],
              top: cur[1],
              width: 0,
              height: 0,
            }}
          >
            {(() => {
              const q = (frame - activeClick) / RIPPLE;
              const r = 10 + 38 * q;
              return <div style={{position: 'absolute', left: -r, top: -r, width: r * 2, height: r * 2, borderRadius: '50%', border: `4px solid ${accent}`, background: `${accent}33`, opacity: 0.95 * (1 - q)}} />;
            })()}
          </div>
        )}
        {cur && (
          <svg
            width="44"
            height="44"
            viewBox="0 0 24 24"
            style={{
              position: 'absolute',
              left: cur[0] - 7,
              top: cur[1] - 4,
              transform: `scale(${pressed ? 0.82 : 1})`,
              transformOrigin: '7px 4px',
              filter: 'drop-shadow(0 3px 4px rgba(0,0,0,.5))',
            }}
          >
            <path d="M4 2 L20 12 L12 13.5 L9 21 Z" fill="#fff" stroke="#111" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        )}
      </MediaFrame>
      {visual.caption && <div style={{color: '#fff', fontSize: 30, fontWeight: 700, fontFamily: 'Inter, Arial, sans-serif', opacity: 0.9}}>{visual.caption}</div>}
    </div>
  );
};
