// Shapes of the generated timeline (public/projects/<slug>/timeline.json).
// The source you edit is projects/<slug>/script.json; scripts/tts.py turns it into this.

// cursor: optional [x, y] (fractions) where the cursor points/clicks inside the box (default: box centre)
export type Highlight = {x: number; y: number; w: number; h: number; label?: string; cursor?: [number, number]};

// Chrome around media: 'browser' (URL bar, websites only), 'window' (apps like VS Code / Settings), 'none'.
export type FrameType = 'browser' | 'window' | 'none';
// 'smart' fills the panel and lets the camera show the relevant part; 'contain' shows the whole image.
export type FitMode = 'smart' | 'contain';
type MediaOpts = {frame?: FrameType; fit?: FitMode; url?: string; size?: {w: number; h: number}};
export type TextFocus = {heading: string; lines?: never} | {lines: [number, number]; heading?: never};
type TextOptions = {title?: string; fontSize?: number; focus?: TextFocus; _content?: string; _focus?: [number, number]};
export type ChatMessage = {role: 'user' | 'assistant'; text?: string; file?: string; code?: boolean; _content?: string};

export type Visual =
  | ({type: 'editor'; file: string; paths?: string[]} & TextOptions)
  | ({type: 'chat'; messages: ChatMessage[]; message?: number} & TextOptions)
  | ({type: 'agent-panel'; prompt?: string; file?: string} & TextOptions)
  | {type: 'file-tree'; paths: string[]; selectedPath?: string; title?: string; fontSize?: number}
  | {type: 'title'; title: string; subtitle?: string; emoji?: string}
  | ({type: 'screenshot'; src: string; highlight?: Highlight; zoom?: number; caption?: string; cursor?: boolean} & MediaOpts)
  | ({type: 'video'; src: string; startFrom?: number; muted?: boolean; caption?: string; zoom?: number; highlight?: Highlight; cursor?: boolean} & MediaOpts)
  | {type: 'code'; code: string; language?: string; filename?: string; highlightLines?: number[]}
  | {type: 'steps'; title?: string; steps: string[]}
  | {type: 'flow'; title?: string; nodes: string[]}
  | ({type: 'image'; src: string; caption?: string} & MediaOpts)
  | {type: 'product'; image?: string; name: string; price?: string; oldPrice?: string; tagline?: string; badges?: string[]}
  | {type: 'cta'; headline: string; sub?: string; contacts?: {icon?: string; text: string}[]; button?: string}
  | {type: 'logo-intro'; logo?: string; name: string; tagline?: string}
  | {type: 'none'};

// Timing ng isang caption word (whitespace token ng line.text). Tingnan ang docs/TIMELINE.md.
// start/end: segundo mula sa simula ng audio ng linya. charStart/charEnd: posisyon sa line.text (kasama ang *).
export type WordTiming = {text: string; start: number; end: number; charStart: number; charEnd: number};

export type TimelineLine = {
  who: string;
  text: string; // caption text (may contain *English term* markup)
  audio: string; // path relative to public/
  startFrame: number; // absolute frame
  durationInFrames: number;
  emotion?: string;
  highlight?: Highlight; // per-line override for screenshot highlight
  step?: number; // per-line reveal index for steps/flow
  click?: boolean; // screenshot: cursor clicks the highlight (ripple + click sound)
  focus?: TextFocus;
  _focus?: [number, number]; // generated from heading/range on every render
  message?: number;
  copy?: boolean;
  selectedPath?: string;
  words?: WordTiming[]; // word timings (wala sa lumang timeline.json → estimate ang captions)
  wordTiming?: string; // pinagmulan: "edge" | "azure" | "elevenlabs" | "estimate" | "provider-scaled"
};

export type TimelineScene = {
  visual: Visual;
  background?: string; // optional image behind this scene (path in public/), or 'none'
  backgroundDim?: number; // darken more (or less) for this scene, e.g. 0.55 for text-heavy CTA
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
  background?: string | null; // optional image behind the whole video (scenes can override)
  backgroundDim?: number; // darken the background so captions stay readable (default 0.35)
  sfx?: boolean; // click / scroll / whoosh sound effects (default on)
  sfxVolume?: number;
  characters: Record<string, CharacterInfo>;
  scenes: TimelineScene[];
  durationInFrames: number;
};

export type VideoProps = {project: string; timeline?: Timeline};
