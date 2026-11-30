// Interactive pictures inside lessons: <div data-diagram="name:arg"> is filled and bound by renderDiagrams().
import { TRIGRAMS, TRIGRAM_BY_KEY, HEXAGRAMS, EARLIER_HEAVEN, LATER_HEAVEN, SOVEREIGN, SOVEREIGN_MONTHS, POSITIONS, hexNumber } from './data.js';
import { tossCoins, randomSource, primaryOf, relatingOf, nuclearOf, inverseOf, oppositeOf, lineInfo, LINE_VALUES } from './iching.js';
import { TEXTS } from './texts.js';
import { linesSvg, trigramSvg, hexSvg } from './figures.js';
import { t } from './i18n.js';
import { checkQuestion } from './question.js';
import { LO_SHU, LO_SHU_TRIGRAM, DIRECTION, DIR_SHORT as COMPASS_SHORT, MANSIONS, mansions, BAGUA_AREAS } from './fengshui.js';
import { plumNumbers, bodyUse, RELATION_TEXT, phaseOf } from './plum.js';

/** 3×3 compass grid on the Lo Shu (South at the top unless northUp). cell(n) returns the inner HTML for Lo Shu number n. */
export function compassGrid(cell, { northUp = false, cls = '' } = {}) {
  const rows = northUp ? [...LO_SHU].reverse().map((r) => [...r].reverse()) : LO_SHU;
  return `<div class="compass ${cls}">${rows.flat().map((n) => `<div class="cg ${n === 5 ? 'centre' : ''}" data-ls="${n}">${cell(n)}</div>`).join('')}</div>`;
}
/** Body/Use explanation of a Plum Blossom cast as HTML. */
export function bodyUseHtml(upper, lower, moving) {
  const bu = bodyUse(upper, lower, moving), R = RELATION_TEXT[bu.rel];
  const tri = (k, lbl) => `<div class="dg-cap">${trigramSvg(k, { w: 40 })}<b>${t(lbl)}</b><span class="small">${TRIGRAM_BY_KEY[k].nature} ${TRIGRAM_BY_KEY[k].zh} · ${t(phaseOf(k))}</span></div>`;
  return `<div class="dg-row dg-center">${tri(bu.body, 'Body 體 – you')}<span class="arrow">⇄</span>${tri(bu.use, 'Use 用 – the matter')}</div>
    <p><b>${t(R.tone)}:</b> ${t(R.text, { b: t(bu.bodyPhase), u: t(bu.usePhase) })}</p>`;
}

/** Hints from the question coach as HTML (used in the lesson and on the Cast screen). */
export const hintsHtml = (q) => checkQuestion(q).map((h) => `<p class="q-hint ${h.level}">${h.level === 'ok' ? '✓' : '💡'} ${t(h.text)}</p>`).join('');

const hexLink = (n, w = 56, extra = '') => `<a class="hexlink" href="#/hex/${n}">${hexSvg(n, { w })}<span><b>${n}</b> ${HEXAGRAMS[n].name}${extra}</span></a>`;
const triCard = (k) => { const x = TRIGRAM_BY_KEY[k];
  return `<button class="tri-card" data-tri="${k}">${trigramSvg(k, { w: 46 })}<span><b>${x.nature}</b> <span class="zh">${x.zh}</span><br><span class="small muted">${x.py} · ${x.quality}</span></span></button>`; };

const DIR_SHORT = ['S', 'SW', 'W', 'NW', 'N', 'NE', 'E', 'SE'];
/** Circle of eight trigrams (South at the top, clockwise). */
function baguaSvg(order) {
  const R = 118, C = 160; let s = `<svg viewBox="0 0 320 320" class="bagua-svg" role="img"><circle cx="${C}" cy="${C}" r="40" class="yy-ring"/>`;
  s += `<text x="${C}" y="${C + 9}" text-anchor="middle" class="bagua-mid">${order === EARLIER_HEAVEN ? '先天' : '後天'}</text>`;
  order.forEach((k, i) => {
    const a = (i * 45 - 90) * Math.PI / 180;
    const x = C + R * Math.cos(a), y = C + R * Math.sin(a);
    const tr = TRIGRAM_BY_KEY[k];
    // Lines run from the inside (line 1) outwards, so draw the trigram rotated towards the centre.
    s += `<g transform="translate(${x} ${y}) rotate(${i * 45})" class="bagua-tri" data-tri="${k}"><rect x="-26" y="-22" width="52" height="44" fill="transparent"/>`;
    tr.lines.forEach((l, j) => { const yy = 12 - j * 11;
      s += l ? `<rect x="-20" y="${yy - 3.5}" width="40" height="7" rx="1"/>` : `<rect x="-20" y="${yy - 3.5}" width="17" height="7" rx="1"/><rect x="3" y="${yy - 3.5}" width="17" height="7" rx="1"/>`; });
    s += '</g>';
    const lx = C + (R + 36) * Math.cos(a), ly = C + (R + 36) * Math.sin(a);
    s += `<text x="${lx}" y="${ly + 5}" text-anchor="middle" class="bagua-lbl">${tr.zh}</text>`;
    const dx = C + (R - 62) * Math.cos(a), dy = C + (R - 62) * Math.sin(a);
    s += `<text x="${dx}" y="${dy + 4}" text-anchor="middle" class="bagua-dir">${t(DIR_SHORT[i])}</text>`;
  });
  return s + '</svg>';
}

const RENDER = {
  'hex-sample': () => `<div class="dg-row">${hexLink(11, 70)}<div class="small muted">${t('Six lines, read from the bottom up. This is hexagram 11, Peace: three yang lines (Heaven) below three yin lines (Earth).')}</div></div>`,
  'yin-yang': () => `<div class="dg-row dg-center"><div class="dg-cap">${linesSvg([1], { w: 110 })}<b>${t('Yang')} 陽</b></div><div class="dg-cap">${linesSvg([0], { w: 110 })}<b>${t('Yin')} 陰</b></div></div>`,
  'line-numbers': () => `<div class="dg-row" data-toggle><div class="dg-fig" data-fig>${hexSvg(1, { w: 130, num: true })}</div><div data-out></div></div>`,
  trigrams: (arg) => `<div class="tri-grid">${arg.split(',').map(triCard).join('')}</div>`,
  'trigram-table': () => `<div class="table-wrap"><table class="tri-table"><tr><th></th><th>${t('Name')}</th><th>${t('Nature')}</th><th>${t('Quality')}</th><th>${t('Family')}</th></tr>${TRIGRAMS.map((x) => `<tr data-tri="${x.key}"><td>${trigramSvg(x.key, { w: 30 })}</td><td><span class="zh">${x.zh}</span> ${x.py}</td><td>${x.nature}</td><td>${x.quality}</td><td>${x.family}</td></tr>`).join('')}</table></div>`,
  bagua: () => `<div class="seg" data-bagua-seg><button class="on" data-arr="e">${t('Earlier Heaven')} 先天</button><button data-arr="l">${t('Later Heaven')} 後天</button></div><div class="bagua" data-bagua>${baguaSvg(EARLIER_HEAVEN)}</div><p class="help" style="text-align:center">${t('South is at the top. Tap a trigram for details.')}</p>`,
  builder: () => `<div class="builder"><div class="row"><label>${t('Upper trigram')}<select data-up>${TRIGRAMS.map((x) => `<option value="${x.key}" ${x.key === 'kun' ? 'selected' : ''}>${x.nature} ${x.zh}</option>`).join('')}</select></label>
    <label>${t('Lower trigram')}<select data-lo>${TRIGRAMS.map((x) => `<option value="${x.key}">${x.nature} ${x.zh}</option>`).join('')}</select></label></div><div data-out class="builder-out"></div></div>`,
  pairs: () => `<div class="pairs">${[[3, 4], [11, 12], [63, 64], [29, 30]].map(([a, b]) => `<div class="pair">${hexLink(a, 44)}<span class="arrow">${inverseOf(a) === b ? '⟲' : '⇄'}</span>${hexLink(b, 44)}<div class="small muted">${inverseOf(a) === b ? t('upside down') : t('every line changed')}</div></div>`).join('')}</div>`,
  hex: (arg) => { const n = Number(arg); return `<div class="card inset">${hexLink(n, 60)}<p class="small"><b>${t('Image')}:</b> ${TEXTS[n].image}</p></div>`; },
  positions: () => `<div class="dg-row"><div>${hexSvg(63, { w: 120, num: true })}</div><div class="pos-list">${POSITIONS.slice().reverse().map((p) => { const li = lineInfo(63, p.n);
    return `<div><b>${p.n}</b> · ${t(p.place)} · ${li.yang ? t('yang') : t('yin')} ${t('in a')} ${p.n % 2 ? t('yang') : t('yin')} ${t('place')}${li.central ? ` · <b>${t('central')}</b>` : ''}</div>`; }).join('')}</div></div><p class="help">${t('Hexagram 63 After Completion: every line is correct and every pair corresponds.')}</p>`,
  coins: () => `<div class="coin-demo"><div class="coins" data-coins>${[0, 1, 2].map(() => '<span class="coin">?</span>').join('')}</div><button class="btn secondary" data-toss>${t('Toss the coins')}</button><div data-out class="small" style="min-height:3em;margin-top:8px"></div></div>`,
  'change-demo': () => { const v = [7, 9, 8, 8, 6, 7]; const p = primaryOf(v), r = relatingOf(v);
    return `<div class="dg-row dg-center change-demo"><div class="dg-cap">${hexSvg(p, { w: 80, values: v })}<a href="#/hex/${p}"><b>${p}</b> ${HEXAGRAMS[p].name}</a><span class="small muted">${t('primary')}</span></div><span class="arrow">→</span><div class="dg-cap">${hexSvg(r, { w: 80 })}<a href="#/hex/${r}"><b>${r}</b> ${HEXAGRAMS[r].name}</a><span class="small muted">${t('relating')}</span></div></div>
      <p class="help" style="text-align:center">${t('Line 2 is old yang (○) and turns yin; line 5 is old yin (×) and turns yang.')}</p>`; },
  hidden: (arg) => { const n = Number(arg);
    return `<div class="hidden-grid"><div class="dg-cap">${hexLink(n, 54)}<span class="small muted">${t('the hexagram')}</span></div>
    <div class="dg-cap">${hexLink(nuclearOf(n), 54)}<span class="small muted">${t('nuclear')} 互</span></div>
    <div class="dg-cap">${hexLink(inverseOf(n), 54)}<span class="small muted">${t('inverse')} 綜</span></div>
    <div class="dg-cap">${hexLink(oppositeOf(n), 54)}<span class="small muted">${t('opposite')} 錯</span></div></div>`; },
  'question-check': () => `<div class="q-check"><textarea rows="2" maxlength="300" data-qc placeholder="${t('e.g. Will I get the job?')}"></textarea><div data-out></div></div>`,
  loshu: () => `${compassGrid((n) => n === 5 ? `<b class="ls-n">5</b><span class="small">${t('centre')}</span>` : `<b class="ls-n">${n}</b>${trigramSvg(LO_SHU_TRIGRAM[n], { w: 26 })}<span class="small">${TRIGRAM_BY_KEY[LO_SHU_TRIGRAM[n]].zh} · ${t(COMPASS_SHORT[DIRECTION[LO_SHU_TRIGRAM[n]]])}</span>`)}
    <p class="help center">${t('Every row, column and diagonal adds up to 15. South is at the top.')}</p>`,
  mansions: () => `<div class="seg seg-wrap" data-kua-seg>${[1, 2, 3, 4, 6, 7, 8, 9].map((k) => `<button data-kua="${k}" class="${k === 1 ? 'on' : ''}">${k}</button>`).join('')}</div><div data-out></div>`,
  'bagua-map': () => `${compassGrid((n) => `<b>${t(BAGUA_AREAS[n].area)}</b>${n === 5 ? '' : `<span class="small">${TRIGRAM_BY_KEY[LO_SHU_TRIGRAM[n]].zh} ${t(DIRECTION[LO_SHU_TRIGRAM[n]])}</span>`}<span class="small muted">${t(BAGUA_AREAS[n].phase)}</span>`, { cls: 'map' })}`,
  'plum-demo': () => `<div class="row"><label>${t('First number')}<input type="number" min="1" max="999" value="3" data-pa></label><label>${t('Second number')}<input type="number" min="1" max="999" value="6" data-pb></label></div><div data-out></div>`,
  sovereign: () => `<div class="sovereign">${SOVEREIGN.map((n, i) => `<a href="#/hex/${n}" class="sov">${hexSvg(n, { w: 40 })}<b>${n}</b><span>${t(SOVEREIGN_MONTHS[i])}</span></a>`).join('')}</div>`,
};

/** Fill every diagram placeholder in `root` and wire up its interaction. onTrigram(key) opens a detail sheet. */
export function renderDiagrams(root, { onTrigram } = {}) {
  root.querySelectorAll('[data-diagram]').forEach((el) => {
    const [name, arg] = el.dataset.diagram.split(':');
    if (!RENDER[name]) return;
    el.classList.add('diagram'); el.innerHTML = RENDER[name](arg);
    if (name === 'line-numbers') bindToggle(el);
    if (name === 'bagua') el.querySelector('[data-bagua-seg]').addEventListener('click', (e) => { const b = e.target.closest('[data-arr]'); if (!b) return;
      el.querySelectorAll('[data-arr]').forEach((x) => x.classList.toggle('on', x === b));
      el.querySelector('[data-bagua]').innerHTML = baguaSvg(b.dataset.arr === 'e' ? EARLIER_HEAVEN : LATER_HEAVEN); });
    if (name === 'builder') bindBuilder(el);
    if (name === 'coins') bindCoins(el);
    if (name === 'mansions') bindMansions(el);
    if (name === 'plum-demo') bindPlumDemo(el);
    if (name === 'question-check') el.querySelector('[data-qc]').addEventListener('input', (e) => { el.querySelector('[data-out]').innerHTML = hintsHtml(e.target.value); });
  });
  root.addEventListener('click', (e) => { const x = e.target.closest('[data-tri]'); if (x && onTrigram && root.contains(x)) onTrigram(x.dataset.tri); });
}

function bindToggle(el) {
  const lines = [...HEXAGRAMS[1].lines];
  const draw = () => { const n = hexNumber(lines);
    el.querySelector('[data-fig]').innerHTML = hexSvg(n, { w: 130, num: true });
    el.querySelector('[data-out]').innerHTML = `<a href="#/hex/${n}" class="big-name"><b>${n}</b> ${HEXAGRAMS[n].name}<br><span class="zh">${HEXAGRAMS[n].zh}</span> <span class="muted">${HEXAGRAMS[n].py}</span></a><p class="small muted">${TEXTS[n].brief}</p>`; };
  el.addEventListener('click', (e) => { const g = e.target.closest('[data-line]'); if (!g) return; const i = Number(g.dataset.line) - 1; lines[i] = 1 - lines[i]; draw(); });
  draw();
}
function bindBuilder(el) {
  const draw = () => { const up = TRIGRAM_BY_KEY[el.querySelector('[data-up]').value], lo = TRIGRAM_BY_KEY[el.querySelector('[data-lo]').value];
    const n = hexNumber([...lo.lines, ...up.lines]);
    el.querySelector('[data-out]').innerHTML = `${hexLink(n, 70)}<p class="small muted">${up.nature} ${t('over')} ${lo.nature}: ${TEXTS[n].brief}</p>`; };
  el.querySelectorAll('select').forEach((s) => s.addEventListener('change', draw));
  draw();
}
function bindCoins(el) {
  const rand = randomSource();
  el.querySelector('[data-toss]').addEventListener('click', () => {
    const { coins, value } = tossCoins(rand); const L = LINE_VALUES[value];
    el.querySelectorAll('.coin').forEach((c, i) => { c.textContent = coins[i] === 3 ? t('heads') : t('tails'); c.className = `coin ${coins[i] === 3 ? 'heads' : 'tails'} flip`; });
    el.querySelector('[data-out]').innerHTML = `${coins.join(' + ')} = <b>${value}</b> → ${linesSvg([value], { w: 70, cls: 'inline' })} ${t(L.name)} ${L.zh}${L.changing ? ` – <b>${t('changing')}</b>` : ''}`;
  });
}

function mansionsTable(kua) {
  const m = mansions(kua);
  return `<table class="small mansions"><tr><th>${t('Step')}</th><th>${t('Change')}</th><th>${t('Trigram')}</th><th>${t('Direction')}</th><th>${t('Mansion')}</th></tr>
    ${MANSIONS.slice().sort((a, b) => m[a.key].step - m[b.key].step).map((x) => { const r = m[x.key];
      return `<tr class="${x.good ? 'good' : 'bad'}"><td>${r.step || '–'}</td><td>${r.step ? t(['', 'bottom', 'middle', 'top'][r.changed] + ' line') : t('your trigram')}</td><td>${trigramSvg(r.trigram, { w: 20, cls: 'inline' })} ${TRIGRAM_BY_KEY[r.trigram].zh}</td><td>${t(r.direction)}</td><td><b>${x.zh}</b> ${x.name}</td></tr>`; }).join('')}</table>`;
}
function bindMansions(el) {
  const draw = (k) => { el.querySelectorAll('[data-kua]').forEach((b) => b.classList.toggle('on', Number(b.dataset.kua) === k)); el.querySelector('[data-out]').innerHTML = mansionsTable(k); };
  el.querySelector('[data-kua-seg]').addEventListener('click', (e) => { const b = e.target.closest('[data-kua]'); if (b) draw(Number(b.dataset.kua)); });
  draw(1);
}
function bindPlumDemo(el) {
  const draw = () => { const a = Math.max(1, Number(el.querySelector('[data-pa]').value) || 1), b = Math.max(1, Number(el.querySelector('[data-pb]').value) || 1);
    const c = plumNumbers(a, b);
    el.querySelector('[data-out]').innerHTML = `<p class="small">${t('{a} ÷ 8 → remainder {ra} → upper {up} · {b} ÷ 8 → remainder {rb} → lower {lo} · {a} + {b} = {s} ÷ 6 → moving line {m}', {
      a, b, s: a + b, ra: a % 8 || 8, rb: b % 8 || 8, up: TRIGRAM_BY_KEY[c.upper].nature, lo: TRIGRAM_BY_KEY[c.lower].nature, m: c.moving })}</p>
      <div class="dg-row dg-center"><a class="dg-cap" href="#/hex/${c.hex}">${hexSvg(c.hex, { w: 70, values: c.values })}<b>${c.hex} ${HEXAGRAMS[c.hex].name}</b></a></div>${bodyUseHtml(c.upper, c.lower, c.moving)}`; };
  el.querySelectorAll('input').forEach((i) => i.addEventListener('input', draw));
  draw();
}
