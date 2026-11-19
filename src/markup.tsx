// "*Login*" in script text = English term / UI label. Shown highlighted in captions.
// A multi-word term ("*Add Product*") stays one token; trailing punctuation sticks to the word before it.
export type Token = {word: string; term: boolean};

export const tokenize = (text: string): Token[] => {
  const out: Token[] = [];
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  for (const p of parts) {
    const term = p.startsWith('*') && p.endsWith('*');
    if (term) {
      out.push({word: p.slice(1, -1), term: true});
      continue;
    }
    const glued = /^[.,!?;:)'"’]+/.exec(p);
    let rest = p;
    if (glued && out.length) {
      out.push({word: glued[0], term: false, ...{glue: true}} as Token);
      rest = p.slice(glued[0].length);
    }
    for (const w of rest.split(/\s+/).filter(Boolean)) out.push({word: w, term: false});
  }
  return out;
};
