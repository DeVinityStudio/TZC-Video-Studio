import React from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useTheme} from '../theme';

const useIn = (delay = 0, damping = 13) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping}});
};

// Product showcase: photo + name + price + tagline + badges
export const ProductView: React.FC<{
  image?: string;
  name: string;
  price?: string;
  oldPrice?: string;
  tagline?: string;
  badges?: string[];
  w: number;
  h: number;
  accent: string;
}> = ({image, name, price, oldPrice, tagline, badges, w, h, accent}) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const a = useIn(0);
  const b = useIn(10);
  const c = useIn(18, 9);
  const vertical = w < 1100;
  const float = Math.sin(frame / 20) * 8;
  const imgBox = vertical ? Math.min(w * 0.8, h * 0.52) : Math.min(h * 0.85, w * 0.45);
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: vertical ? 24 : 60, fontFamily: 'Inter, Arial, sans-serif'}}>
      <div style={{position: 'relative', width: imgBox, height: imgBox, transform: `scale(${a}) translateY(${float}px)`}}>
        <div style={{position: 'absolute', inset: '8%', borderRadius: '50%', background: `radial-gradient(circle, ${accent}88, transparent 70%)`}} />
        {image ? (
          <Img src={staticFile(image)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', filter: 'drop-shadow(0 30px 40px rgba(0,0,0,.45))'}} />
        ) : (
          <ProductPlaceholder accent={accent} />
        )}
        {price && (
          <div style={{position: 'absolute', right: -10, top: 10, background: accent, color: '#111', borderRadius: 999, width: imgBox * 0.34, height: imgBox * 0.34, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 900, transform: `scale(${c}) rotate(${interpolate(c, [0, 1], [-40, 12])}deg)`, boxShadow: '0 12px 30px rgba(0,0,0,.35)'}}>
            {oldPrice && <div style={{fontSize: imgBox * 0.05, textDecoration: 'line-through', opacity: 0.6}}>{oldPrice}</div>}
            <div style={{fontSize: imgBox * 0.085}}>{price}</div>
          </div>
        )}
      </div>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: vertical ? 'center' : 'flex-start', textAlign: vertical ? 'center' : 'left', gap: 16, maxWidth: vertical ? w * 0.95 : w * 0.45, opacity: b, transform: `translateY(${(1 - b) * 40}px)`}}>
        <div style={{fontSize: vertical ? 76 : 72, fontWeight: 900, color: theme.text, lineHeight: 1.05, textShadow: theme.mode === 'dark' ? '0 6px 0 rgba(0,0,0,.25)' : 'none'}}>{name}</div>
        {tagline && <div style={{fontSize: vertical ? 40 : 36, color: theme.muted, fontWeight: 600}}>{tagline}</div>}
        {badges && (
          <div style={{display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: vertical ? 'center' : 'flex-start'}}>
            {badges.map((t, i) => (
              <div key={i} style={{background: '#ffffff', color: '#111', borderRadius: 14, padding: '8px 18px', fontSize: vertical ? 30 : 26, fontWeight: 800, transform: `scale(${useInSafe(frame, 24 + i * 6)})`}}>
                {t}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Drawn placeholder (shopping bag) used only when no product image is given.
const ProductPlaceholder: React.FC<{accent: string}> = ({accent}) => (
  <svg viewBox="0 0 200 200" style={{position: 'absolute', inset: '12%', width: '76%', height: '76%', filter: 'drop-shadow(0 24px 30px rgba(0,0,0,.4))'}}>
    <path d="M70 62 Q70 30 100 30 Q130 30 130 62" fill="none" stroke="#3B2A20" strokeWidth="9" strokeLinecap="round" />
    <path d="M40 60 H160 L150 172 Q149 180 141 180 H59 Q51 180 50 172 Z" fill={accent} stroke="#3B2A20" strokeWidth="7" strokeLinejoin="round" />
    <path d="M58 72 H142 L136 160 H64 Z" fill="#ffffff" opacity=".18" />
    <circle cx="80" cy="76" r="6" fill="#3B2A20" />
    <circle cx="120" cy="76" r="6" fill="#3B2A20" />
    <path d="M86 118 Q100 132 114 118" fill="none" stroke="#3B2A20" strokeWidth="6" strokeLinecap="round" />
  </svg>
);

// hook-free spring for list items
const useInSafe = (frame: number, delay: number) => Math.min(1, Math.max(0, (frame - delay) / 10));

// Call to action: headline + contact lines + button
export const CtaView: React.FC<{
  headline: string;
  sub?: string;
  contacts?: {icon?: string; text: string}[];
  button?: string;
  w: number;
  h: number;
  accent: string;
}> = ({headline, sub, contacts, button, w, h, accent}) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const a = useIn(0);
  const vertical = w < 1100;
  const pulse = 1 + Math.sin(frame / 7) * 0.04;
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26, textAlign: 'center', fontFamily: 'Inter, Arial, sans-serif'}}>
      <div style={{fontSize: vertical ? 86 : 80, fontWeight: 900, color: theme.text, lineHeight: 1.05, transform: `scale(${a})`, textShadow: theme.mode === 'dark' ? '0 6px 0 rgba(0,0,0,.25)' : 'none', maxWidth: w * 0.95}}>{headline}</div>
      {sub && <div style={{fontSize: vertical ? 42 : 38, color: theme.text, fontWeight: 700, opacity: a, textShadow: theme.mode === 'dark' ? '0 3px 10px rgba(0,0,0,.6)' : 'none'}}>{sub}</div>}
      {contacts && (
        <div style={{display: 'flex', flexDirection: 'column', gap: 14, marginTop: 10}}>
          {contacts.map((c, i) => (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(0,0,0,.38)', backdropFilter: 'blur(6px)', border: '1px solid rgba(255,255,255,.18)', borderRadius: 18, padding: '14px 28px', color: '#fff', fontSize: vertical ? 40 : 34, fontWeight: 700, opacity: useInSafe(frame, 10 + i * 6), transform: `translateX(${(1 - useInSafe(frame, 10 + i * 6)) * -40}px)`}}>
              <span style={{fontSize: vertical ? 44 : 38}}>{c.icon ?? '•'}</span>
              {c.text}
            </div>
          ))}
        </div>
      )}
      {button && (
        <div style={{marginTop: 16, background: accent, color: '#111', fontWeight: 900, fontSize: vertical ? 50 : 44, padding: '20px 54px', borderRadius: 999, transform: `scale(${pulse * useInSafe(frame, 20)})`, boxShadow: `0 0 0 ${8 + Math.sin(frame / 7) * 6}px ${accent}44`}}>
          {button}
        </div>
      )}
    </div>
  );
};

// Logo intro: logo pops in, name + tagline slide up
export const LogoIntroView: React.FC<{logo?: string; name: string; tagline?: string; w: number; h: number; accent: string}> = ({logo, name, tagline, w, h, accent}) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const a = useIn(0, 10);
  const b = useIn(12);
  const size = Math.min(w, h) * 0.42;
  const ring = interpolate(frame, [0, 30], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30, fontFamily: 'Inter, Arial, sans-serif', textAlign: 'center'}}>
      <div style={{position: 'relative', width: size, height: size, transform: `scale(${a}) rotate(${(1 - a) * -90}deg)`}}>
        <div style={{position: 'absolute', inset: -20 * ring, borderRadius: '50%', border: `6px solid ${accent}`, opacity: 1 - ring * 0.7}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: '#fff', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 60px rgba(0,0,0,.4)'}}>
          {logo ? <Img src={staticFile(logo)} style={{width: '78%', height: '78%', objectFit: 'contain'}} /> : <div style={{fontSize: size * 0.4, fontWeight: 900, color: '#111'}}>{name.slice(0, 1)}</div>}
        </div>
      </div>
      <div style={{fontSize: w < 1100 ? 90 : 84, fontWeight: 900, color: theme.text, opacity: b, transform: `translateY(${(1 - b) * 40}px)`, textShadow: theme.mode === 'dark' ? '0 6px 0 rgba(0,0,0,.25)' : 'none'}}>{name}</div>
      {tagline && <div style={{fontSize: w < 1100 ? 42 : 38, fontWeight: 700, color: '#111', background: accent, padding: '10px 28px', borderRadius: 16, opacity: b}}>{tagline}</div>}
    </div>
  );
};
