// Core I Ching data: the eight trigrams and the structure of the 64 hexagrams (King Wen order).
// Lines are always listed from the BOTTOM (line 1) to the TOP; 1 = yang (solid), 0 = yin (broken).

/**
 * The eight trigrams (八卦) in the traditional "Earlier Heaven" numbering (Qian 1 … Kun 8).
 * code = line1 + 2·line2 + 4·line3, so a trigram can be looked up from its three lines.
 */
export const TRIGRAMS = [
  { key: 'qian', zh: '乾', py: 'Qián', sym: '☰', lines: [1, 1, 1], nature: 'Heaven', natureZh: '天', quality: 'Creative, strong', family: 'Father',
    body: 'Head', animal: 'Horse', dirLater: 'Northwest', dirEarlier: 'South', phase: 'Metal', season: 'Late autumn',
    desc: 'Three unbroken lines: pure yang. Heaven is untiring strength and initiative – the force that starts things and keeps them moving.' },
  { key: 'dui', zh: '兌', py: 'Duì', sym: '☱', lines: [1, 1, 0], nature: 'Lake', natureZh: '澤', quality: 'Joyous, open', family: 'Youngest daughter',
    body: 'Mouth', animal: 'Sheep', dirLater: 'West', dirEarlier: 'Southeast', phase: 'Metal', season: 'Autumn',
    desc: 'Two strong lines below, a soft line on top: firmness inside, gentleness outside. The lake reflects, refreshes and brings people together through joy and conversation.' },
  { key: 'li', zh: '離', py: 'Lí', sym: '☲', lines: [1, 0, 1], nature: 'Fire', natureZh: '火', quality: 'Clinging, clear', family: 'Middle daughter',
    body: 'Eye', animal: 'Pheasant', dirLater: 'South', dirEarlier: 'East', phase: 'Fire', season: 'Summer',
    desc: 'A soft line held between two strong ones, hollow inside like a flame. Fire gives light and clarity, but it must cling to something to keep burning.' },
  { key: 'zhen', zh: '震', py: 'Zhèn', sym: '☳', lines: [1, 0, 0], nature: 'Thunder', natureZh: '雷', quality: 'Arousing, moving', family: 'Eldest son',
    body: 'Foot', animal: 'Dragon', dirLater: 'East', dirEarlier: 'Northeast', phase: 'Wood', season: 'Spring',
    desc: 'One strong line pushes up beneath two soft ones. Thunder is the sudden first movement: a shock that wakes things up and gets them going.' },
  { key: 'xun', zh: '巽', py: 'Xùn', sym: '☴', lines: [0, 1, 1], nature: 'Wind', natureZh: '風', quality: 'Gentle, penetrating', family: 'Eldest daughter',
    body: 'Thighs', animal: 'Rooster', dirLater: 'Southeast', dirEarlier: 'Southwest', phase: 'Wood', season: 'Early summer',
    desc: 'A soft line at the base under two strong ones. Wind (and wood, whose roots spread quietly) gets in everywhere – influence through gentle persistence rather than force.' },
  { key: 'kan', zh: '坎', py: 'Kǎn', sym: '☵', lines: [0, 1, 0], nature: 'Water', natureZh: '水', quality: 'Abysmal, dangerous', family: 'Middle son',
    body: 'Ear', animal: 'Pig', dirLater: 'North', dirEarlier: 'West', phase: 'Water', season: 'Winter',
    desc: 'A strong line caught between two soft ones, like water in a ravine. Water stands for danger and difficulty – and for the way through it: keep flowing and stay true to your nature.' },
  { key: 'gen', zh: '艮', py: 'Gèn', sym: '☶', lines: [0, 0, 1], nature: 'Mountain', natureZh: '山', quality: 'Still, resting', family: 'Youngest son',
    body: 'Hand', animal: 'Dog', dirLater: 'Northeast', dirEarlier: 'Northwest', phase: 'Earth', season: 'Late winter',
    desc: 'A strong line rests on top of two soft ones and goes no further. The mountain is stillness, boundaries and knowing when to stop.' },
  { key: 'kun', zh: '坤', py: 'Kūn', sym: '☷', lines: [0, 0, 0], nature: 'Earth', natureZh: '地', quality: 'Receptive, yielding', family: 'Mother',
    body: 'Belly', animal: 'Cow', dirLater: 'Southwest', dirEarlier: 'North', phase: 'Earth', season: 'Late summer',
    desc: 'Three broken lines: pure yin. Earth receives, carries and nourishes. Its strength is devotion, patience and the ability to bring things to completion.' },
];
TRIGRAMS.forEach((t, i) => { t.index = i; t.code = t.lines[0] + 2 * t.lines[1] + 4 * t.lines[2]; });
export const TRIGRAM_BY_KEY = Object.fromEntries(TRIGRAMS.map((t) => [t.key, t]));
export const TRIGRAM_BY_CODE = Object.fromEntries(TRIGRAMS.map((t) => [t.code, t]));

/** Earlier Heaven (Fu Xi) and Later Heaven (King Wen) arrangements, clockwise from South (top). */
export const EARLIER_HEAVEN = ['qian', 'xun', 'kan', 'gen', 'kun', 'zhen', 'li', 'dui'];
export const LATER_HEAVEN = ['li', 'kun', 'dui', 'qian', 'kan', 'gen', 'zhen', 'xun'];
export const DIRECTIONS = ['South', 'Southwest', 'West', 'Northwest', 'North', 'Northeast', 'East', 'Southeast'];

// King Wen number for every (upper, lower) trigram pair.
const KW_ORDER = ['qian', 'zhen', 'kan', 'gen', 'kun', 'xun', 'li', 'dui'];
const KW_GRID = [ // rows: upper trigram, columns: lower trigram (both in KW_ORDER)
  [1, 25, 6, 33, 12, 44, 13, 10],
  [34, 51, 40, 62, 16, 32, 55, 54],
  [5, 3, 29, 39, 8, 48, 63, 60],
  [26, 27, 4, 52, 23, 18, 22, 41],
  [11, 24, 7, 15, 2, 46, 36, 19],
  [9, 42, 59, 53, 20, 57, 37, 61],
  [14, 21, 64, 56, 35, 50, 30, 38],
  [43, 17, 47, 31, 45, 28, 49, 58],
];

const NAMES = [
  ['乾', 'Qián', 'The Creative'], ['坤', 'Kūn', 'The Receptive'], ['屯', 'Zhūn', 'Difficulty at the Beginning'],
  ['蒙', 'Méng', 'Youthful Folly'], ['需', 'Xū', 'Waiting'], ['訟', 'Sòng', 'Conflict'], ['師', 'Shī', 'The Army'],
  ['比', 'Bǐ', 'Holding Together'], ['小畜', 'Xiǎo Chù', 'Small Taming'], ['履', 'Lǚ', 'Treading'], ['泰', 'Tài', 'Peace'],
  ['否', 'Pǐ', 'Standstill'], ['同人', 'Tóng Rén', 'Fellowship'], ['大有', 'Dà Yǒu', 'Great Possession'], ['謙', 'Qiān', 'Modesty'],
  ['豫', 'Yù', 'Enthusiasm'], ['隨', 'Suí', 'Following'], ['蠱', 'Gǔ', 'Repairing the Spoiled'], ['臨', 'Lín', 'Approach'],
  ['觀', 'Guān', 'Contemplation'], ['噬嗑', 'Shì Kè', 'Biting Through'], ['賁', 'Bì', 'Grace'], ['剝', 'Bō', 'Splitting Apart'],
  ['復', 'Fù', 'Return'], ['無妄', 'Wú Wàng', 'Innocence'], ['大畜', 'Dà Chù', 'Great Taming'], ['頤', 'Yí', 'Nourishment'],
  ['大過', 'Dà Guò', 'Great Exceeding'], ['坎', 'Kǎn', 'The Abysmal'], ['離', 'Lí', 'The Clinging'], ['咸', 'Xián', 'Influence'],
  ['恆', 'Héng', 'Duration'], ['遯', 'Dùn', 'Retreat'], ['大壯', 'Dà Zhuàng', 'Great Strength'], ['晉', 'Jìn', 'Progress'],
  ['明夷', 'Míng Yí', 'Darkening of the Light'], ['家人', 'Jiā Rén', 'The Family'], ['睽', 'Kuí', 'Opposition'],
  ['蹇', 'Jiǎn', 'Obstruction'], ['解', 'Xiè', 'Deliverance'], ['損', 'Sǔn', 'Decrease'], ['益', 'Yì', 'Increase'],
  ['夬', 'Guài', 'Breakthrough'], ['姤', 'Gòu', 'Coming to Meet'], ['萃', 'Cuì', 'Gathering Together'], ['升', 'Shēng', 'Pushing Upward'],
  ['困', 'Kùn', 'Exhaustion'], ['井', 'Jǐng', 'The Well'], ['革', 'Gé', 'Revolution'], ['鼎', 'Dǐng', 'The Cauldron'],
  ['震', 'Zhèn', 'The Arousing'], ['艮', 'Gèn', 'Keeping Still'], ['漸', 'Jiàn', 'Gradual Progress'], ['歸妹', 'Guī Mèi', 'The Marrying Maiden'],
  ['豐', 'Fēng', 'Abundance'], ['旅', 'Lǚ', 'The Wanderer'], ['巽', 'Xùn', 'The Gentle'], ['兌', 'Duì', 'The Joyous'],
  ['渙', 'Huàn', 'Dispersion'], ['節', 'Jié', 'Limitation'], ['中孚', 'Zhōng Fú', 'Inner Truth'], ['小過', 'Xiǎo Guò', 'Small Exceeding'],
  ['既濟', 'Jì Jì', 'After Completion'], ['未濟', 'Wèi Jì', 'Before Completion'],
];

/** HEXAGRAMS[n] for n = 1…64 (index 0 is empty). lines: bottom → top. */
export const HEXAGRAMS = [null];
for (let n = 1; n <= 64; n++) {
  let up = -1, lo = -1;
  KW_GRID.forEach((row, r) => row.forEach((v, c) => { if (v === n) { up = r; lo = c; } }));
  const upper = TRIGRAM_BY_KEY[KW_ORDER[up]], lower = TRIGRAM_BY_KEY[KW_ORDER[lo]];
  const [zh, py, name] = NAMES[n - 1];
  HEXAGRAMS.push({ n, zh, py, name, upper: upper.key, lower: lower.key, lines: [...lower.lines, ...upper.lines] });
}
const BY_LINES = Object.fromEntries(HEXAGRAMS.slice(1).map((h) => [h.lines.join(''), h.n]));
/** King Wen number from six lines (bottom → top, 1 = yang). */
export const hexNumber = (lines) => BY_LINES[lines.map((x) => (x ? 1 : 0)).join('')];
/** Unicode hexagram symbol (䷀ … ䷿) – used in plain-text shares only; the app draws hexagrams itself. */
export const hexSymbol = (n) => String.fromCodePoint(0x4dc0 + n - 1);

/** The six line positions and their traditional meanings. */
export const POSITIONS = [
  { n: 1, name: 'Line 1 (bottom)', place: 'Earth', role: 'The beginning; someone without position yet, the first stirring of a situation.' },
  { n: 2, name: 'Line 2', place: 'Earth', role: 'The centre of the lower trigram: the capable official or the person who acts in the world; usually favourable.' },
  { n: 3, name: 'Line 3', place: 'Human', role: 'The top of the lower trigram, at the threshold to the upper one: a place of transition and frequent danger.' },
  { n: 4, name: 'Line 4', place: 'Human', role: 'The minister close to the ruler: influence that needs caution and loyalty.' },
  { n: 5, name: 'Line 5', place: 'Heaven', role: 'The centre of the upper trigram: the ruler’s place, the heart of the situation.' },
  { n: 6, name: 'Line 6 (top)', place: 'Heaven', role: 'The end, beyond the action: the sage withdrawn from affairs – or someone who has gone too far.' },
];

/** The twelve "sovereign" (calendar) hexagrams: yang grows from below, then yin. Lunar months from the winter solstice. */
export const SOVEREIGN = [24, 19, 11, 34, 43, 1, 44, 33, 12, 20, 23, 2];
export const SOVEREIGN_MONTHS = ['11th month (winter solstice)', '12th month', '1st month', '2nd month (spring equinox)', '3rd month',
  '4th month', '5th month (summer solstice)', '6th month', '7th month', '8th month (autumn equinox)', '9th month', '10th month'];
