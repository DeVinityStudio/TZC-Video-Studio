// Shapes of the generated timeline (public/projects/<slug>/timeline.json).
// The source you edit is projects/<slug>/script.json; scripts/tts.py turns it into this.

export type Highlight = {x: number; y: number; w: number; h: number; label?: string};

export type Visual =
  | {type: 'title'; title: string; subtitle?: string; emoji?: string}
  | {type: 'screenshot'; src: string; highlight?: Highlight; zoom?: number; caption?: string; cursor?: boolean}
  | {type: 'video'; src: string; startFrom?: number; muted?: boolean; caption?: string; zoom?: number; highlight?: Highlight}
  | {type: 'code'; code: string; language?: string; filename?: string; highlightLines?: number[]}
  | {type: 'steps'; title?: string; steps: string[]}
  | {type: 'flow'; title?: string; nodes: string[]}
  | {type: 'image'; src: string; caption?: string}
  | {type: 'product'; image?: string; name: string; price?: string; oldPrice?: string; tagline?: string; badges?: string[]}
  | {type: 'cta'; headline: string; sub?: string; contacts?: {icon?: string; text: string}[]; button?: string}
  | {type: 'logo-intro'; logo?: string; name: string; tagline?: string}
  | {type: 'none'};

export type TimelineLine = {
  who: string;
  text: string; // caption text (may contain *English term* markup)
  audio: string; // path relative to public/
  startFrame: number; // absolute frame
  durationInFrames: number;
  emotion?: string;
  highlight?: Highlight; // per-line override for screenshot highlight
  step?: number; // per-line reveal index for steps/flow
};

export type TimelineScene = {
  visual: Visual;
  startFrame: number;
  durationInFrames: number;
  lines: TimelineLine[];
};

export type CharacterInfo = {
  name: string;
  color: string;
  look?: import('./ChibiSvg').Look;
  side: 'left' | 'right';
  // Optional custom art. Any of these may be PNG/WebP (static) or WebM/MOV (animated, with alpha).
  images?: {idle?: string; talk?: string; blink?: string} | null;
};

export type Timeline = {
  title: string;
  fps: number;
  width: number;
  height: number;
  format: 'vertical' | 'horizontal';
  lipsync: 'audio' | 'synthetic';
  theme: {background: string; panel: string; accent: string; text: string};
  music?: string | null;
  musicVolume?: number;
  watermark?: string | null;
  characters: Record<string, CharacterInfo>;
  scenes: TimelineScene[];
  durationInFrames: number;
};

export type VideoProps = {project: string; timeline?: Timeline};
