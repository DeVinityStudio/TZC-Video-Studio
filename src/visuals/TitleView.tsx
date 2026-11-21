import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {useTheme} from '../theme';

export const TitleView: React.FC<{title: string; subtitle?: string; emoji?: string; w: number; h: number; accent: string}> = ({title, subtitle, emoji, w, h, accent}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const a = spring({frame, fps, config: {damping: 12}});
  const b = spring({frame: frame - 8, fps, config: {damping: 14}});
  const small = w < 1100;
  const theme = useTheme();
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 24, fontFamily: 'Inter, Arial, sans-serif'}}>
      {emoji && <div style={{fontSize: small ? 150 : 130, transform: `scale(${a}) rotate(${(1 - a) * -30}deg)`}}>{emoji}</div>}
      <div style={{fontSize: small ? 84 : 92, fontWeight: 900, color: theme.text, lineHeight: 1.05, transform: `translateY(${(1 - a) * 60}px)`, opacity: a, textShadow: theme.mode === 'light' ? `0 6px 0 ${theme.primary}22` : '0 6px 0 rgba(0,0,0,.25)', maxWidth: w * 0.95}}>
        {title}
      </div>
      {subtitle && (
        <div style={{fontSize: small ? 44 : 42, fontWeight: 700, color: '#111', background: accent, padding: '10px 28px', borderRadius: 18, opacity: b, transform: `scale(${0.8 + b * 0.2})`}}>
          {subtitle}
        </div>
      )}
    </div>
  );
};
