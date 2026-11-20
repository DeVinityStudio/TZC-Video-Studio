import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {tokenize} from './markup';
import type {CharacterInfo, TimelineLine} from './types';

// Karaoke-style caption: words light up as they are spoken.
// With word timings from the TTS provider (line.words, see docs/TIMELINE.md) each word lights up exactly when
// it is said; without them (old timeline.json) words light up in proportion to the line's progress.
// *English terms* are shown in the accent colour so viewers see the exact label on screen.
const LEAD_SEC = 0.04; // light the word a hair before it is heard

// Character position of each caption token inside line.text (tokens drop the * of English terms).
const tokenPositions = (text: string, words: string[]) => {
  let cursor = 0;
  return words.map((w) => {
    const i = text.indexOf(w, cursor);
    if (i < 0) return cursor;
    cursor = i + w.length;
    return i;
  });
};

export const Captions: React.FC<{line: TimelineLine; character: CharacterInfo; accent: string; w: number; h: number; vertical: boolean}> = ({line, character, accent, w, h, vertical}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - line.startFrame;
  const tokens = tokenize(line.text);
  let isLit: (i: number) => boolean;
  if (line.words && line.words.length) {
    const t = local / fps + LEAD_SEC;
    // lit up to the end of the last word that has started
    const litUntil = line.words.reduce((m, wd) => (wd.start <= t ? Math.max(m, wd.charEnd) : m), -1);
    const pos = tokenPositions(line.text, tokens.map((tk) => tk.word));
    isLit = (i) => pos[i] < litUntil;
  } else {
    const progress = Math.min(1, local / Math.max(1, line.durationInFrames * 0.92));
    const lit = Math.ceil(progress * tokens.length);
    isLit = (i) => i < lit;
  }
  const pop = spring({frame: local, fps, config: {damping: 15, mass: 0.6}});
  const len = line.text.length;
  const fontSize = vertical ? (len > 120 ? 40 : len > 80 ? 46 : 52) : len > 140 ? 32 : len > 90 ? 36 : 40;
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', alignItems: character.side === 'left' ? 'flex-start' : 'flex-end', justifyContent: 'center', fontFamily: 'Inter, Arial, sans-serif'}}>
      <div style={{background: character.color, color: '#fff', fontWeight: 900, fontSize: vertical ? 32 : 26, padding: '6px 20px', borderRadius: '14px 14px 0 0', marginLeft: 24, marginRight: 24, transform: `scale(${pop})`, transformOrigin: 'bottom'}}>
        {character.name}
      </div>
      <div
        style={{
          width: '100%',
          background: 'rgba(255,255,255,0.97)',
          borderRadius: 26,
          padding: vertical ? '26px 34px' : '20px 30px',
          fontSize,
          fontWeight: 700,
          lineHeight: 1.3,
          color: '#1B1B2F',
          boxShadow: `0 10px 0 ${character.color}, 0 20px 40px rgba(0,0,0,.35)`,
          transform: `translateY(${(1 - pop) * 20}px)`,
          opacity: pop,
        }}
      >
        {tokens.map((t, i) => (
          <span
            key={i}
            style={{
              opacity: isLit(i) ? 1 : 0.35,
              color: t.term ? '#111' : undefined,
              background: t.term ? accent : undefined,
              borderRadius: 8,
              padding: t.term ? '0 6px' : undefined,
              marginRight: tokens[i + 1] && (tokens[i + 1] as any).glue ? 0 : '0.28em',
              marginLeft: (t as any).glue ? (tokens[i - 1]?.term ? 2 : 0) : 0,
              display: 'inline-block',
            }}
          >
            {t.word}
          </span>
        ))}
      </div>
    </div>
  );
};
