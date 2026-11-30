// I Ching engine: casting, changing lines, related hexagrams and reading rules. Pure functions, unit tested.
import { HEXAGRAMS, TRIGRAM_BY_CODE, hexNumber } from './data.js';

// Line values as in the classic method: 6 old yin (changing), 7 young yang, 8 young yin, 9 old yang (changing).
export const LINE_VALUES = {
  6: { yang: false, changing: true, name: 'Old yin', zh: '老陰', mark: '×' },
  7: { yang: true, changing: false, name: 'Young yang', zh: '少陽', mark: '' },
  8: { yang: false, changing: false, name: 'Young yin', zh: '少陰', mark: '' },
  9: { yang: true, changing: true, name: 'Old yang', zh: '老陽', mark: '○' },
};
export const isYang = (v) => v === 7 || v === 9;
export const isChanging = (v) => v === 6 || v === 9;

/** Primary hexagram number from six line values (bottom → top). */
export const primaryOf = (values) => hexNumber(values.map((v) => (isYang(v) ? 1 : 0)));
/** Relating (changed) hexagram: every changing line turns into its opposite. */
export const relatingOf = (values) => hexNumber(values.map((v) => (isChanging(v) ? !isYang(v) : isYang(v)) ? 1 : 0));
/** Positions (1–6) of the changing lines. */
export const changingLines = (values) => values.map((v, i) => (isChanging(v) ? i + 1 : 0)).filter(Boolean);

export const linesOf = (n) => HEXAGRAMS[n].lines;
/** The trigram made by three lines starting at line `from` (1-based). */
export const trigramAt = (lines, from) => TRIGRAM_BY_CODE[lines[from - 1] + 2 * lines[from] + 4 * lines[from + 1]];

/** Nuclear hexagram (互卦): lines 2–4 become the lower, lines 3–5 the upper trigram. */
export function nuclearOf(n) {
  const l = linesOf(n);
  return hexNumber([l[1], l[2], l[3], l[2], l[3], l[4]]);
}
/** Inverse hexagram (綜卦): the figure turned upside down. */
export const inverseOf = (n) => hexNumber([...linesOf(n)].reverse());
/** Opposite hexagram (錯卦): every line changed. */
export const oppositeOf = (n) => hexNumber(linesOf(n).map((x) => 1 - x));
/** The King Wen partner: hexagrams come in pairs (1–2, 3–4 …). */
export const partnerOf = (n) => (n % 2 ? n + 1 : n - 1);

/** Properties of line `pos` (1–6) in hexagram n: correct place, centre, correspondence and holding together. */
export function lineInfo(n, pos) {
  const l = linesOf(n);
  const yang = !!l[pos - 1];
  const correct = (pos % 2 === 1) === yang; // yang belongs in odd places, yin in even places
  const central = pos === 2 || pos === 5;
  const partner = pos <= 3 ? pos + 3 : pos - 3;
  const corresponds = l[partner - 1] !== l[pos - 1]; // corresponding lines respond when one is yin and one is yang
  return { pos, yang, correct, central, partner, corresponds };
}

// ---------- casting ----------
/** Small seedable random generator (mulberry32) so casts can be tested and replayed. */
export function rng(seed = Date.now()) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Cryptographically random numbers when available (real casts), otherwise Math.random. */
export function randomSource() {
  const c = globalThis.crypto;
  if (c?.getRandomValues) return () => { const a = new Uint32Array(1); c.getRandomValues(a); return a[0] / 4294967296; };
  return Math.random;
}

/** Three-coin method: heads (yang side) counts 3, tails counts 2. Returns { coins: [3|2 ×3], value: 6–9 }. */
export function tossCoins(rand) {
  const coins = [0, 1, 2].map(() => (rand() < 0.5 ? 3 : 2));
  return { coins, value: coins[0] + coins[1] + coins[2] };
}

/**
 * Yarrow-stalk method with 50 stalks (one set aside): three "changes" per line.
 * Each change: divide the stalks at random, take one from the right hand, count both heaps off by fours and
 * set aside the remainders. What is left after three changes, divided by four, is the line (6–9).
 * Returns { steps: [{ left, right, removed, remaining }], value }.
 */
export function yarrowLine(rand) {
  let stalks = 49; const steps = [];
  for (let i = 0; i < 3; i++) {
    const left = 1 + Math.floor(rand() * (stalks - 2)); // both heaps non-empty, the right one keeps ≥ 1 after taking one
    let right = stalks - left;
    right -= 1; // one stalk taken from the right heap and held between the fingers
    const remL = left % 4 || 4, remR = right % 4 || 4;
    const removed = 1 + remL + remR;
    stalks -= removed;
    steps.push({ left, right: right + 1, removed, remaining: stalks });
  }
  return { steps, value: stalks / 4 };
}

/** Cast a full hexagram (six lines, bottom first) with 'coins' or 'yarrow'. */
export function cast(method, rand = randomSource()) {
  const lines = [];
  for (let i = 0; i < 6; i++) lines.push(method === 'yarrow' ? yarrowLine(rand) : tossCoins(rand));
  return lines.map((x) => x.value);
}

/** Exact probability of each line value for both methods (for the lessons). */
export const PROBABILITIES = {
  coins: { 6: 1 / 8, 7: 3 / 8, 8: 3 / 8, 9: 1 / 8 },
  yarrow: { 6: 1 / 16, 7: 5 / 16, 8: 7 / 16, 9: 3 / 16 },
};

// ---------- which texts to read ----------
/**
 * The widely used reading rules (after Zhu Xi, 12th century) for any number of changing lines.
 * Returns { focus: [{ hex, line? , main }], rule } – line omitted means the Judgment of that hexagram.
 */
export function readingFocus(values) {
  const p = primaryOf(values), r = relatingOf(values), ch = changingLines(values);
  const still = [1, 2, 3, 4, 5, 6].filter((x) => !ch.includes(x));
  switch (ch.length) {
    case 0: return { rule: 'none', focus: [{ hex: p, main: true }] };
    case 1: return { rule: 'one', focus: [{ hex: p, line: ch[0], main: true }] };
    case 2: return { rule: 'two', focus: [{ hex: p, line: ch[1], main: true }, { hex: p, line: ch[0], main: false }] };
    case 3: return { rule: 'three', focus: [{ hex: p, main: true }, { hex: r, main: false }] };
    case 4: return { rule: 'four', focus: [{ hex: r, line: still[0], main: true }, { hex: r, line: still[1], main: false }] };
    case 5: return { rule: 'five', focus: [{ hex: r, line: still[0], main: true }] };
    default:
      if (p === 1 || p === 2) return { rule: 'six-special', focus: [{ hex: p, line: 7, main: true }] }; // "use nines" / "use sixes"
      return { rule: 'six', focus: [{ hex: r, main: true }] };
  }
}
export const RULE_TEXT = {
  none: 'No changing lines: the situation is stable. Read the Judgment and the Image of the hexagram.',
  one: 'One changing line: it is the heart of the answer. Read its line text in the primary hexagram.',
  two: 'Two changing lines: read both line texts; the upper one carries more weight.',
  three: 'Three changing lines: read the Judgments of both hexagrams; the primary one describes where you stand, the relating one where things are heading.',
  four: 'Four changing lines: read the two lines that do NOT change, in the relating hexagram; the lower one carries more weight.',
  five: 'Five changing lines: read the one line that does not change, in the relating hexagram.',
  six: 'All six lines change: the situation turns completely. Read the Judgment of the relating hexagram.',
  'six-special': 'All six lines change in Qian or Kun: read the special seventh text of this hexagram.',
};

/** Hexagram of the day: the same for everyone on a given date, a study prompt (not a reading). */
export function hexagramOfDay(date = new Date()) {
  const d = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  // Step through the 64 with a stride coprime to 64 so neighbours in the sequence don't follow each other.
  return ((d * 27) % 64 + 64) % 64 + 1;
}
