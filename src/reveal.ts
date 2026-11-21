import type {Item, TimelineScene} from './types';

// When should each item of a list-like visual appear? (frames, relative to the scene start)
// An item appears when its cue word is spoken in the scene's lines (real word timings from timeline.json):
//   cue = item.cue, or else the item's first word. Matching ignores case, * and punctuation.
// If the cue is never said: the line with "step": i, else the i-th line, else shortly after the previous item.
// Items never appear before the item above them (reading order).
const norm = (s: string) => s.toLowerCase().replace(/[*_]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export const itemText = (it: Item) => (typeof it === 'string' ? it : it.text);
// Default cue: the first meaningful word (3+ letters) of the item; an explicit "cue" wins.
const firstWord = (s?: string) => (s ? norm(s).split(' ').find((w) => w.length >= 3) ?? norm(s).split(' ')[0] : undefined);
export const itemCue = (it: Item | {cue?: string; name?: string; label?: string; text?: string}): string | undefined =>
  typeof it === 'string' ? firstWord(it) : it.cue ?? firstWord((it as any).name ?? (it as any).label ?? (it as any).text);

type Spoken = {word: string; frame: number};

const spokenWords = (scene: TimelineScene, fps: number): Spoken[] => {
  const out: Spoken[] = [];
  for (const line of scene.lines) {
    const base = line.startFrame - scene.startFrame;
    // "i-test" → "i", "test" (same time) so a cue "test" matches
    const push = (text: string, frame: number) => norm(text).split(' ').filter(Boolean).forEach((word) => out.push({word, frame}));
    if (line.words?.length) for (const w of line.words) push(w.text, base + Math.round(w.start * fps));
    else for (const w of line.text.split(/\s+/)) push(w, base);
  }
  return out;
};

export const revealFrames = (scene: TimelineScene, cues: (string | undefined)[], fps: number, opts: {useCue?: boolean; gap?: number} = {}): number[] => {
  const {useCue = true, gap = 12} = opts;
  const words = spokenWords(scene, fps);
  const out: number[] = [];
  let cursor = 0;
  let prev = 0;
  cues.forEach((cue, i) => {
    let at: number | undefined;
    const c = cue && useCue ? norm(cue).split(' ').filter(Boolean) : [];
    if (c.length) {
      for (let k = cursor; k < words.length; k++) {
        const ok = c.every((cw, j) => {
          const w = words[k + j]?.word;
          return !!w && (w === cw || (cw.length >= 4 && w.startsWith(cw)) || (w.length >= 4 && cw.startsWith(w) && j === c.length - 1));
        });
        if (ok) {
          at = words[k].frame;
          cursor = k + 1;
          break;
        }
      }
    }
    if (at === undefined) {
      const stepLine = scene.lines.find((l) => l.step === i);
      const line = stepLine ?? scene.lines[i];
      at = line ? line.startFrame - scene.startFrame : prev + gap;
    }
    at = Math.max(at, i === 0 ? 0 : prev + 2);
    out.push(at);
    prev = at;
  });
  return out;
};
