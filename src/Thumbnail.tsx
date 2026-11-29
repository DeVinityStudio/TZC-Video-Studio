import React from 'react';
import {AbsoluteFill, CalculateMetadataFunction, Img, staticFile} from 'remotion';
import {Chibi} from './Chibi';
import {isLight} from './theme';
import type {Timeline} from './types';

// YouTube thumbnail (1280x720) using the project's own characters and theme.
//   node scripts/thumbnail.mjs <slug> → out/<slug>-thumbnail.png  (text options in projects/<slug>/thumbnail.json)
export type ThumbnailProps = {
  project: string;
  title?: string; // big text, use \n for line breaks
  brand?: string; // small pill above the title
  bubble?: string; // optional speech bubble for the right character
  terminal?: string[]; // optional mini terminal lines under the title
  left?: string; // character ids (default: first two characters in the timeline)
  right?: string;
  background?: string; // project asset, hal. "assets/bg-cityhall.svg" (o buong "projects/<slug>/files/..." path)
  timeline?: Timeline;
};

export const calculateThumbnailMetadata: CalculateMetadataFunction<ThumbnailProps> = async ({props}) => {
  const res = await fetch(staticFile(`projects/${props.project}/timeline.json`));
  if (!res.ok) throw new Error(`Walang timeline para sa "${props.project}". Patakbuhin muna: npm run voice -- ${props.project}`);
  return {props: {...props, timeline: (await res.json()) as Timeline}};
};

export const Thumbnail: React.FC<ThumbnailProps> = ({project, timeline, title = 'TUTORIAL', brand, bubble, terminal, left, right, background}) => {
  if (!timeline) return null;
  const bgSrc = background
    ? background.startsWith('projects/') ? background : `projects/${project}/files/${background}`
    : null;
  const ids = Object.keys(timeline.characters);
  const L = timeline.characters[left ?? ids[0]];
  const R = timeline.characters[right ?? ids[1] ?? ids[0]];
  // Thumbnails need strong contrast: a light video theme still gets the TZC dark-purple thumbnail.
  const accent = timeline.theme.accent;
  const base = isLight(timeline.theme.background) ? '#1E1B4B' : timeline.theme.background;
  const lines = title.split('\n');
  const big = lines.length > 1 ? 136 : 124;

  return (
    <AbsoluteFill style={{fontFamily: 'Inter, "Arial Black", Arial, sans-serif', overflow: 'hidden'}}>
      {/* background: optional project scene (hal. papuntang City Hall), else theme colour + accent glow */}
      {bgSrc && <Img src={staticFile(bgSrc)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 58%'}} />}
      <AbsoluteFill style={{background: bgSrc
        ? `linear-gradient(180deg, #0B0A24F2 0%, #0B0A24A6 34%, #0B0A2466 55%, #0B0A24E0 100%), radial-gradient(circle at 50% 38%, ${accent}22, transparent 46%)`
        : `radial-gradient(circle at 50% 38%, ${accent}55, transparent 46%), radial-gradient(circle at 12% 100%, #38BDF855, transparent 40%), radial-gradient(circle at 92% 100%, #F472B655, transparent 40%), ${base}`}} />
      <AbsoluteFill style={{backgroundImage: bgSrc ? 'radial-gradient(#ffffff12 2px, transparent 2px)' : 'radial-gradient(#ffffff26 2.5px, transparent 2.5px)', backgroundSize: '38px 38px'}} />
      {!bgSrc && <AbsoluteFill style={{background: `repeating-conic-gradient(from 0deg at 50% 40%, #ffffff0d 0deg 8deg, transparent 8deg 22deg)`}} />}

      {/* title block */}
      <div style={{position: 'absolute', top: 26, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        {brand && (
          <div style={{display: 'flex', alignItems: 'center', gap: 14, background: '#0B0A24CC', color: '#fff', fontWeight: 900, fontSize: 38, padding: '8px 26px', borderRadius: 999, border: `4px solid ${accent}`, boxShadow: '0 10px 30px rgba(0,0,0,.4)'}}>
            <span style={{fontSize: 40}}>🎬</span>
            {brand}
          </div>
        )}
        <div style={{marginTop: 10, textAlign: 'center', lineHeight: 0.9, transform: 'rotate(-3deg)'}}>
          {lines.map((l, i) => (
            <div
              key={i}
              style={{
                fontSize: big,
                fontWeight: 900,
                letterSpacing: -2,
                color: i === 0 ? '#ffffff' : accent,
                WebkitTextStroke: '10px #0B0A24',
                paintOrder: 'stroke fill',
                textShadow: '0 12px 0 #0B0A24, 0 18px 40px rgba(0,0,0,.55)',
              }}
            >
              {l}
            </div>
          ))}
        </div>
      </div>
      <div style={{position: 'absolute', bottom: 34, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        {terminal && (
          <div style={{width: 470, background: '#0D1117', borderRadius: 16, border: '2px solid #30363D', boxShadow: '0 18px 40px rgba(0,0,0,.5)', overflow: 'hidden', transform: 'rotate(1.5deg)'}}>
            <div style={{height: 30, background: '#161B22', display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px'}}>
              {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
                <div key={c} style={{width: 11, height: 11, borderRadius: 6, background: c}} />
              ))}
            </div>
            <div style={{padding: '12px 18px', fontFamily: 'Consolas, "JetBrains Mono", monospace', fontSize: 25, lineHeight: 1.45, color: '#E6EDF3'}}>
              {terminal.map((t, i) => (
                <div key={i} style={{color: i === terminal.length - 1 ? '#7EE787' : '#E6EDF3', whiteSpace: 'nowrap'}}>
                  {t}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* characters */}
      {L && (
        <div style={{position: 'absolute', left: -30, bottom: -70, width: 410, height: 410}}>
          <Chibi character={{...L, side: 'left'}} mouth={0} speaking emotion="happy" />
        </div>
      )}
      {R && (
        <div style={{position: 'absolute', right: -30, bottom: -70, width: 410, height: 410}}>
          <Chibi character={{...R, side: 'right'}} mouth={0.5} speaking emotion="surprised" />
        </div>
      )}
      {bubble && R && (
        <div style={{position: 'absolute', right: 330, bottom: 250, background: '#fff', color: '#111', fontWeight: 900, fontSize: 34, padding: '14px 24px', borderRadius: 26, boxShadow: '0 12px 30px rgba(0,0,0,.4)', transform: 'rotate(4deg)'}}>
          {bubble}
          <div style={{position: 'absolute', right: 24, bottom: -16, width: 0, height: 0, borderLeft: '16px solid transparent', borderRight: '16px solid transparent', borderTop: '20px solid #fff'}} />
        </div>
      )}
    </AbsoluteFill>
  );
};
