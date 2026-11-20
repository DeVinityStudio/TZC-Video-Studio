import React from 'react';
import {useCurrentFrame} from 'remotion';

const KEYWORDS = /\b(const|let|var|function|return|if|else|for|while|import|from|export|default|class|new|async|await|def|print|try|catch|SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|public|private|static|void|int|string|true|false|null|None|True|False)\b/;

const colorize = (line: string) => {
  const parts = line.split(/(\/\/.*$|#.*$|"[^"]*"|'[^']*'|`[^`]*`|\b\d+\b|\b\w+\b)/g);
  return parts.map((p, i) => {
    if (!p) return null;
    let color = '#E6EDF3';
    if (/^(\/\/|#)/.test(p)) color = '#7D8590';
    else if (/^["'`]/.test(p)) color = '#A5D6FF';
    else if (/^\d+$/.test(p)) color = '#79C0FF';
    else if (KEYWORDS.test(p) && p.match(KEYWORDS)![0] === p) color = '#FF7B72';
    else if (/^[A-Z]\w*$/.test(p)) color = '#FFA657';
    return <span key={i} style={{color}}>{p}</span>;
  });
};

export const CodeView: React.FC<{code: string; filename?: string; highlightLines?: number[]; w: number; h: number; durationInFrames: number; accent: string}> = ({code, filename, highlightLines, w, h, durationInFrames, accent}) => {
  const frame = useCurrentFrame();
  const total = code.length;
  const typeFrames = Math.min(durationInFrames * 0.55, total / 1.5);
  const shown = Math.floor(Math.min(1, frame / Math.max(1, typeFrames)) * total);
  const visible = code.slice(0, shown);
  const lines = visible.split('\n');
  const allLines = code.split('\n').length;
  const longestLine = Math.max(1, ...code.split('\n').map(l => l.length));
  const fontSize = Math.min(34, Math.floor((h - 120) / (allLines * 1.55)), Math.floor((w * 0.96 - 110) / (longestLine * 0.61)));
  const done = shown >= total;
  return (
    <div style={{width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{width: w * 0.96, maxHeight: h, background: '#0D1117', borderRadius: 20, boxShadow: '0 30px 80px rgba(0,0,0,.5)', overflow: 'hidden', border: '1px solid #30363D'}}>
        <div style={{height: 50, background: '#161B22', display: 'flex', alignItems: 'center', padding: '0 20px', gap: 10, borderBottom: '1px solid #30363D'}}>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
            <div key={c} style={{width: 14, height: 14, borderRadius: 7, background: c}} />
          ))}
          <div style={{marginLeft: 14, color: '#C9D1D9', fontFamily: 'monospace', fontSize: 20}}>{filename ?? 'code'}</div>
        </div>
        <div style={{padding: '24px 0', fontFamily: '"JetBrains Mono", "Fira Code", Consolas, monospace', fontSize, lineHeight: 1.55}}>
          {lines.map((l, i) => {
            const hl = done && highlightLines?.includes(i + 1);
            return (
              <div key={i} style={{display: 'flex', background: hl ? `${accent}33` : 'transparent', borderLeft: `5px solid ${hl ? accent : 'transparent'}`, whiteSpace: 'pre'}}>
                <span style={{width: 70, textAlign: 'right', paddingRight: 22, color: '#6E7681', flexShrink: 0}}>{i + 1}</span>
                <span>
                  {colorize(l)}
                  {i === lines.length - 1 && !done && frame % 16 < 9 && <span style={{background: '#E6EDF3'}}>&nbsp;</span>}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
