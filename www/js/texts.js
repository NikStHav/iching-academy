// All 64 hexagram texts, keyed by King Wen number.
import { TEXTS_1 } from './texts-1.js';
import { TEXTS_2 } from './texts-2.js';
import { TEXTS_3 } from './texts-3.js';
import { TEXTS_4 } from './texts-4.js';

export const TEXTS = { ...TEXTS_1, ...TEXTS_2, ...TEXTS_3, ...TEXTS_4 };
/** Text of line `pos` (1–6) of hexagram n; pos 7 is the extra "all lines change" text of Qian and Kun. */
export const lineText = (n, pos) => (pos === 7 ? TEXTS[n].use : TEXTS[n].lines[pos - 1]);
