// SVG drawings of lines, trigrams and hexagrams. The app draws them itself so they look the same on every phone
// (the Unicode hexagram characters are missing from many fonts).
import { TRIGRAM_BY_KEY, HEXAGRAMS } from './data.js';
import { isYang, isChanging } from './iching.js';

/**
 * Draw stacked lines (bottom → top). `lines` are 1/0 (yang/yin) or line values 6–9 (changing lines get ○ / ×).
 * opts: { w, gap, cls, hi: line number to highlight, num: show line numbers, label }
 */
export function linesSvg(lines, opts = {}) {
  const values = lines.some((x) => x > 1);
  const n = lines.length, W = 100, H = 10, G = opts.gap ?? 7, pad = values ? 18 : 0, numPad = opts.num ? 16 : 0;
  const total = n * H + (n - 1) * G;
  const vw = W + pad + numPad;
  let s = `<svg class="fig ${opts.cls || ''}" viewBox="${-numPad} 0 ${vw} ${total}" role="img" aria-label="${opts.label || ''}" ${opts.w ? `style="width:${opts.w}px"` : ''}>`;
  lines.forEach((v, i) => {
    const y = total - (i + 1) * H - i * G; // line 1 at the bottom
    const yang = values ? isYang(v) : !!v;
    const ch = values && isChanging(v);
    const hi = opts.hi === i + 1;
    const c = `ln${ch ? ' ch' : ''}${hi ? ' hi' : ''}`;
    s += `<g data-line="${i + 1}" class="${c}">`;
    s += `<rect x="-${numPad}" y="${y - G / 2}" width="${vw}" height="${H + G}" fill="transparent"/>`;
    if (yang) s += `<rect x="0" y="${y}" width="${W}" height="${H}" rx="1.5"/>`;
    else s += `<rect x="0" y="${y}" width="${W * 0.43}" height="${H}" rx="1.5"/><rect x="${W * 0.57}" y="${y}" width="${W * 0.43}" height="${H}" rx="1.5"/>`;
    if (ch) s += yang ? `<circle class="mk" cx="${W + 10}" cy="${y + H / 2}" r="4.2"/>` : `<path class="mk" d="M${W + 6} ${y + 1}l8 8m0 -8l-8 8"/>`;
    if (opts.num) s += `<text x="-6" y="${y + H - 1}" text-anchor="end" class="num">${i + 1}</text>`;
    s += '</g>';
  });
  return s + '</svg>';
}
export const trigramSvg = (key, opts = {}) => linesSvg(TRIGRAM_BY_KEY[key].lines, { gap: 9, label: TRIGRAM_BY_KEY[key].nature, ...opts, cls: `tri ${opts.cls || ''}` });
export const hexSvg = (n, opts = {}) => linesSvg(opts.values || HEXAGRAMS[n].lines, { label: `${n} ${HEXAGRAMS[n].name}`, ...opts, cls: `hex ${opts.cls || ''}` });
/** Render a quiz figure object. */
export function figHtml(f, w) {
  if (!f || typeof f === 'string') return f || '';
  return f.type === 'trigram' ? trigramSvg(f.key, { w: w || 54 }) : hexSvg(f.n, { w: w || 64, values: f.values });
}
