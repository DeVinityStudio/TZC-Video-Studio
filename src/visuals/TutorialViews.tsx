import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import type {TimelineScene, TimelineLine, Visual} from '../types';

const mono = 'Consolas, "Liberation Mono", monospace';
const colors = {bg: '#111827', panel: '#192337', line: '#32425B', text: '#E9F0FA', muted: '#A2B2CA'};
type Range = [number, number] | undefined;
type Cue = {at: number; range: Range};

// Explicit wrapping makes scrolling deterministic, including on out-of-order render workers.
export function wrapText(text: string, columns: number) {
  const rows: {line: number; text: string; first: boolean}[] = [];
  text.split('\n').forEach((line, i) => {
    let remaining = line.replace(/\t/g, '  '), first = true;
    do {
      let end = Math.min(columns, remaining.length);
      if (end < remaining.length) {
        const space = remaining.lastIndexOf(' ', end);
        if (space > columns * 0.45) end = space + 1;
      }
      rows.push({line: i + 1, text: remaining.slice(0, end), first});
      remaining = remaining.slice(end); first = false;
    } while (remaining.length);
  });
  return rows;
}

const TextPane: React.FC<{content: string; w: number; h: number; fontSize: number; accent: string; cues: Cue[]; numbered?: boolean; frame: number}> = ({content, w, h, fontSize, accent, cues, numbered = true, frame}) => {
  const gutter = numbered ? 63 : 20;
  const columns = Math.max(18, Math.floor((w - gutter - 28) / (fontSize * 0.61)));
  const rows = wrapText(content, columns), lineH = fontSize * 1.48;
  const offset = (range: Range) => {
    const idx = range ? Math.max(0, rows.findIndex(r => r.line === range[0])) : 0;
    return Math.max(0, Math.min(idx > 0 ? Math.max(0, idx - 1) * lineH + 12 : 0, rows.length * lineH - h + 28));
  };
  let y = offset(cues[0]?.range), active = cues[0]?.range;
  for (let i = 1; i < cues.length; i++) {
    const cue = cues[i];
    if (frame < cue.at) break;
    const to = offset(cue.range);
    y = interpolate(frame, [cue.at, cue.at + 18], [y, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    active = cue.range;
  }
  return <div style={{position: 'relative', width: w, height: h, overflow: 'hidden', background: colors.bg}}>
    <div style={{transform: `translateY(${-y}px)`, paddingTop: 12, fontFamily: mono, fontSize, lineHeight: `${lineH}px`}}>
      {rows.map((row, i) => {
        const selected = active && row.line >= active[0] && row.line <= active[1];
        const heading = /^#+\s/.test(row.text);
        return <div key={i} style={{display: 'flex', height: lineH, borderLeft: `4px solid ${selected ? accent : 'transparent'}`, background: selected ? `${accent}22` : 'transparent'}}>
          <span style={{width: gutter - 4, flexShrink: 0, textAlign: 'right', paddingRight: 14, boxSizing: 'border-box', color: selected ? accent : '#7E91AD', fontSize: fontSize * 0.82}}>{numbered && row.first ? row.line : ''}</span>
          <span style={{whiteSpace: 'pre', color: heading ? '#83D8FF' : colors.text, fontWeight: heading || selected ? 700 : 400}}>{row.text || ' '}</span>
        </div>;
      })}
    </div>
    <div style={{position: 'absolute', right: 4, top: 8, bottom: 8, width: 4, background: '#ffffff0c'}}>
      <div style={{height: Math.max(20, h * Math.min(1, h / (rows.length * lineH))), background: '#7890B5', transform: `translateY(${y / Math.max(1, rows.length * lineH) * h}px)`, borderRadius: 4}} />
    </div>
  </div>;
};

const flattenTree = (paths: string[]) => {
  const map = new Map<string, {path: string; name: string; depth: number; folder: boolean}>();
  for (const p of paths) {
    const parts = p.replace(/\/$/, '').split('/');
    parts.forEach((name, depth) => {
      const full = parts.slice(0, depth + 1).join('/');
      map.set(full, {path: full, name, depth, folder: depth < parts.length - 1 || p.endsWith('/')});
    });
  }
  return [...map.values()];
};
const Tree: React.FC<{paths: string[]; selected?: string; w: number; h: number; accent: string; fontSize: number}> = ({paths, selected, w, h, accent, fontSize}) => {
  const entries = flattenTree(paths), rowH = fontSize * 1.8;
  const at = entries.findIndex(e => e.path === selected?.replace(/\/$/, ''));
  const top = Math.max(0, Math.min(at - 2, entries.length - Math.floor(h / rowH)));
  return <div style={{width: w, height: h, overflow: 'hidden', background: colors.panel, fontSize, paddingTop: 12, boxSizing: 'border-box'}}>
    <div style={{transform: `translateY(${-top * rowH}px)`}}>
      {entries.map(e => <div key={e.path} style={{height: rowH, display: 'flex', alignItems: 'center', paddingLeft: 12 + e.depth * 15, paddingRight: 8, gap: 8, color: e.path === selected?.replace(/\/$/, '') ? accent : colors.text, background: e.path === selected?.replace(/\/$/, '') ? `${accent}18` : 'transparent', borderLeft: `3px solid ${e.path === selected?.replace(/\/$/, '') ? accent : 'transparent'}`}}>
        <span style={{color: e.folder ? '#F8CA74' : '#86CAF5', flexShrink: 0}}>{e.folder ? '▾' : '·'}</span>
        <span style={{overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{e.name}{e.folder ? '/' : ''}</span>
      </div>)}
    </div>
  </div>;
};

const Shell: React.FC<{title: string; badge: string; w: number; h: number; accent: string; children: React.ReactNode}> = ({title, badge, w, h, accent, children}) => <div style={{width: w, height: h, background: colors.bg, borderRadius: 18, overflow: 'hidden', border: `2px solid ${colors.line}`, boxSizing: 'border-box', boxShadow: '0 24px 60px #0006', color: colors.text}}>
  <div style={{height: 60, padding: '0 20px', display: 'flex', alignItems: 'center', gap: 16, background: colors.panel, borderBottom: `1px solid ${colors.line}`}}>
    <div style={{width: 10, height: 10, background: accent, borderRadius: 3}} />
    <div style={{fontSize: 23, fontWeight: 700, flex: 1, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis'}}>{title}</div>
    <div style={{fontSize: 16, letterSpacing: 1, color: accent, flexShrink: 0}}>{badge}</div>
  </div>
  {children}
</div>;

export const TutorialView: React.FC<{scene: TimelineScene; w: number; h: number; accent: string}> = ({scene, w, h, accent}) => {
  const frame = useCurrentFrame();
  const v = scene.visual as Extract<Visual, {type: 'editor' | 'chat' | 'agent-panel' | 'file-tree'}>;
  const started = scene.lines.filter(l => frame >= l.startFrame - scene.startFrame);
  const active: TimelineLine | undefined = started[started.length - 1];
  const fontSize = v.fontSize ?? (w < 1100 ? 25 : 27);
  const cues = (initial: Range, lines = scene.lines): Cue[] => [{at: 0, range: initial}, ...lines.filter(l => l._focus).map(l => ({at: l.startFrame - scene.startFrame, range: l._focus}))];
  if (v.type === 'file-tree') {
    // _paths/_selectedPath: ipinapakitang pangalan (showAs), kung meron
    const line = [...started].reverse().find(l => l.selectedPath);
    const selected = line ? (line._selectedPath ?? line.selectedPath) : (v._selectedPath ?? v.selectedPath);
    return <Shell title={v.title ?? 'Project files'} badge="FOLDERS & FILES" {...{w, h, accent}}><Tree paths={v._paths ?? v.paths} selected={selected} w={w - 4} h={h - 64} fontSize={fontSize + 5} accent={accent} /></Shell>;
  }
  if (v.type === 'editor') {
    const sidebar = Math.round(w * 0.23);
    const file = v._file ?? v.file;
    return <Shell title={v.title ?? file} badge="EDITOR" {...{w, h, accent}}>
      <div style={{display: 'flex'}}>
        <Tree paths={v._paths ?? v.paths ?? [file]} selected={file} w={sidebar} h={h - 64} fontSize={19} accent={accent} />
        <TextPane content={v._content ?? ''} w={w - sidebar - 4} h={h - 64} fontSize={fontSize} accent={accent} cues={cues(v._focus)} frame={frame} />
      </div>
    </Shell>;
  }
  if (v.type === 'agent-panel') {
    const content = v._content ?? v.prompt ?? '';
    const length = Math.min(content.length, Math.floor(frame / 40 * content.length));
    return <Shell title={v.title ?? 'AI agent'} badge="DRAFT • UNSENT" {...{w, h, accent}}>
      <div style={{padding: '16px 24px', color: colors.muted, fontSize: 22}}>Prompt sa agent mo</div>
      <TextPane content={content.slice(0, length)} w={w - 4} h={h - 190} fontSize={fontSize + 1} accent={accent} cues={cues(v._focus)} frame={frame} numbered={false} />
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', borderTop: `1px solid ${colors.line}`}}>
        <span style={{color: '#A7B8D2', fontSize: 23}}>Hindi pa naipapadala</span>
        <span style={{background: '#34425A', padding: '10px 26px', borderRadius: 12, fontSize: 24, color: '#B6C3D5'}}>Send ↑</span>
      </div>
    </Shell>;
  }
  let index = v.message ?? 0;
  for (const l of started) if (l.message !== undefined) index = l.message;
  const message = v.messages[index];
  let scanIndex = v.message ?? 0;
  const messageLines = scene.lines.filter(l => {
    if (l.message !== undefined) scanIndex = l.message;
    return scanIndex === index;
  });
  const copied = active?.copy && frame - (active.startFrame - scene.startFrame) > 15;
  return <Shell title={v.title ?? 'AI chat — halimbawang usapan'} badge="DEMO" {...{w, h, accent}}>
    <div style={{display: 'flex', gap: 12, padding: '14px 20px', borderBottom: `1px solid ${colors.line}`}}>
      {v.messages.map((m, i) => <div key={i} style={{fontSize: 20, padding: '7px 15px', borderRadius: 10, color: index === i ? '#111827' : colors.muted, background: index === i ? accent : colors.panel}}>{i + 1}. {m.role === 'user' ? 'User message' : 'Sagot'}</div>)}
    </div>
    <div style={{padding: '13px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
      <span style={{fontSize: 23, fontWeight: 700}}>{message.role === 'user' ? 'Ikaw' : 'AI assistant'}{message.code ? ' · code block' : ''}</span>
      {message.code && <span style={{fontSize: 20, background: copied ? accent : '#30415D', color: copied ? '#111827' : '#fff', borderRadius: 8, padding: '7px 18px'}}>{copied ? 'Copied ✓' : 'Copy'}</span>}
    </div>
    <TextPane content={message._content ?? message.text ?? ''} w={w - 4} h={h - 240} fontSize={fontSize} accent={accent} cues={cues((v.message ?? 0) === index ? v._focus : undefined, messageLines)} frame={frame} numbered={!!message.code} />
    <div style={{fontSize: 18, color: colors.muted, padding: '8px 24px'}}>Halimbawang nilalaman • walang aktuwal na AI request</div>
  </Shell>;
};
