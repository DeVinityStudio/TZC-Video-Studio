import type {WordTiming} from './types';

// Splits a caption line into short chunks (2–4 words) using the real word timings (docs/TIMELINE.md).
//  - breaks at natural pauses: sentence end (. ! ?), commas and the like, or a silence > 0.35s
//  - never splits a multi-word *English term* ("*Add Product*")
//  - avoids lonely one-word chunks by merging them into a neighbour
export type ChunkWord = WordTiming & {term: boolean};
export type Chunk = {words: ChunkWord[]; start: number; end: number};

const SENTENCE_END = /[.!?…]["'’)]*$/;
const SOFT_BREAK = /[,;:—–-]["'’)]*$/;
const PAUSE_SEC = 0.35;
const MARKERS = new Set(['sa', 'ang', 'ng', 'mga', 'si', 'ni', 'kay', 'na', 'at', 'ay', 'para', 'nang', 'kung', 'pag', 'yung', 'ung', 'the', 'a', 'an', 'to', 'of']);

export const markTerms = (text: string, words: WordTiming[]): ChunkWord[] => {
  const spans: [number, number][] = [];
  for (const m of text.matchAll(/\*[^*]+\*/g)) spans.push([m.index!, m.index! + m[0].length]);
  return words.map((w) => ({...w, term: spans.some(([a, b]) => w.charStart < b && w.charEnd > a)}));
};

// Words that belong to the same *term* stay together as one unit.
const units = (words: ChunkWord[], text: string): ChunkWord[][] => {
  const spans: [number, number][] = [];
  for (const m of text.matchAll(/\*[^*]+\*/g)) spans.push([m.index!, m.index! + m[0].length]);
  const spanOf = (w: ChunkWord) => spans.findIndex(([a, b]) => w.charStart < b && w.charEnd > a);
  const out: ChunkWord[][] = [];
  let lastSpan = -1;
  for (const w of words) {
    const s = w.term ? spanOf(w) : -1;
    if (s >= 0 && s === lastSpan && out.length) out[out.length - 1].push(w);
    else out.push([w]);
    lastSpan = s;
  }
  return out;
};

export const makeChunks = (text: string, words: WordTiming[], maxWords = 4): Chunk[] => {
  const marked = markTerms(text, words);
  const groups: ChunkWord[][] = [];
  let cur: ChunkWord[] = [];
  const us = units(marked, text);
  const isMarker = (w: ChunkWord) => !w.term && !/[.,!?;:]$/.test(w.text) && MARKERS.has(w.text.toLowerCase().replace(/[^a-zñ]/g, ''));
  us.forEach((u, i) => {
    if (cur.length && cur.length + u.length > maxWords) {
      // a marker at the end ("... tayo sa") moves with the next words ("sa Login page.")
      const carry = cur.length > 1 && isMarker(cur[cur.length - 1]) ? [cur.pop()!] : [];
      groups.push(cur);
      cur = carry;
    }
    cur.push(...u);
    const last = u[u.length - 1];
    const next = us[i + 1]?.[0];
    const pause = next ? next.start - last.end : 0;
    if (SENTENCE_END.test(last.text)) {
      groups.push(cur);
      cur = [];
    } else if (cur.length >= 2 && (SOFT_BREAK.test(last.text) || pause > PAUSE_SEC)) {
      groups.push(cur);
      cur = [];
    }
  });
  if (cur.length) groups.push(cur);

  // merge lonely one-word chunks (unless it is a whole sentence or a term)
  for (let i = 0; i < groups.length; i++) {
    const g = groups[i];
    if (g.length !== 1 || groups.length === 1) continue;
    const prev = groups[i - 1];
    const next = groups[i + 1];
    if (prev && prev.length + 1 <= maxWords && !SENTENCE_END.test(prev[prev.length - 1].text)) {
      prev.push(...g);
      groups.splice(i--, 1);
    } else if (next && next.length + 1 <= maxWords && !SENTENCE_END.test(g[0].text)) {
      next.unshift(...g);
      groups.splice(i--, 1);
    } else if (prev && prev.length >= 3 && !SENTENCE_END.test(prev[prev.length - 1].text) && !prev[prev.length - 1].term) {
      g.unshift(prev.pop()!); // "puro papel at Excel | pa!" → "puro papel at | Excel pa!"
    }
  }
  // Tagalog markers ("sa", "ang", "ng"...) belong with the word after them: "tayo sa | Login" → "tayo | sa Login"
  for (let i = 0; i < groups.length - 1; i++) {
    const g = groups[i];
    const last = g[g.length - 1];
    const bare = last.text.toLowerCase().replace(/[^a-zñ]/g, '');
    if (g.length > 1 && MARKERS.has(bare) && !/[.,!?;:]$/.test(last.text) && !last.term && groups[i + 1].length < maxWords) {
      groups[i + 1].unshift(g.pop()!);
    }
  }
  return groups.map((g) => ({words: g, start: g[0].start, end: g[g.length - 1].end}));
};
