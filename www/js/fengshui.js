// Feng shui with the trigrams: Kua number and the Eight Mansions (八宅), the Lo Shu square (洛書) and the Bagua map,
// plus the Lo Shu birth grid (a modern numerology practice). Pure functions, unit tested.
import { TRIGRAM_BY_KEY, TRIGRAM_BY_CODE } from './data.js';
import { findSolarLongitude } from './astro.js';

const BJ = 8 * 3600000;
const digitRoot = (n) => { n = Math.abs(n); while (n > 9) n = String(n).split('').reduce((a, d) => a + Number(d), 0); return n; };

/** Lo Shu square, rows from the top with South at the top (as on traditional Chinese maps). */
export const LO_SHU = [[4, 9, 2], [3, 5, 7], [8, 1, 6]];
/** Lo Shu number → Later Heaven trigram and compass direction (5 is the centre). */
export const LO_SHU_TRIGRAM = { 1: 'kan', 2: 'kun', 3: 'zhen', 4: 'xun', 6: 'qian', 7: 'dui', 8: 'gen', 9: 'li' };
export const DIRECTION = { kan: 'North', kun: 'Southwest', zhen: 'East', xun: 'Southeast', qian: 'Northwest', dui: 'West', gen: 'Northeast', li: 'South' };
export const DIR_SHORT = { North: 'N', Northeast: 'NE', East: 'E', Southeast: 'SE', South: 'S', Southwest: 'SW', West: 'W', Northwest: 'NW' };

/**
 * The year that counts for the Kua number: the Chinese solar year starts at Li Chun (立春, about 4 February),
 * the moment the sun reaches 315°, in China Standard Time.
 * Returns { year, liChunMs, sameDay } – sameDay is true if the birth date is the day of Li Chun (then the hour matters).
 */
export function solarYear(year, month, day) {
  const liChunMs = findSolarLongitude(315, Date.UTC(year, 1, 4));
  const lc = new Date(liChunMs + BJ);
  const lcKey = lc.getUTCMonth() * 100 + lc.getUTCDate(), key = (month - 1) * 100 + day;
  return { year: key < lcKey ? year - 1 : year, liChunMs, sameDay: key === lcKey };
}

/**
 * Kua number (命卦) of the Eight Mansions school. sex: 'm' or 'f' (the traditional formula uses birth sex).
 * Male: 11 − digit sum of the year; female: digit sum + 4; both reduced to one digit. 5 becomes 2 (male) or 8 (female).
 */
export function kuaNumber(year, month, day, sex) {
  const sy = solarYear(year, month, day);
  const r = digitRoot(sy.year);
  let k = digitRoot(sex === 'f' ? r + 4 : 11 - r);
  if (k === 5) k = sex === 'f' ? 8 : 2;
  return { kua: k, trigram: LO_SHU_TRIGRAM[k], group: [1, 3, 4, 9].includes(k) ? 'East' : 'West', ...sy };
}

/** The eight "mansions" in the order they are found by changing lines of your own trigram (遊年). */
export const MANSIONS = [
  { key: 'shengqi', zh: '生氣', name: 'Sheng Qi', good: true, rank: 1, meaning: 'Success and vitality – the best direction for your desk, front door or the way you face when working.' },
  { key: 'tianyi', zh: '天醫', name: 'Tian Yi', good: true, rank: 2, meaning: 'Health – a good direction for your bed (head pointing this way) and for rest and recovery.' },
  { key: 'yannian', zh: '延年', name: 'Yan Nian', good: true, rank: 3, meaning: 'Relationships and harmony – for the bedroom, family areas and conversations that matter.' },
  { key: 'fuwei', zh: '伏位', name: 'Fu Wei', good: true, rank: 4, meaning: 'Personal growth and clarity – your own trigram; good for study, meditation and calm.' },
  { key: 'huohai', zh: '禍害', name: 'Huo Hai', good: false, rank: 1, meaning: 'Mishaps – small setbacks and irritation; fine for storage or a bathroom.' },
  { key: 'wugui', zh: '五鬼', name: 'Wu Gui', good: false, rank: 2, meaning: 'Five ghosts – quarrels and restlessness; avoid it for the bed and desk.' },
  { key: 'liusha', zh: '六煞', name: 'Liu Sha', good: false, rank: 3, meaning: 'Six killings – conflict and scattered energy; keep important activities away from it.' },
  { key: 'jueming', zh: '絕命', name: 'Jue Ming', good: false, rank: 4, meaning: 'Total loss – the most difficult direction; ideal for a storeroom, never for the bed or front door.' },
];
// Lines changed in turn, starting from your own trigram (3 = top, 2 = middle, 1 = bottom):
// top → Sheng Qi, middle → Wu Gui, bottom → Yan Nian, middle → Liu Sha, top → Huo Hai, middle → Tian Yi, bottom → Jue Ming.
const STEPS = [[3, 'shengqi'], [2, 'wugui'], [1, 'yannian'], [2, 'liusha'], [3, 'huohai'], [2, 'tianyi'], [1, 'jueming']];

/** Directions of the eight mansions for a Kua number: { shengqi: { trigram, direction, step }, … }. */
export function mansions(kua) {
  const own = TRIGRAM_BY_KEY[LO_SHU_TRIGRAM[kua === 5 ? 2 : kua]];
  const out = { fuwei: { trigram: own.key, direction: DIRECTION[own.key], step: 0 } };
  let lines = [...own.lines];
  STEPS.forEach(([line, key], i) => {
    lines[line - 1] = 1 - lines[line - 1];
    const tr = TRIGRAM_BY_CODE[lines[0] + 2 * lines[1] + 4 * lines[2]];
    out[key] = { trigram: tr.key, direction: DIRECTION[tr.key], step: i + 1, changed: line };
  });
  return out;
}

/** The nine areas of the Bagua map (compass method), keyed by Lo Shu number. */
export const BAGUA_AREAS = {
  1: { area: 'Career & life path', phase: 'Water', colours: 'black, dark blue', ideas: 'a small water feature or a picture of water, flowing shapes, a clear path to the door' },
  8: { area: 'Knowledge & self-cultivation', phase: 'Earth', colours: 'beige, ochre, earth tones', ideas: 'books, a quiet place to read or meditate, stones or ceramics' },
  3: { area: 'Family & health', phase: 'Wood', colours: 'green', ideas: 'healthy plants, family photos, wooden furniture' },
  4: { area: 'Wealth & abundance', phase: 'Wood', colours: 'green, purple', ideas: 'lush plants, things you value, nothing broken or cluttered' },
  9: { area: 'Fame & reputation', phase: 'Fire', colours: 'red, orange', ideas: 'good light, candles, certificates or awards, upward-pointing shapes' },
  2: { area: 'Love & relationships', phase: 'Earth', colours: 'pink, terracotta, warm yellow', ideas: 'objects in pairs, soft ceramics, photos of happy moments together' },
  7: { area: 'Children & creativity', phase: 'Metal', colours: 'white, pastel, metallic', ideas: 'round shapes, metal objects, a space for creative projects' },
  6: { area: 'Helpful people & travel', phase: 'Metal', colours: 'grey, white, silver', ideas: 'metal objects, pictures of mentors or places you want to visit' },
  5: { area: 'Health & balance (centre)', phase: 'Earth', colours: 'yellow, earth tones', ideas: 'keep it open, light and uncluttered – the centre connects all areas' },
};

/** Lo Shu birth grid (a modern numerology practice): count the digits 1–9 of the birth date. */
export function loShuBirthGrid(year, month, day) {
  const digits = `${String(day).padStart(2, '0')}${String(month).padStart(2, '0')}${year}`.split('').map(Number).filter((d) => d > 0);
  const counts = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => [d, digits.filter((x) => x === d).length]));
  const missing = Object.keys(counts).map(Number).filter((d) => !counts[d]);
  const lifePath = digitRoot(digits.reduce((a, d) => a + d, 0));
  return { counts, missing, lifePath };
}
/** Short themes of the numbers in the Lo Shu birth grid. */
export const NUMBER_THEMES = {
  1: 'communication and self-expression', 2: 'intuition and sensitivity', 3: 'imagination and memory',
  4: 'order and practicality', 5: 'balance and emotional centre', 6: 'home, family and responsibility',
  7: 'learning through experience', 8: 'independence and attention to detail', 9: 'idealism and ambition',
};
