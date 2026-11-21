import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {useTheme} from '../theme';

const Pop: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: {damping: 14}});
  return <div style={{opacity: s, transform: `translateY(${(1 - s) * 30}px) scale(${0.9 + 0.1 * s})`}}>{children}</div>;
};

// Steps reveal one by one: step i appears when its line starts (line.step or line order).
export const StepsView: React.FC<{title?: string; steps: string[]; revealAt: number[]; activeStep: number; w: number; h: number; accent: string}> = ({title, steps, revealAt, activeStep, w, h, accent}) => {
  const small = w < 1100;
  const theme = useTheme();
  const light = theme.mode === 'light';
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: small ? '0 30px' : '0 80px', gap: small ? 26 : 20, fontFamily: 'Inter, Arial, sans-serif'}}>
      {title && <Pop at={0}><div style={{fontSize: small ? 62 : 56, fontWeight: 900, color: theme.text, marginBottom: 10}}>{title}</div></Pop>}
      {steps.map((s, i) => (
        <Pop key={i} at={revealAt[i] ?? 0}>
          <div style={{display: 'flex', alignItems: 'center', gap: 24, background: i === activeStep ? '#ffffff' : light ? '#ffffffcc' : '#ffffff22', color: i === activeStep || light ? theme.mode === 'light' ? theme.text : '#111' : '#fff', borderRadius: 22, padding: small ? '24px 28px' : '18px 26px', boxShadow: i === activeStep ? `0 0 0 5px ${accent}` : light ? '0 8px 22px rgba(30,27,75,.08)' : 'none'}}>
            <div style={{width: small ? 70 : 60, height: small ? 70 : 60, borderRadius: 40, background: accent, color: '#111', fontWeight: 900, fontSize: small ? 38 : 32, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{i + 1}</div>
            <div style={{fontSize: small ? 42 : 38, fontWeight: 700}}>{s}</div>
          </div>
        </Pop>
      ))}
    </div>
  );
};

// Flow diagram: A → B → C (how the system works internally).
export const FlowView: React.FC<{title?: string; nodes: string[]; revealAt: number[]; activeStep: number; w: number; h: number; accent: string}> = ({title, nodes, revealAt, activeStep, w, h, accent}) => {
  const vertical = w < 1100;
  const theme = useTheme();
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30, fontFamily: 'Inter, Arial, sans-serif'}}>
      {title && <Pop at={0}><div style={{fontSize: vertical ? 62 : 54, fontWeight: 900, color: theme.text, textAlign: 'center'}}>{title}</div></Pop>}
      <div style={{display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: 'center', gap: 14, flexWrap: vertical ? 'nowrap' : 'wrap', justifyContent: 'center'}}>
        {nodes.map((n, i) => (
          <React.Fragment key={i}>
            {i > 0 && (
              <Pop at={revealAt[i] ?? 0}>
                <div style={{fontSize: 56, color: accent, fontWeight: 900, transform: vertical ? 'rotate(90deg)' : undefined}}>➜</div>
              </Pop>
            )}
            <Pop at={revealAt[i] ?? 0}>
              <div style={{background: i === activeStep ? accent : '#ffffff', color: '#111', borderRadius: 22, padding: vertical ? '22px 40px' : '26px 30px', fontSize: vertical ? 40 : 34, fontWeight: 800, minWidth: vertical ? 520 : 0, maxWidth: vertical ? 860 : 340, textAlign: 'center', boxShadow: theme.mode === 'light' ? '0 12px 28px rgba(30,27,75,.14)' : '0 14px 30px rgba(0,0,0,.3)'}}>
                {n}
              </div>
            </Pop>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
