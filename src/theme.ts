import React from 'react';
import type {Theme} from './types';

// TZC themes. scripts/tts.py resolves the project's choice into timeline.theme (all tokens filled in).
//   tzc-light (default): light lavender background, purple + yellow TZC accents
//   tzc-dark:            the original deep-purple look
//   brand:               the business's own colours (background + accent from the script)
export const THEMES: Record<string, Omit<Theme, 'name'>> = {
  'tzc-light': {
    mode: 'light',
    background: '#F5F3FF',
    panel: '#FFFFFF',
    surface: '#FFFFFF',
    text: '#1E1B4B',
    muted: '#6B6790',
    accent: '#FFD43B',
    primary: '#6D28D9',
    good: '#16A34A',
    bad: '#DC2626',
  },
  'tzc-dark': {
    mode: 'dark',
    background: '#1E1B4B',
    panel: '#FFFFFF',
    surface: '#FFFFFF1F',
    text: '#FFFFFF',
    muted: '#C4C0E8',
    accent: '#FFD43B',
    primary: '#A78BFA',
    good: '#4ADE80',
    bad: '#F87171',
  },
};

const lum = (hex: string) => {
  const n = parseInt(hex.replace('#', '').slice(0, 6).padEnd(6, '0'), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
};
export const isLight = (hex: string) => lum(hex) > 0.45;
// Readable text colour on top of a fill (e.g. an accent-coloured button).
export const onColor = (hex: string) => (isLight(hex) ? '#111111' : '#FFFFFF');

// Fill in any missing tokens (old timeline.json files only have background/panel/accent/text).
export const resolveTheme = (t: Partial<Theme> | undefined): Theme => {
  const name = t?.name ?? (t?.background && !isLight(t.background) ? 'tzc-dark' : 'tzc-light');
  const base = THEMES[name] ?? THEMES['tzc-dark'];
  const bg = t?.background ?? base.background;
  const mode = t?.mode ?? (isLight(bg) ? 'light' : 'dark');
  const modeBase = mode === 'light' ? THEMES['tzc-light'] : THEMES['tzc-dark'];
  return {...modeBase, ...base, ...t, name, mode, background: bg} as Theme;
};

export const ThemeContext = React.createContext<Theme>(resolveTheme(undefined));
export const useTheme = () => React.useContext(ThemeContext);
