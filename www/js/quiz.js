// Endless quiz: question generators. A question is { q, fig?, opts, a, ex };
// fig and each option may be a string or a figure { type: 'trigram', key } / { type: 'hex', n, values? }.
import { TRIGRAMS, HEXAGRAMS, TRIGRAM_BY_KEY } from './data.js';
import { TEXTS as texts } from './texts.js';
import { relatingOf, primaryOf, nuclearOf, oppositeOf, inverseOf, LINE_VALUES } from './iching.js';

export const CATEGORIES = [
  { id: 'trigrams', zh: '八卦', name: 'Trigrams', desc: 'Names, images and qualities of the eight trigrams' },
  { id: 'build', zh: '重卦', name: 'Building hexagrams', desc: 'Which two trigrams make which hexagram' },
  { id: 'names', zh: '卦名', name: 'Hexagram names', desc: 'Recognise the 64 hexagrams by their figure' },
  { id: 'change', zh: '變', name: 'Changing lines', desc: 'Line values, relating and hidden hexagrams' },
  { id: 'meaning', zh: '義', name: 'Meanings', desc: 'What each hexagram is about' },
  { id: 'mixed', zh: '雜', name: 'Mixed', desc: 'A bit of everything' },
];

const pickN = (arr, n, rand, exclude = []) => {
  const pool = arr.filter((x) => !exclude.includes(x)); const out = [];
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
  return out;
};
const shuffle = (arr, rand) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Build a question from the right answer and wrong answers (all of the same kind). */
function mc(q, right, wrong, ex, rand, fig) {
  const opts = shuffle([right, ...wrong], rand);
  return { q, fig, opts, a: opts.indexOf(right), ex };
}
const hexLabel = (n) => `${n} ${HEXAGRAMS[n].name} (${HEXAGRAMS[n].py})`;
const triLabel = (t) => `${t.nature} – ${t.py} ${t.zh}`;
const hexNs = Array.from({ length: 64 }, (_, i) => i + 1);

const GEN = {
  trigrams: [
    (r) => { const [t, ...w] = pickN(TRIGRAMS, 4, r); return mc('Which trigram is this?', triLabel(t), w.map(triLabel), t.desc, r, { type: 'trigram', key: t.key }); },
    (r) => { const [t, ...w] = pickN(TRIGRAMS, 4, r); return mc(`Which figure is ${t.nature} (${t.py})?`, { type: 'trigram', key: t.key }, w.map((x) => ({ type: 'trigram', key: x.key })), t.desc, r); },
    (r) => { const [t, ...w] = pickN(TRIGRAMS, 4, r); return mc(`Which quality belongs to ${t.nature} ${t.zh}?`, t.quality, w.map((x) => x.quality), `${t.nature}: ${t.quality.toLowerCase()}.`, r, { type: 'trigram', key: t.key }); },
    (r) => { const [t, ...w] = pickN(TRIGRAMS, 4, r); return mc(`Which family member is ${t.nature} ${t.zh}?`, t.family, w.map((x) => x.family), `${t.nature} is the ${t.family.toLowerCase()}.`, r, { type: 'trigram', key: t.key }); },
    (r) => { const [t, ...w] = pickN(TRIGRAMS, 4, r); return mc(`Later Heaven: which trigram sits in the ${t.dirLater}?`, triLabel(t), w.map(triLabel), `In the Later Heaven arrangement ${t.nature} is in the ${t.dirLater.toLowerCase()} (${t.season.toLowerCase()}).`, r); },
    (r) => { const [t, ...w] = pickN(TRIGRAMS, 4, r); return mc(`Which animal is linked to ${t.nature} ${t.zh}?`, t.animal, w.map((x) => x.animal), `${t.nature}: ${t.animal.toLowerCase()}.`, r, { type: 'trigram', key: t.key }); },
  ],
  build: [
    (r) => { const [n, ...w] = pickN(hexNs, 4, r); const h = HEXAGRAMS[n]; const up = TRIGRAM_BY_KEY[h.upper], lo = TRIGRAM_BY_KEY[h.lower];
      return mc(`${up.nature} over ${lo.nature} makes which hexagram?`, hexLabel(n), w.map(hexLabel), `${up.nature} ${up.zh} above, ${lo.nature} ${lo.zh} below: ${hexLabel(n)}.`, r); },
    (r) => { const n = 1 + Math.floor(r() * 64); const h = HEXAGRAMS[n]; const lo = TRIGRAM_BY_KEY[h.lower];
      return mc(`What is the lower trigram of ${hexLabel(n)}?`, triLabel(lo), pickN(TRIGRAMS, 3, r, [lo]).map(triLabel), `Lines 1–3 form ${lo.nature} ${lo.zh}.`, r, { type: 'hex', n }); },
    (r) => { const n = 1 + Math.floor(r() * 64); const h = HEXAGRAMS[n]; const up = TRIGRAM_BY_KEY[h.upper];
      return mc(`What is the upper trigram of ${hexLabel(n)}?`, triLabel(up), pickN(TRIGRAMS, 3, r, [up]).map(triLabel), `Lines 4–6 form ${up.nature} ${up.zh}.`, r, { type: 'hex', n }); },
  ],
  names: [
    (r) => { const [n, ...w] = pickN(hexNs, 4, r); return mc('Which hexagram is this?', hexLabel(n), w.map(hexLabel), `${HEXAGRAMS[n].zh}: ${TRIGRAM_BY_KEY[HEXAGRAMS[n].upper].nature} over ${TRIGRAM_BY_KEY[HEXAGRAMS[n].lower].nature}.`, r, { type: 'hex', n }); },
    (r) => { const [n, ...w] = pickN(hexNs, 4, r); return mc(`Which figure is ${hexLabel(n)}?`, { type: 'hex', n }, w.map((x) => ({ type: 'hex', n: x })), `${TRIGRAM_BY_KEY[HEXAGRAMS[n].upper].nature} over ${TRIGRAM_BY_KEY[HEXAGRAMS[n].lower].nature}.`, r); },
    (r) => { const [n, ...w] = pickN(hexNs, 4, r); return mc(`Which hexagram has the number ${n}?`, `${HEXAGRAMS[n].name} ${HEXAGRAMS[n].zh}`, w.map((x) => `${HEXAGRAMS[x].name} ${HEXAGRAMS[x].zh}`), hexLabel(n), r); },
  ],
  change: [
    (r) => { const v = [6, 7, 8, 9][Math.floor(r() * 4)]; const L = LINE_VALUES[v];
      return mc(`What is a line with the value ${v}?`, `${L.name}${L.changing ? ' (changing)' : ''}`, [6, 7, 8, 9].filter((x) => x !== v).map((x) => `${LINE_VALUES[x].name}${LINE_VALUES[x].changing ? ' (changing)' : ''}`),
        v % 2 ? `Odd values are yang; ${v === 9 ? '9 is old yang and changes to yin' : '7 is young yang and stays'}.` : `Even values are yin; ${v === 6 ? '6 is old yin and changes to yang' : '8 is young yin and stays'}.`, r); },
    (r) => { // relating hexagram of a cast with exactly one or two changing lines
      const values = Array.from({ length: 6 }, () => (r() < 0.5 ? 7 : 8));
      const k = 1 + Math.floor(r() * 2); pickN([0, 1, 2, 3, 4, 5], k, r).forEach((i) => { values[i] = values[i] === 7 ? 9 : 6; });
      const p = primaryOf(values), rel = relatingOf(values);
      return mc('This cast has changing lines (○ and ×). Which is the relating hexagram?', hexLabel(rel), pickN(hexNs, 3, r, [rel, p]).map(hexLabel), `Turn each changing line into its opposite: ${hexLabel(p)} becomes ${hexLabel(rel)}.`, r, { type: 'hex', n: p, values }); },
    (r) => { const n = 1 + Math.floor(r() * 64); const nu = nuclearOf(n);
      return mc(`What is the nuclear hexagram of ${hexLabel(n)}?`, hexLabel(nu), pickN(hexNs, 3, r, [nu]).map(hexLabel), `Lines 2–4 and 3–5 make ${hexLabel(nu)}.`, r, { type: 'hex', n }); },
    (r) => { const n = 1 + Math.floor(r() * 64); const o = oppositeOf(n);
      return mc(`Change every line of ${hexLabel(n)}. Which hexagram do you get?`, hexLabel(o), pickN(hexNs, 3, r, [o, n]).map(hexLabel), `The opposite (錯) of ${n} is ${hexLabel(o)}.`, r, { type: 'hex', n }); },
    (r) => { let n; do { n = 1 + Math.floor(r() * 64); } while (inverseOf(n) === n); const i = inverseOf(n);
      return mc(`Turn ${hexLabel(n)} upside down. Which hexagram do you get?`, hexLabel(i), pickN(hexNs, 3, r, [i, n]).map(hexLabel), `The inverse (綜) of ${n} is ${hexLabel(i)}.`, r, { type: 'hex', n }); },
  ],
};
GEN.meaning = [
  (r) => { const [n, ...w] = pickN(hexNs, 4, r); return mc(`“${texts[n].brief}” – which hexagram is this?`, hexLabel(n), w.map(hexLabel), `${hexLabel(n)}: ${texts[n].kw.join(', ')}.`, r); },
  (r) => { const [n, ...w] = pickN(hexNs, 4, r); return mc(`Which keywords belong to ${hexLabel(n)}?`, texts[n].kw.join(', '), w.map((x) => texts[x].kw.join(', ')), texts[n].brief, r, { type: 'hex', n }); },
];

/** A round of `count` questions from one category (or 'mixed'). */
export function makeRound(cat, count = 10, rand = Math.random) {
  const cats = Object.keys(GEN);
  const out = [];
  for (let i = 0; i < count; i++) {
    const c = cat === 'mixed' ? cats[Math.floor(rand() * cats.length)] : cat;
    const gens = GEN[c];
    out.push(gens[Math.floor(rand() * gens.length)](rand));
  }
  return out;
}
