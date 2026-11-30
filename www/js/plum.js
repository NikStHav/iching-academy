// Plum Blossom numerology (梅花易數), traditionally attributed to Shao Yong (11th century).
// A hexagram is built from numbers – the lunar date and hour, or numbers that come to you – instead of coins.
// Trigram numbers follow the Earlier Heaven order: 1 Qian, 2 Dui, 3 Li, 4 Zhen, 5 Xun, 6 Kan, 7 Gen, 8 Kun.
import { TRIGRAMS, hexNumber } from './data.js';
import { lunarDate } from './astro.js';

export const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
export const BRANCH_ANIMALS = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
const mod1 = (n, m) => ((n - 1) % m + m) % m + 1; // 1…m, so a remainder of 0 counts as m

/** Trigram for a Plum Blossom number (remainder after dividing by 8; 0 counts as 8). */
export const trigramOfNumber = (n) => TRIGRAMS[mod1(n, 8) - 1];

/** Build the cast: upper and lower trigram numbers and the moving line (1–6). Returns line values like a normal cast. */
export function plumCast(upperNum, lowerNum, movingNum) {
  const up = trigramOfNumber(upperNum), lo = trigramOfNumber(lowerNum), moving = mod1(movingNum, 6);
  const lines = [...lo.lines, ...up.lines];
  const values = lines.map((x, i) => (i + 1 === moving ? (x ? 9 : 6) : (x ? 7 : 8)));
  return { upper: up.key, lower: lo.key, moving, values, hex: hexNumber(lines) };
}

/** Number method: two numbers (e.g. the first two that come to mind). Upper = a, lower = b, moving line = a + b. */
export function plumNumbers(a, b) {
  return { kind: 'numbers', inputs: { a, b }, sums: { upper: a, lower: b, moving: a + b }, ...plumCast(a, b, a + b) };
}

/** Number of the Chinese double hour (子 = 1 for 23:00–00:59 … 亥 = 12). */
export const hourNumber = (hour) => Math.floor((hour + 1) / 2) % 12 + 1;

/**
 * Time method (年月日時起卦): year branch number + lunar month + lunar day → upper trigram;
 * the same plus the hour number → lower trigram and moving line.
 */
export function plumTime(date = new Date()) {
  const lunar = lunarDate(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const yearNum = ((lunar.year - 4) % 12 + 12) % 12 + 1; // 子 (Rat) year = 1
  const hourNum = hourNumber(date.getHours());
  const upper = yearNum + lunar.month + lunar.day, total = upper + hourNum;
  return { kind: 'time', inputs: { yearNum, month: lunar.month, day: lunar.day, hourNum, leap: lunar.leap, label: lunar.label, lunarYear: lunar.year },
    sums: { upper, lower: total, moving: total }, ...plumCast(upper, total, total) };
}

// Five phases of the trigrams and their cycles.
const PHASE = { qian: 'Metal', dui: 'Metal', li: 'Fire', zhen: 'Wood', xun: 'Wood', kan: 'Water', gen: 'Earth', kun: 'Earth' };
const GENERATES = { Wood: 'Fire', Fire: 'Earth', Earth: 'Metal', Metal: 'Water', Water: 'Wood' };
const OVERCOMES = { Wood: 'Earth', Earth: 'Water', Water: 'Fire', Fire: 'Metal', Metal: 'Wood' };
export const phaseOf = (key) => PHASE[key];

/**
 * Body (體) and Use (用): the trigram without the moving line is the Body (you), the one with it is the Use (the matter).
 * Their five-phase relation is the classic quick judgment of a Plum Blossom reading.
 */
export function bodyUse(upper, lower, moving) {
  const body = moving <= 3 ? upper : lower, use = moving <= 3 ? lower : upper;
  const b = PHASE[body], u = PHASE[use];
  let rel;
  if (GENERATES[u] === b) rel = 'use-generates-body';
  else if (b === u) rel = 'same';
  else if (OVERCOMES[b] === u) rel = 'body-overcomes-use';
  else if (GENERATES[b] === u) rel = 'body-generates-use';
  else rel = 'use-overcomes-body';
  return { body, use, bodyPhase: b, usePhase: u, rel };
}
export const RELATION_TEXT = {
  'use-generates-body': { tone: 'very favourable', text: 'The matter nourishes you ({u} generates {b}): help comes towards you and things tend to go your way.' },
  same: { tone: 'favourable', text: 'You and the matter share the same phase ({b}): harmony and support – things move together.' },
  'body-overcomes-use': { tone: 'favourable, with effort', text: 'You master the matter ({b} overcomes {u}): success is possible, but it takes effort and persistence.' },
  'body-generates-use': { tone: 'draining', text: 'You feed the matter ({b} generates {u}): it costs you energy, time or money – be careful not to overextend.' },
  'use-overcomes-body': { tone: 'difficult', text: 'The matter presses on you ({u} overcomes {b}): obstacles or pressure – go carefully, and look for support.' },
};
