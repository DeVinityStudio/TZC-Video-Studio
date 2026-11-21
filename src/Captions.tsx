import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {makeChunks} from './chunks';
import {tokenize} from './markup';
import {isLight, useTheme} from './theme';
import type {CaptionStyle, CharacterInfo, TimelineLine} from './types';

type CaptionProps = {line: TimelineLine; character: CharacterInfo; w: number; h: number; vertical: boolean; align: 'left' | 'right' | 'center'; anchor?: 'top' | 'bottom'};

// Three caption styles (script.json "captions": {"style": ...}):
//   chunk    (default) 2–4 words on a dark pill, each word appears only when it is spoken
//   bubble   the original karaoke bubble with the whole sentence
//   subtitle clean text at the bottom, one short phrase at a time
export const CaptionLayer: React.FC<CaptionProps & {style?: CaptionStyle; maxWords?: number}> = ({style = 'chunk', maxWords, ...p}) => {
  const hasWords = !!p.line.words?.length;
  if (style === 'bubble' || !hasWords) return <BubbleCaption {...p} />;
  if (style === 'subtitle') return <SubtitleCaption {...p} />;
  return <ChunkCaption {...p} maxWords={maxWords ?? 4} />;
};

// Term colour on the dark pill: the speaker's colour, lightened if it is too dark to read.
const termColor = (c: string) => (isLight(c) ? c : mix(c, '#ffffff', 0.45));
const mix = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1, 7), 16), pb = parseInt(b.slice(1, 7), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
};

const HOLD_SEC = 0.35; // keep the last chunk a moment after the line ends
const FADE = 4; // frames

// ---------- chunk (Style 2.0) ----------
const ChunkCaption: React.FC<CaptionProps & {maxWords: number}> = ({line, character, w, h, vertical, align, maxWords, anchor = 'bottom'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = (frame - line.startFrame) / fps; // seconds into the line's audio
  const chunks = makeChunks(line.text, line.words!, maxWords);
  const lineEnd = line.durationInFrames / fps;
  // the chunk being spoken: the last one whose first word has started
  let idx = -1;
  chunks.forEach((c, i) => {
    if (c.start <= t + 0.02) idx = i;
  });
  if (idx < 0) return null;
  const chunk = chunks[idx];
  const until = idx + 1 < chunks.length ? chunks[idx + 1].start : Math.max(chunk.end, lineEnd) + HOLD_SEC;
  const startF = line.startFrame + Math.round(chunk.start * fps);
  const endF = line.startFrame + Math.round(until * fps);
  if (frame >= endF) return null;
  const pop = spring({frame: frame - startF, fps, config: {damping: 13, mass: 0.5, stiffness: 180}});
  // between chunks: instant swap (the new chunk pops in); only the line's last chunk fades out
  const isLast = idx === chunks.length - 1;
  const fade = isLast ? interpolate(frame, [endF - FADE, endF], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  const fontSize = vertical ? (w < 700 ? 54 : 62) : 48; // narrower area beside a narrator: a bit smaller
  const tail = align !== 'center';
  return (
    <div style={{width: w, height: h, display: 'flex', alignItems: anchor === 'top' ? 'flex-start' : vertical ? 'flex-end' : 'center', justifyContent: align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center', padding: vertical ? '0 10px 18px' : '0 10px'}}>
      <div
        style={{
          position: 'relative',
          maxWidth: w * 0.92,
          background: 'rgba(20,18,38,0.92)',
          color: '#fff',
          borderRadius: 30,
          padding: vertical ? '18px 34px' : '14px 30px',
          fontFamily: 'Inter, Arial, sans-serif',
          fontWeight: 900,
          fontSize,
          lineHeight: 1.15,
          textAlign: 'center',
          boxShadow: `0 10px 30px rgba(0,0,0,.25), inset 0 -5px 0 ${character.color}`,
          transform: `scale(${0.82 + 0.18 * pop})`,
          transformOrigin: align === 'left' ? 'bottom left' : align === 'right' ? 'bottom right' : 'bottom center',
          opacity: Math.min(pop * 1.4, 1) * fade,
        }}
      >
        {chunk.words.map((wd, i) => {
          const wf = line.startFrame + Math.round(wd.start * fps);
          const shown = frame >= wf - 1; // a word appears only when it is spoken
          const s = spring({frame: frame - wf, fps, config: {damping: 14, mass: 0.4, stiffness: 220}});
          return (
            <span key={i} style={{display: 'inline-block', marginRight: i < chunk.words.length - 1 ? '0.26em' : 0, opacity: shown ? s : 0, transform: `translateY(${(1 - s) * 10}px)`, color: wd.term ? termColor(character.color) : '#fff'}}>
              {wd.text}
            </span>
          );
        })}
        {tail && (
          <div style={{position: 'absolute', bottom: -14, [align === 'left' ? 'left' : 'right']: 60, width: 0, height: 0, borderLeft: '16px solid transparent', borderRight: '16px solid transparent', borderTop: '16px solid rgba(20,18,38,0.92)'}} />
        )}
      </div>
    </div>
  );
};

// ---------- subtitle (clean text at the bottom; one phrase at a time) ----------
const SubtitleCaption: React.FC<CaptionProps> = ({line, character, w, h, vertical}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const theme = useTheme();
  const t = (frame - line.startFrame) / fps;
  const phrases = makeChunks(line.text, line.words!, vertical ? 7 : 10);
  let idx = -1;
  phrases.forEach((c, i) => {
    if (c.start <= t + 0.02) idx = i;
  });
  if (idx < 0) return null;
  const p = phrases[idx];
  const until = idx + 1 < phrases.length ? phrases[idx + 1].start : Math.max(p.end, line.durationInFrames / fps) + HOLD_SEC;
  const startF = line.startFrame + Math.round(p.start * fps);
  const endF = line.startFrame + Math.round(until * fps);
  if (frame >= endF) return null;
  const o = Math.min(interpolate(frame, [startF, startF + 4], [0, 1], {extrapolateRight: 'clamp'}), interpolate(frame, [endF - FADE, endF], [1, 0], {extrapolateLeft: 'clamp'}));
  const dark = theme.mode === 'dark';
  return (
    <div style={{width: w, height: h, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 10}}>
      <div style={{opacity: o, maxWidth: w * 0.94, textAlign: 'center', fontFamily: 'Inter, Arial, sans-serif', fontWeight: 700, fontSize: vertical ? 50 : 40, lineHeight: 1.25, color: dark ? '#fff' : theme.text, background: dark ? 'rgba(0,0,0,.45)' : 'rgba(255,255,255,.85)', padding: '8px 22px', borderRadius: 14}}>
        <span style={{color: character.color, fontWeight: 900, marginRight: '0.4em'}}>{character.name}:</span>
        {p.words.map((wd, i) => (
          <span key={i} style={{marginRight: '0.25em', fontWeight: wd.term ? 900 : 700, color: wd.term ? character.color : undefined}}>
            {wd.text}
          </span>
        ))}
      </div>
    </div>
  );
};

// ---------- bubble (the original style) ----------
// Karaoke-style caption: words light up as they are spoken (line.words), or in proportion to the line's
// progress for old timelines. *English terms* are shown in the accent colour.
const LEAD_SEC = 0.04;
const tokenPositions = (text: string, words: string[]) => {
  let cursor = 0;
  return words.map((w) => {
    const i = text.indexOf(w, cursor);
    if (i < 0) return cursor;
    cursor = i + w.length;
    return i;
  });
};

const BubbleCaption: React.FC<CaptionProps> = ({line, character, w, h, vertical}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const theme = useTheme();
  const accent = theme.accent;
  const local = frame - line.startFrame;
  const tokens = tokenize(line.text);
  let isLit: (i: number) => boolean;
  if (line.words && line.words.length) {
    const t = local / fps + LEAD_SEC;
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
          boxShadow: `0 10px 0 ${character.color}, 0 20px 40px rgba(0,0,0,.25)`,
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
