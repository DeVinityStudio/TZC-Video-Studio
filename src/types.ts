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
export type PhoneAction = {from: number; to: number; at?: number; cue?: string; box: Highlight; point?: [number, number]; zoom?: number; spotlight?: boolean; loupe?: boolean; outline?: boolean};
export type PhoneRecording = {start: number; end: number; actions?: PhoneAction[]};
type TextOptions = {title?: string; fontSize?: number; focus?: TextFocus; _content?: string; _focus?: [number, number]};
// showAs: ipinapakitang text na papalitan (hal. {"unang-video": "aking-video"}); _file/_paths/_selectedPath = resulta
type ShowAs = {showAs?: Record<string, string>; _file?: string; _paths?: string[]; _selectedPath?: string};
export type ChatMessage = {role: 'user' | 'assistant'; text?: string; file?: string; code?: boolean; _content?: string};

export type Visual =
  | ({type: 'editor'; file: string; paths?: string[]} & TextOptions & ShowAs)
  | ({type: 'chat'; messages: ChatMessage[]; message?: number} & TextOptions)
  | ({type: 'agent-panel'; prompt?: string; file?: string} & TextOptions & ShowAs)
  | ({type: 'file-tree'; paths: string[]; selectedPath?: string; title?: string; fontSize?: number} & ShowAs)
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
  // ---- Style 2.0 components. Items reveal when they are mentioned (word timings); "cue" = word to wait for.
  | {type: 'pros-cons'; title?: string; pros: Item[]; cons: Item[]; prosLabel?: string; consLabel?: string}
  | {type: 'ranking'; title?: string; items: RankItem[]}
  | {type: 'chips'; title?: string; chips: Item[]}
  | {type: 'comparison'; title?: string; columns: string[]; rows: CompareRow[]; highlight?: number}
  | {type: 'checklist'; title?: string; items: Item[]}
  | {type: 'timeline'; title?: string; nodes: TimelineNode[]}
  | {type: 'bar-chart'; title?: string; bars: Bar[]; unit?: string; max?: number}
  | {type: 'strike'; from: string; to: string; before?: string; after?: string; cue?: string; title?: string}
  | {type: 'cta-button'; label: string; sub?: string; icon?: string; cue?: string}
  | {type: 'terminal'; title?: string; prompt?: string; lines: TerminalLine[]}
  // ---- Story (cinematic) components
  | {type: 'story'; src: string; label?: string; sub?: string; walk?: 'in' | 'none'}
  | {type: 'phone'; src?: string; appIcon?: string; appName?: string; time?: string; date?: string; notification?: PhoneNotification; cue?: string; layout?: 'center' | 'callout' | 'demo' | 'side'; recording?: PhoneRecording; step?: number; label?: string; kicker?: string; sub?: string; url?: string; platform?: string; hero?: boolean; camera?: 'still'; chips?: string[]; browser?: 'chrome' | 'safari'; scroll?: {start?: number; end?: number; focus?: Highlight}; size?: {w: number; h: number}; caption?: string; statusBar?: boolean; notch?: boolean; focus?: {x:number;y:number;w:number;h:number;label?:string}; tap?: {x:number;y:number;at?:number;label?:string}}
  | {type: 'desktop-window'; src?: string; title?: string; url?: string; states?: SyncState[]; shots?: {src: string; cue?: string; tone?: 'success' | 'info'}[]; noInternet?: {cue?: string}; caption?: string}
  | {type: 'paper-chat'; title?: string; papers?: number; messages: PaperChatMessage[]}
  | {type: 'kinetic'; lines: Item[]; sub?: string}
  | {type: 'none'};

export type PhoneNotification = {title: string; body: string; app?: string; when?: string};
export type SyncState = {label: string; tone?: 'warning' | 'info' | 'success' | 'neutral'; cue?: string; wifi?: boolean};
export type PaperChatMessage = {text?: string; photo?: boolean; from?: string; cue?: string};
// Scene-level extras (story mode)
export type CastSlots = {left?: string; right?: string};
export type Weather = {rain?: number; wind?: number; lightning?: boolean | number; dark?: number; signal?: 'full' | 'fade' | 'none' | 'back'};

// An item is plain text, or {text, cue}: cue = the spoken word that makes it appear (default: its first word).
export type Item = string | {text: string; cue?: string; icon?: string};
export type RankItem = {name: string; icon?: string; image?: string; note?: string; cue?: string};
export type CompareRow = {label: string; values: string[]; cue?: string};
export type TimelineNode = {label: string; text?: string; cue?: string};
export type Bar = {label: string; value: number; display?: string; cue?: string; color?: string};
export type TerminalLine = {cmd?: string; out?: string; highlight?: string; cue?: string};

export type Pose = 'idle' | 'point' | 'thumbs-up' | 'think' | 'explain' | 'wave' | 'hold';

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
  _selectedPath?: string; // ipinapakitang selectedPath (showAs)
  pose?: Pose; // character pose for this line (auto when missing)
  title?: string; // beat title shown at the top from this line on
  words?: WordTiming[]; // word timings (wala sa lumang timeline.json → estimate ang captions)
  wordTiming?: string; // pinagmulan: "edge" | "azure" | "elevenlabs" | "estimate" | "provider-scaled"
};

export type TimelineScene = {
  visual: Visual;
  title?: string; // beat title shown at the top during this scene
  background?: string; // optional image behind this scene (path in public/), or 'none'
  backgroundDim?: number; // darken more (or less) for this scene, e.g. 0.55 for text-heavy CTA
  startFrame: number;
  durationInFrames: number;
  lines: TimelineLine[];
  cast?: CastSlots; // who is on screen in this scene (inherits from the scene before when missing)
  weather?: Weather; // rain / wind / lightning / no-signal overlay
  ambience?: 'rain' | 'storm' | 'none'; // looped background sound
};

export type CharacterInfo = {
  name: string;
  color: string;
  look?: import('./ChibiSvg').Look;
  side: 'left' | 'right';
  // Optional custom art. Any of these may be PNG/WebP (static) or WebM/MOV (animated, with alpha).
  images?: (ArtSet & {poses?: Partial<Record<Pose, ArtSet>>}) | null;
};
export type ArtSet = {idle?: string; talk?: string; blink?: string};

export type Theme = {
  name: string; // 'tzc-light' | 'tzc-dark' | 'brand'
  mode: 'light' | 'dark';
  background: string;
  panel: string;
  surface: string; // cards and pills on the background
  text: string;
  muted: string;
  accent: string; // TZC yellow (or brand accent)
  primary: string; // TZC purple (or brand colour)
  good: string;
  bad: string;
};
export type CaptionStyle = 'chunk' | 'bubble' | 'subtitle';
export type Series = {handle?: string; brand?: string; episode?: number | string; total?: number; next?: string};

export type Timeline = {
  title: string;
  fps: number;
  width: number;
  height: number;
  format: 'vertical' | 'horizontal';
  lipsync: 'audio' | 'synthetic';
  theme: Theme; // old timelines may only have background/panel/accent/text: use resolveTheme()
  captions?: {style?: CaptionStyle; maxWords?: number};
  mode?: 'dialogue' | 'narrator';
  narrator?: string;
  series?: Series;
  preset?: string;
  ttsProvider?: string;
  music?: string | null;
  musicVolume?: number;
  watermark?: string | null;
  watermarkLogo?: string | null;
  background?: string | null; // optional image behind the whole video (scenes can override)
  backgroundDim?: number; // darken the background so captions stay readable (default 0.35)
  sfx?: boolean; // click / scroll / whoosh sound effects (default on)
  sfxVolume?: number;
  characters: Record<string, CharacterInfo>;
  tags?: Record<string, string>; // name-tag subtitle per character, e.g. {"liza": "CSWDO"}
  scenes: TimelineScene[];
  durationInFrames: number;
};

export type VideoProps = {project: string; timeline?: Timeline};


