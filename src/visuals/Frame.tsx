import React from 'react';

// Browser-window chrome used around screenshots / recordings of your system.
export const BrowserFrame: React.FC<{w: number; h: number; url?: string; children: React.ReactNode}> = ({w, h, url, children}) => (
  <div style={{width: w, height: h, borderRadius: 18, overflow: 'hidden', background: '#fff', boxShadow: '0 30px 80px rgba(0,0,0,.45)', display: 'flex', flexDirection: 'column'}}>
    <div style={{height: 42, background: '#E9ECF2', display: 'flex', alignItems: 'center', gap: 9, padding: '0 16px', flexShrink: 0}}>
      {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
        <div key={c} style={{width: 14, height: 14, borderRadius: 7, background: c}} />
      ))}
      <div style={{marginLeft: 16, flex: 1, height: 26, borderRadius: 13, background: '#fff', color: '#667', fontSize: 15, display: 'flex', alignItems: 'center', padding: '0 14px', fontFamily: 'Inter, Arial, sans-serif'}}>
        {url ?? ''}
      </div>
    </div>
    <div style={{flex: 1, position: 'relative', overflow: 'hidden'}}>{children}</div>
  </div>
);

export const CHROME_H = 42;
