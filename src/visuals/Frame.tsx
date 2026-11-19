import React from 'react';
import type {FrameType} from '../types';
import {CHROME} from '../camera';

// Chrome around screenshots / recordings.
//  browser: window with URL bar (websites only)
//  window:  plain app window bar (VS Code, Settings, installers)
//  none:    just rounded corners + shadow (screenshot already has its own window UI, or plain images)
export const MediaFrame: React.FC<{type: FrameType; w: number; h: number; url?: string; children: React.ReactNode}> = ({type, w, h, url, children}) => {
  const chromeH = CHROME[type];
  const shadow = type === 'none' ? '0 24px 60px rgba(0,0,0,.4)' : '0 30px 80px rgba(0,0,0,.45)';
  return (
    <div style={{width: w, height: h, borderRadius: type === 'none' ? 14 : 18, overflow: 'hidden', background: type === 'window' ? '#1F1F1F' : '#fff', boxShadow: shadow, display: 'flex', flexDirection: 'column'}}>
      {type === 'browser' && (
        <div style={{height: chromeH, background: '#E9ECF2', display: 'flex', alignItems: 'center', gap: 9, padding: '0 16px', flexShrink: 0}}>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
            <div key={c} style={{width: 14, height: 14, borderRadius: 7, background: c}} />
          ))}
          <div style={{marginLeft: 16, flex: 1, height: 26, borderRadius: 13, background: '#fff', color: '#667', fontSize: 15, display: 'flex', alignItems: 'center', padding: '0 14px', fontFamily: 'Inter, Arial, sans-serif'}}>
            {url ?? ''}
          </div>
        </div>
      )}
      {type === 'window' && (
        <div style={{height: chromeH, background: '#2B2B2B', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', flexShrink: 0, borderBottom: '1px solid #3A3A3A'}}>
          {/* minimise / maximise / close */}
          <svg width="138" height={chromeH} viewBox={`0 0 138 ${chromeH}`}>
            <g stroke="#C8C8C8" strokeWidth="1.3" fill="none">
              <line x1="18" y1={chromeH / 2} x2="30" y2={chromeH / 2} />
              <rect x="64" y={chromeH / 2 - 6} width="12" height="12" rx="1.5" />
              <line x1="108" y1={chromeH / 2 - 6} x2="120" y2={chromeH / 2 + 6} />
              <line x1="120" y1={chromeH / 2 - 6} x2="108" y2={chromeH / 2 + 6} />
            </g>
          </svg>
        </div>
      )}
      <div style={{flex: 1, position: 'relative', overflow: 'hidden'}}>{children}</div>
    </div>
  );
};

// Back-compat export (older custom templates may import it).
export const BrowserFrame: React.FC<{w: number; h: number; url?: string; children: React.ReactNode}> = (p) => <MediaFrame type="browser" {...p} />;
export const CHROME_H = CHROME.browser;
