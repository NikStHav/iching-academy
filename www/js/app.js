import { TRIGRAM_BY_KEY, HEXAGRAMS, POSITIONS, hexSymbol } from './data.js';
import { LINE_VALUES, primaryOf, relatingOf, changingLines, nuclearOf, inverseOf, oppositeOf, partnerOf, lineInfo,
  tossCoins, yarrowLine, randomSource, readingFocus, RULE_TEXT, hexagramOfDay } from './iching.js';
import { TEXTS, lineText } from './texts.js';
import { LESSONS, LEVELS } from './lessons.js';
import { CATEGORIES, makeRound } from './quiz.js';
import { linesSvg, trigramSvg, hexSvg, figHtml } from './figures.js';
import { renderDiagrams, hintsHtml, compassGrid, bodyUseHtml } from './diagrams.js';
import { kuaNumber, mansions, MANSIONS, LO_SHU_TRIGRAM, DIRECTION, DIR_SHORT, BAGUA_AREAS, loShuBirthGrid, NUMBER_THEMES } from './fengshui.js';
import { plumTime, plumNumbers, BRANCHES as PB, BRANCH_ANIMALS } from './plum.js';
import { PATTERNS, EXAMPLES } from './question.js';
import { t, lang, LOCALE } from './i18n.js';
import { plugin } from './cap.js';
import { BUILD, WEB_BUILD } from './build-flags.js';
import { PUBLISHER } from './publisher.js';
import { STORE_LINKS } from './store-links.js';
import { makeBackup, validateBackup, mergeBackup } from './backup.js';
import { shareText, shareTextFile } from './share.js';
import * as premium from './premium.js';

// ---------- storage ----------
const store = {
  get(key, fallback) { try { const v = localStorage.getItem('iching.' + key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
  set(key, val) { try { localStorage.setItem('iching.' + key, JSON.stringify(val)); } catch { /* ignore */ } },
};
const state = {
  done: store.get('done', {}),
  best: store.get('best', {}),
  readings: store.get('readings', []),
  settings: store.get('settings', {}),
};
const save = (k) => store.set(k, state[k]);

// ---------- helpers ----------
const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const view = $('#view');
const fmtDate = (ms) => new Date(ms).toLocaleString(LOCALE, { dateStyle: 'medium', timeStyle: 'short' });
const hexTitle = (n) => `${n} ${HEXAGRAMS[n].name}`;
const triName = (k) => `${TRIGRAM_BY_KEY[k].nature} ${TRIGRAM_BY_KEY[k].zh}`;
const hexRow = (n, sub = '', w = 46) => `<a class="hex-row" href="#/hex/${n}">${hexSvg(n, { w })}<span><span class="t"><b>${n}</b> ${HEXAGRAMS[n].name} <span class="zh">${HEXAGRAMS[n].zh}</span></span><span class="s">${sub || TEXTS[n].brief}</span></span><span class="go">›</span></a>`;
const POS_NAME = ['', 'at the beginning', 'in the second place', 'in the third place', 'in the fourth place', 'in the fifth place', 'at the top'];
const lineLabel = (n, pos) => (pos === 7 ? t(n === 1 ? 'All lines nine (用九)' : 'All lines six (用六)')
  : `${t('Line {p}', { p: pos })} · ${HEXAGRAMS[n].lines[pos - 1] ? t('nine') : t('six')} ${t(POS_NAME[pos])}`);

// ---------- sheet ----------
const sheet = $('#sheet-backdrop');
function openSheet(html) { $('#sheet-body').innerHTML = html; sheet.hidden = false; $('#sheet').scrollTop = 0; }
function closeSheet() { sheet.hidden = true; }
$('#sheet-close').addEventListener('click', closeSheet);
sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

function trigramSheet(k) {
  const x = TRIGRAM_BY_KEY[k];
  const asLower = HEXAGRAMS.slice(1).filter((h) => h.lower === k && h.upper === k)[0];
  openSheet(`<div class="head">${trigramSvg(k, { w: 64 })}<div><h2 style="margin:0">${x.nature} <span class="zh">${x.zh}</span></h2><div class="muted">${x.py} · ${x.natureZh} · ${x.quality}</div></div></div>
    <p>${x.desc}</p>
    <table><tr><th>${t('Family')}</th><td>${x.family}</td></tr><tr><th>${t('Body')}</th><td>${x.body}</td></tr><tr><th>${t('Animal')}</th><td>${x.animal}</td></tr>
    <tr><th>${t('Later Heaven')}</th><td>${x.dirLater} · ${x.season}</td></tr><tr><th>${t('Earlier Heaven')}</th><td>${x.dirEarlier}</td></tr><tr><th>${t('Five phases')}</th><td>${x.phase}</td></tr></table>
    <h3>${t('Doubled')}</h3>${hexRow(asLower.n)}
    <p><a href="#/hexagrams/${k}">${t('All hexagrams with {tr}', { tr: x.nature })} ›</a></p>`);
}
function lineSheet(n, pos) {
  const li = lineInfo(n, pos), P = POSITIONS[pos - 1];
  openSheet(`<div class="head">${hexSvg(n, { w: 60, hi: pos })}<div><h2 style="margin:0">${lineLabel(n, pos)}</h2><div class="muted">${hexTitle(n)}</div></div></div>
    <p class="line-text">${lineText(n, pos)}</p>
    <h3>${t('This position')}</h3><p class="small">${P.role}</p>
    <ul class="facts small">
      <li>${li.yang ? t('Yang line') : t('Yin line')} ${t('in a')} ${pos % 2 ? t('yang place') : t('yin place')}: <b>${li.correct ? t('correct') : t('not correct')}</b></li>
      <li>${li.central ? t('<b>Central</b> – the middle of its trigram') : t('Not central')}</li>
      <li>${t('Partner: line {p}', { p: li.partner })} – <b>${li.corresponds ? t('they correspond (yin and yang answer each other)') : t('no correspondence (both {k})', { k: li.yang ? t('yang') : t('yin') })}</b></li>
      <li>${t('Level')}: ${t(P.place)}</li></ul>
    <p class="small"><a href="#/lesson/positions">${t('About line positions')} ›</a></p>`);
}

// ---------- casting ----------
let castState = null; // { method, question, values: [], yarrow? }
const rand = randomSource();
function newId() { return Date.now().toString(36) + Math.floor(rand() * 1e6).toString(36); }
function saveReading(c) {
  const r = { id: newId(), created: Date.now(), method: c.method, question: c.question.trim().slice(0, 300), values: c.values, notes: '' };
  if (c.plum) r.plum = c.plum;
  state.readings.unshift(r); save('readings');
  return r.id;
}

// Methods: the app casts (coins, yarrow) or the practitioner casts by hand and enters what they see.
const METHODS = {
  coins: { caster: 'app', name: 'Three coins', label: 'Three coins (cast by the app)' },
  yarrow: { caster: 'app', name: 'Yarrow stalks', label: 'Yarrow stalks (cast by the app)' },
  'self-coins': { caster: 'self', name: 'Three coins', label: 'My own coins' },
  'self-yarrow': { caster: 'self', name: 'Yarrow stalks', label: 'My own yarrow stalks' },
  'self-marbles': { caster: 'self', name: '16 marbles', label: 'My own marbles' },
  manual: { caster: 'self', name: 'I know the numbers', label: 'My own cast' },
  'plum-time': { caster: 'plum', name: 'This moment', label: 'Plum Blossom – the moment', premium: true },
  'plum-numbers': { caster: 'plum', name: 'Two numbers', label: 'Plum Blossom – two numbers', premium: true },
};
const METHOD_HELP = {
  coins: 'The app tosses three coins six times. Quick, and the most common method today.',
  yarrow: 'The app simulates the classic method round by round. Old yang changes more often than old yin.',
  'self-coins': 'Toss three real coins six times. For each toss, tap what you see – the app adds up the line and builds the hexagram from the bottom.',
  'self-yarrow': 'Work with 50 real stalks (or skewers). The app talks you through the three rounds of each line and checks your counting.',
  'self-marbles': 'Draw from a bag of 16 marbles in four colours – the same odds as the yarrow stalks, in a fraction of the time.',
  manual: 'You already know each line’s value (6, 7, 8 or 9) – for example from a cast written on paper.',
  'plum-time': 'Shao Yong’s method: the hexagram comes from the lunar date and the double hour of this moment. One moving line, read with Body and Use.',
  'plum-numbers': 'Take the first two numbers that come to mind – or numbers you meet in the situation. One moving line, read with Body and Use.',
};
const YARROW_STEP = ['Hold the 49 stalks. Divide them at random into two heaps, left and right.',
  'Gather the stalks that are left ({s}) and divide them again at random into two heaps.',
  'Gather the stalks that are left ({s}) and divide them one last time into two heaps.'];

function castView() {
  const c = castState;
  const n = c.values.length;
  const plum = c.method.startsWith('plum');
  const prog = plum ? '' : `<div class="cast-build">${c.values.length ? linesSvg(c.values, { w: 150 }) : ''}${Array.from({ length: 6 - n }).map((_, i) => `<div class="ghost-line ${i === 0 ? 'next' : ''}"></div>`).join('')}</div>`;
  const stepTxt = plum ? '' : n < 6 ? `<b>${t('Line {n} of 6', { n: n + 1 })}</b> – ${t(n === 0 ? 'the bottom line; the hexagram is built upwards' : 'goes on top of the lines you already have')}` : '';
  const self = METHODS[c.method].caster === 'self';
  let controls = '';
  if (c.method === 'coins') controls = `<div class="coins big" id="coins">${(c.lastCoins || [0, 0, 0]).map((x) => `<span class="coin ${x === 3 ? 'heads' : x === 2 ? 'tails' : ''}">${x === 3 ? t('heads') : x === 2 ? t('tails') : '?'}</span>`).join('')}</div>
      ${c.lastValue ? `<p class="small center">${c.lastCoins.join(' + ')} = <b>${c.lastValue}</b> · ${t(LINE_VALUES[c.lastValue].name)}</p>` : `<p class="small center muted">${t('Heads = 3, tails = 2. Focus on your question and toss.')}</p>`}
      <button class="btn block" id="toss">${t('Toss the coins')}</button>`;
  else if (c.method === 'yarrow') controls = `${c.lastSteps ? `<div class="yarrow-steps small">${c.lastSteps.map((s, i) => `<div>${t('Round {i}', { i: i + 1 })}: ${t('{l} left · {r} right → set aside {x}, {rem} remain', { l: s.left, r: s.right, x: s.removed, rem: s.remaining })}</div>`).join('')}
      <div>${t('{rem} ÷ 4 = {v}', { rem: c.lastSteps[2].remaining, v: c.lastValue })} · <b>${t(LINE_VALUES[c.lastValue].name)}</b></div></div>` : `<p class="small center muted">${t('49 stalks are divided at random three times for each line.')}</p>`}
      <button class="btn block" id="divide">${t('Divide the stalks')}</button>`;
  else if (c.method === 'self-coins') {
    const sc = c.sc || (c.sc = [0, 0, 0]);
    const done = sc.every(Boolean), sum = sc.reduce((a, x) => a + x, 0);
    controls = `<p class="small center">${t('Toss your three coins, then tap each coin to show what landed: heads (3) or tails (2).')}</p>
      <div class="coins big">${sc.map((x, i) => `<button type="button" class="coin ${x === 3 ? 'heads' : x === 2 ? 'tails' : ''}" data-coin="${i}">${x === 3 ? t('heads') : x === 2 ? t('tails') : t('tap')}</button>`).join('')}</div>
      <p class="small center ${done ? '' : 'muted'}">${done ? `${sc.join(' + ')} = <b>${sum}</b> → ${linesSvg([sum], { w: 60, cls: 'inline' })} ${t(LINE_VALUES[sum].name)}${LINE_VALUES[sum].changing ? ` – <b>${t('changing')}</b>` : ''}` : t('Heads = the side you choose as “yang” (often the side with characters or the head). Keep it the same for all six tosses.')}</p>
      <button class="btn block" id="add-coins" ${done ? '' : 'disabled'}>${t('Add line {n}', { n: n + 1 })}</button>`;
  } else if (c.method === 'self-yarrow') {
    const y = c.y || (c.y = { stalks: 49, rounds: [], l: 0, r: 0, err: '' });
    const round = y.rounds.length;
    const rem = (side) => `<div class="rem-row"><span>${t(side === 'l' ? 'Left heap' : 'Right heap')}</span>${[1, 2, 3, 4].map((k) => `<button type="button" class="chip-btn ${y[side] === k ? 'on' : ''}" data-rem="${side}${k}">${k}</button>`).join('')}</div>`;
    controls = `<div class="yarrow-guide">
      ${n === 0 && round === 0 ? `<p class="small">${t('Take 50 stalks and lay one aside – it watches over the cast and is not used again. The other 49 are used for every line.')}</p>` : ''}
      ${y.rounds.length ? `<div class="yarrow-steps small">${y.rounds.map((r, i) => `<div>${t('Round {i}', { i: i + 1 })}: ${t('set aside {x}, {rem} remain', { x: r.removed, rem: r.remaining })} ✓</div>`).join('')}</div>` : ''}
      <h4>${t('Round {i} of 3', { i: round + 1 })}</h4>
      <ol class="small steps"><li>${t(YARROW_STEP[round], { s: y.stalks })}</li>
        <li>${t('Take one stalk from the right heap and hold it between the fingers of your left hand.')}</li>
        <li>${t('Count off the left heap in fours. How many are left over? (If it divides evenly, the remainder is 4.)')}</li>
        <li>${t('Do the same with the right heap.')}</li></ol>
      ${rem('l')}${rem('r')}
      ${y.err ? `<p class="small error">${y.err}</p>` : ''}
      <button class="btn block" id="y-next" ${y.l && y.r ? '' : 'disabled'}>${y.l && y.r ? t('Set aside {x} stalks', { x: 1 + y.l + y.r }) : t('Enter both remainders')}</button></div>`;
  } else if (c.method === 'self-marbles') controls = `<p class="small center">${t('Draw one marble without looking, note its colour, put it back and shake the bag.')}</p>
      <div class="manual">${[[6, 'the single marble'], [9, 'one of the 3'], [7, 'one of the 5'], [8, 'one of the 7']].map(([v, w]) => `<button class="btn secondary" data-v="${v}">${linesSvg([v], { w: 60, cls: 'inline' })}<span><b>${t(w)}</b><br>${t(LINE_VALUES[v].name)} (${v})</span></button>`).join('')}</div>`;
  else if (c.method === 'plum-time' || c.method === 'plum-numbers') {
    const pc = c.method === 'plum-time' ? plumTime(new Date()) : c.nums ? plumNumbers(c.nums[0], c.nums[1]) : null;
    const T = (k) => TRIGRAM_BY_KEY[k];
    controls = c.method === 'plum-numbers' && !pc ? `<p class="small center">${t('Let two numbers come to mind – don’t think about them. Or use numbers you meet in the situation.')}</p>
        <div class="row"><label>${t('First number')}<input type="number" id="pa" min="1" max="9999" inputmode="numeric"></label><label>${t('Second number')}<input type="number" id="pb" min="1" max="9999" inputmode="numeric"></label></div>
        <button class="btn block" id="p-go" style="margin-top:10px">${t('Build the hexagram')}</button>`
      : `<div class="plum-steps small">${c.method === 'plum-time'
          ? `<div>${t('Lunar date: {l} – year of the {a} ({b}) = {y}, month {m}, day {d}', { l: pc.inputs.label, a: t(BRANCH_ANIMALS[pc.inputs.yearNum - 1]), b: PB[pc.inputs.yearNum - 1], y: pc.inputs.yearNum, m: pc.inputs.month, d: pc.inputs.day })}</div>
             <div>${t('Double hour: {b} = {h}', { b: PB[pc.inputs.hourNum - 1], h: pc.inputs.hourNum })}</div>`
          : `<div>${t('Your numbers: {a} and {b}', { a: pc.inputs.a, b: pc.inputs.b })}</div>`}
        <div>${t('Upper: {s} ÷ 8 → {r} = {tr}', { s: pc.sums.upper, r: pc.sums.upper % 8 || 8, tr: `${T(pc.upper).nature} ${T(pc.upper).zh}` })}</div>
        <div>${t('Lower: {s} ÷ 8 → {r} = {tr}', { s: pc.sums.lower, r: pc.sums.lower % 8 || 8, tr: `${T(pc.lower).nature} ${T(pc.lower).zh}` })}</div>
        <div>${t('Moving line: {s} ÷ 6 → {m}', { s: pc.sums.moving, m: pc.moving })}</div></div>
        <div class="dg-row dg-center">${hexSvg(pc.hex, { w: 90, values: pc.values })}</div><p class="center"><b>${hexTitle(pc.hex)}</b></p>
        <button class="btn block" id="p-save">${t('Read this hexagram')}</button>`;
    if (pc) c.pending = pc;
  }
  else controls = `<p class="small center muted">${t('Enter the value of the line you cast:')}</p><div class="manual">${[6, 7, 8, 9].map((v) => `<button class="btn secondary" data-v="${v}">${linesSvg([v], { w: 60, cls: 'inline' })}<span><b>${v}</b> ${t(LINE_VALUES[v].name)}</span></button>`).join('')}</div>`;
  view.innerHTML = `${c.question ? `<p class="question">“${esc(c.question)}”</p>` : ''}<div class="card cast-card">${c.note ? `<p class="done-note small">✓ ${c.note}</p>` : ''}${prog}<p class="center small">${stepTxt}</p>${controls}
    ${self && n < 6 ? `<p class="help center">${t('Tip: also draw each line on paper as you go, from the bottom up.')}</p>` : ''}
    ${n || c.y?.rounds.length ? `<button class="btn secondary block" id="undo" style="margin-top:10px">${t(c.y?.rounds.length ? 'Start this line again' : 'Undo last line')}</button>` : ''}</div>`;
  c.note = '';
  const add = (v) => { c.values.push(v); c.sc = undefined; c.y = undefined;
    if (c.values.length === 6) { const id = saveReading(c); castState = null; go(`#/reading/${id}`, true); } else castView(); };
  $('#toss')?.addEventListener('click', () => {
    const r = tossCoins(rand); c.lastCoins = r.coins; c.lastValue = r.value;
    $('#coins').querySelectorAll('.coin').forEach((el) => el.classList.add('spin'));
    $('#toss').disabled = true;
    setTimeout(() => add(r.value), 550);
  });
  $('#divide')?.addEventListener('click', () => { const r = yarrowLine(rand); c.lastSteps = r.steps; c.lastValue = r.value; add(r.value); });
  view.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => add(Number(b.dataset.v))));
  view.querySelectorAll('[data-coin]').forEach((b) => b.addEventListener('click', () => { const i = Number(b.dataset.coin); c.sc[i] = c.sc[i] === 3 ? 2 : 3; castView(); }));
  $('#p-go')?.addEventListener('click', () => { const a = Math.round(Number($('#pa').value)), b = Math.round(Number($('#pb').value));
    if (!(a >= 1 && b >= 1)) { alert(t('Please enter two whole numbers from 1 upwards.')); return; } c.nums = [a, b]; castView(); });
  $('#p-save')?.addEventListener('click', () => { const pc = c.pending;
    c.values = pc.values; c.plum = { kind: pc.kind, inputs: pc.inputs, upper: pc.upper, lower: pc.lower, moving: pc.moving };
    const id = saveReading(c); castState = null; go(`#/reading/${id}`, true); });
  $('#add-coins')?.addEventListener('click', () => add(c.sc.reduce((a, x) => a + x, 0)));
  view.querySelectorAll('[data-rem]').forEach((b) => b.addEventListener('click', () => { c.y[b.dataset.rem[0]] = Number(b.dataset.rem[1]); c.y.err = ''; castView(); }));
  $('#y-next')?.addEventListener('click', () => {
    const y = c.y, removed = 1 + y.l + y.r, ok = y.rounds.length === 0 ? [5, 9] : [4, 8];
    if (!ok.includes(removed)) {
      y.err = t('{x} doesn’t add up – in this round the held stalk and both remainders always make {a} or {b}. Please count the heaps again.', { x: removed, a: ok[0], b: ok[1] });
      y.l = y.r = 0; castView(); return;
    }
    y.stalks -= removed; y.rounds.push({ removed, remaining: y.stalks }); y.l = y.r = 0;
    if (y.rounds.length === 3) { const v = y.stalks / 4; c.note = t('Line {n}: {rem} stalks remain, {rem} ÷ 4 = {v} – {name}.', { n: c.values.length + 1, rem: y.stalks, v, name: t(LINE_VALUES[v].name) }); add(v); } else castView();
  });
  $('#undo')?.addEventListener('click', () => {
    if (c.y?.rounds.length) c.y = undefined; else { c.values.pop(); c.sc = undefined; c.y = undefined; }
    c.lastCoins = c.lastValue = c.lastSteps = undefined; castView();
  });
}

function textBlock(n, pos, main) {
  return `<div class="text-block ${main ? 'main' : ''}">${main ? `<span class="pill">${t('Main text')}</span>` : ''}
    <div class="tb-head">${pos ? lineLabel(n, pos) : t('Judgment')} · <a href="#/hex/${n}">${hexTitle(n)}</a></div><p>${pos ? lineText(n, pos) : TEXTS[n].judgment}</p></div>`;
}
function readingText(r) {
  const p = primaryOf(r.values), rel = relatingOf(r.values), ch = changingLines(r.values);
  return [r.question ? `“${r.question}”` : '', `${hexSymbol(p)} ${hexTitle(p)} (${HEXAGRAMS[p].zh})`,
    ch.length ? `${t('Changing lines')}: ${ch.join(', ')} → ${hexSymbol(rel)} ${hexTitle(rel)} (${HEXAGRAMS[rel].zh})` : t('No changing lines'),
    '', TEXTS[p].judgment, '', `— ${t('I Ching Academy')}`].filter((x, i) => x || i > 2).join('\n');
}

// ---------- routes ----------
const routes = {
  learn() {
    const done = LESSONS.filter((l) => state.done[l.id]).length;
    const next = LESSONS.find((l) => !state.done[l.id]);
    const d = hexagramOfDay();
    setTitle(t('I Ching Academy'));
    view.innerHTML = `<div class="card hero"><div class="big">易</div><h2 style="margin:8px 0 4px">${t('Learn the Book of Changes')}</h2>
      <p>${done === LESSONS.length ? t('Course complete! Keep practising with readings and the quiz.') : t('{done} of {n} lessons completed.', { done, n: LESSONS.length })}</p>
      <div class="progress"><i style="width:${(done / LESSONS.length) * 100}%"></i></div>
      ${next ? `<a class="btn gold" style="margin-top:14px" href="#/lesson/${next.id}">${done ? t('Continue') : t('Start')}: ${next.title}</a>` : ''}</div>
      ${premium.isPremium() ? '' : `<a class="card premium-banner" href="#/premium"><span class="pb-icon">✦</span><span><b>${premium.WEB ? t('Get the app') : t('Premium')}</b> · ${t('all {n} lessons, full readings and all 64 hexagram texts', { n: LESSONS.length })}</span><span class="go">›</span></a>`}
      <a class="card daily" href="#/hex/${d}">${hexSvg(d, { w: 54 })}<span><span class="lvl">${t('Hexagram of the day')}</span><div class="t"><b>${d}</b> ${HEXAGRAMS[d].name} <span class="zh">${HEXAGRAMS[d].zh}</span></div><div class="s">${TEXTS[d].brief}</div></span></a>
      <a class="card daily" href="#/fengshui"><span class="fs-icon">☯</span><span><span class="lvl">${t('I Ching in everyday life')}${premium.isPremium() ? '' : ' · 🔒 Premium'}</span><div class="t">${t('Feng shui & numbers')}</div><div class="s">${t('Your Kua number and good directions, the Bagua map of your home, the Lo Shu square')}</div></span></a>
      ${LEVELS.map((lvl) => { const group = LESSONS.filter((l) => l.level === lvl); const gd = group.filter((l) => state.done[l.id]).length;
        return `<div class="lvl-head"><h3>${t(lvl)}</h3><span class="small muted">${t('{done} of {n}', { done: gd, n: group.length })}</span></div>
        <div class="list">${group.map((l) => { const i = LESSONS.indexOf(l);
          const lock = premium.lessonIsLocked(i);
          return `<a class="card lesson-item ${state.done[l.id] ? 'done' : ''} ${next && l.id === next.id ? 'here' : ''} ${lock ? 'locked' : ''}" href="#/lesson/${l.id}"><span class="badge">${lock ? '🔒' : state.done[l.id] ? '✓' : l.zh.slice(0, 2)}</span>
          <span><span class="lvl">${t('Lesson {n}', { n: i + 1 })}${lock ? ' · Premium' : ''}</span><div class="t">${l.title}</div><div class="s">${l.summary}</div></span></a>`; }).join('')}</div>`; }).join('')}
      <a class="card about-link" href="#/about"><span>⚙︎</span><span><b>${t('Settings, support & backup')}</b><br><span class="small muted">${t('Appearance, text size, backup and legal notice')}</span></span><span class="go">›</span></a>`;
  },

  lesson(id) {
    const idx = LESSONS.findIndex((l) => l.id === id);
    const l = LESSONS[idx];
    if (!l) return go('#/learn', true);
    setTitle(l.title, true);
    const next = LESSONS[idx + 1];
    if (premium.lessonIsLocked(idx)) {
      view.innerHTML = `<div class="lvl small">${t('LESSON {n}', { n: idx + 1 })} · ${t(l.level).toUpperCase()} · PREMIUM</div>
        <h2>${l.title} <span class="zh accent">${l.zh}</span></h2><p>${l.summary}</p>${paywallCard(t('This lesson is part of Premium.'))}`;
      bindPaywall(); return;
    }
    view.innerHTML = `<article class="lesson-body"><div class="lvl small">${t('LESSON {n}', { n: idx + 1 })} · ${t(l.level).toUpperCase()}</div>
      <h2>${l.title} <span class="zh accent">${l.zh}</span></h2>${l.body}</article>
      <div class="card"><h3 style="margin-top:0">${t('Check yourself')}</h3><div id="lq"></div></div>
      <div class="row">${next ? `<a class="btn secondary" href="#/lesson/${next.id}">${t('Next lesson')} ›</a>` : `<a class="btn secondary" href="#/cast">${t('Cast a hexagram')} ›</a>`}</div>`;
    renderDiagrams(view, { onTrigram: trigramSheet });
    runQuiz($('#lq'), l.quiz, (score) => { if (score === l.quiz.length || score >= l.quiz.length - 1) { state.done[l.id] = true; save('done'); } }, { lesson: true });
  },

  cast(arg) {
    setTitle(t('Cast a hexagram'), !!castState || !!METHODS[arg]);
    if (castState && arg === 'go') return castView();
    castState = null;
    if (METHODS[arg]) { state.settings.method = arg; save('settings'); }
    let m = METHODS[state.settings.method] ? state.settings.method : 'coins';
    view.innerHTML = `<div class="card"><h2 style="margin-top:0">${t('Ask the I Ching')}</h2>
      <label for="q">${t('Your question (optional)')}</label><textarea id="q" rows="3" maxlength="300" placeholder="${t('e.g. What should I keep in mind about …?')}"></textarea>
      <div id="q-hints"><p class="help">${t('Open, about one situation, and about your own part. Take a moment to settle your mind before you start.')}</p></div>
      <p class="small"><button type="button" class="linklike" id="q-help">💡 ${t('Help with my question')}</button> · <a href="#/lesson/asking">${t('Why it matters')}</a></p>
      <label>${t('Who casts?')}</label><div class="seg seg-wrap" id="caster"><button type="button" data-c="self">✋ ${t('Myself')}</button><button type="button" data-c="app">📱 ${t('The app')}</button><button type="button" data-c="plum">🌸 ${t('Plum Blossom')}</button></div>
      <label>${t('Method')}</label><div class="chips" id="method"></div>
      <p class="help" id="m-help"></p>
      <div id="cast-go"></div>
      </div>
      ${state.readings.length ? `<h3>${t('Recent readings')}</h3><div class="list">${state.readings.slice(0, 3).map(readingRow).join('')}</div><p><a href="#/journal">${t('All readings')} ›</a></p>`
        : `<p class="note">${t('Casting for the first time? The lesson “Cast your first hexagram by hand” walks you through it.')} <a href="#/lesson/firstcast">${t('Open the lesson')}</a></p>`}`;
    const draw = () => {
      const caster = METHODS[m].caster;
      view.querySelectorAll('[data-c]').forEach((b) => b.classList.toggle('on', b.dataset.c === caster));
      $('#method').innerHTML = Object.entries(METHODS).filter(([, x]) => x.caster === caster).map(([k, x]) => `<button type="button" class="chip-btn ${k === m ? 'on' : ''}" data-m="${k}">${x.premium && !premium.isPremium() ? '🔒 ' : ''}${t(x.name)}</button>`).join('');
      $('#m-help').textContent = t(METHOD_HELP[m]);
      state.settings.method = m; save('settings');
      const full = premium.journalFull(state.readings.length), locked = METHODS[m].premium && !premium.isPremium();
      $('#cast-go').innerHTML = locked ? paywallCard(t('Plum Blossom is part of Premium.'), t('Cast from the moment or from two numbers, with the classic Body and Use reading – plus all lessons and full readings.'))
        : full ? `<p class="note" style="margin-top:14px">${t('Your journal is full ({n} readings in the free version). Delete an old reading in the journal, or unlock Premium for an unlimited journal.', { n: premium.FREE_READINGS })}</p>${paywallCard(t('Unlimited journal with Premium'))}`
          : `<button class="btn block" id="start" style="margin-top:14px">${t('Begin')}</button>`;
      bindPaywall();
      $('#start')?.addEventListener('click', () => { castState = { method: m, question: $('#q').value, values: [] }; go('#/cast/go'); });
    };
    draw();
    $('#caster').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b || METHODS[m].caster === b.dataset.c) return;
      m = { self: state.settings.lastSelf || 'self-coins', app: state.settings.lastApp || 'coins', plum: state.settings.lastPlum || 'plum-time' }[b.dataset.c]; draw(); });
    $('#method').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (!b) return; m = b.dataset.m;
      state.settings[{ self: 'lastSelf', app: 'lastApp', plum: 'lastPlum' }[METHODS[m].caster]] = m; draw(); });
    let hintTimer;
    $('#q').addEventListener('input', (e) => { clearTimeout(hintTimer); hintTimer = setTimeout(() => {
      const h = $('#q-hints'); if (h) h.innerHTML = e.target.value.trim() ? hintsHtml(e.target.value) : ''; }, 350); });
    $('#q-help').addEventListener('click', () => {
      openSheet(`<h2 style="margin-top:0">${t('Asking a good question')}</h2>
        <ul class="small"><li>${t('<b>Open:</b> ask “what” or “how”, not yes/no – the answer is a picture, not a verdict.')}</li>
        <li>${t('<b>Your part:</b> ask about what you can do, not what others think.')}</li>
        <li>${t('<b>One situation:</b> two options? Cast once for each.')}</li>
        <li>${t('<b>Specific and sincere:</b> name the real situation.')}</li>
        <li>${t('<b>Once:</b> work with the answer instead of asking again.')}</li></ul>
        <h3>${t('Patterns')}</h3><div class="chips">${PATTERNS.map((x) => `<button class="chip-btn" data-ex="${esc(t(x))}">${esc(t(x))}</button>`).join('')}</div>
        ${EXAMPLES.map((g) => `<h3>${t(g.topic)}</h3><div class="ex-list">${g.items.map((x) => `<button class="ex-btn" data-ex="${esc(t(x))}">${esc(t(x))}</button>`).join('')}</div>`).join('')}
        <p class="small"><a href="#/lesson/asking">${t('Lesson: How to ask a good question')} ›</a></p>`);
      $('#sheet-body').querySelectorAll('[data-ex]').forEach((b) => b.addEventListener('click', () => {
        const q = $('#q'); q.value = b.dataset.ex.replace('…', '').replace(/\s+\?$/, ' ').trimStart(); closeSheet(); q.focus();
        q.setSelectionRange(q.value.length, q.value.length); q.dispatchEvent(new Event('input')); }));
    });
  },

  reading(id) {
    const r = state.readings.find((x) => x.id === id);
    if (!r) return go('#/journal', true);
    setTitle(t('Reading'), true);
    const p = primaryOf(r.values), rel = relatingOf(r.values), ch = changingLines(r.values);
    const f = readingFocus(r.values);
    const full = premium.isPremium();
    const up = TRIGRAM_BY_KEY[HEXAGRAMS[p].upper], lo = TRIGRAM_BY_KEY[HEXAGRAMS[p].lower];
    view.innerHTML = `${r.question ? `<p class="question">“${esc(r.question)}”</p>` : ''}<p class="small muted center">${fmtDate(r.created)} · ${t((METHODS[r.method] || METHODS.coins).label)}</p>
      <div class="card reading-head"><div class="dg-row dg-center">
        <a class="dg-cap" href="#/hex/${p}">${hexSvg(p, { w: 100, values: r.values })}<b>${hexTitle(p)}</b><span class="zh">${HEXAGRAMS[p].zh} ${HEXAGRAMS[p].py}</span></a>
        ${ch.length ? `<span class="arrow">→</span><a class="dg-cap" href="#/hex/${rel}">${hexSvg(rel, { w: 100 })}<b>${hexTitle(rel)}</b><span class="zh">${HEXAGRAMS[rel].zh} ${HEXAGRAMS[rel].py}</span></a>` : ''}</div>
        <p class="small center muted">${up.nature} ${t('over')} ${lo.nature}${ch.length ? ` · ${t('changing lines')}: ${ch.join(', ')}` : ` · ${t('no changing lines')}`}</p></div>
      ${r.plum ? `<div class="card plum-card"><h3 style="margin-top:0">🌸 ${t('Plum Blossom: Body and Use')}</h3>${bodyUseHtml(r.plum.upper, r.plum.lower, r.plum.moving)}
        <p class="small muted">${t('The moving line and the relating hexagram show how the matter develops; the nuclear hexagram (below) shows the process in between.')} <a href="#/lesson/plum">${t('About Plum Blossom')}</a></p></div>` : ''}
      <div class="card"><h3 style="margin-top:0">${t('In brief')}</h3><p><b>${HEXAGRAMS[p].name}:</b> ${TEXTS[p].brief}</p>${ch.length ? `<p><b>→ ${HEXAGRAMS[rel].name}:</b> ${TEXTS[rel].brief}</p>` : ''}
        <p class="small muted">${t(RULE_TEXT[f.rule])}</p>${f.focus.filter((x) => full || x.main).map((x) => textBlock(x.hex, x.line, x.main)).join('')}</div>
      ${full ? `<div class="card"><h3 style="margin-top:0">${hexTitle(p)} <span class="zh">${HEXAGRAMS[p].zh}</span></h3>
        <h4>${t('Judgment')}</h4><p>${TEXTS[p].judgment}</p><h4>${t('Image')}</h4><p>${TEXTS[p].image}</p>
        ${ch.length ? `<h4>${t('Changing lines')}</h4>${ch.map((pos) => `<div class="line-item"><b>${lineLabel(p, pos)}</b><p>${lineText(p, pos)}</p></div>`).join('')}${ch.length === 6 && TEXTS[p].use ? `<div class="line-item"><b>${lineLabel(p, 7)}</b><p>${TEXTS[p].use}</p></div>` : ''}` : ''}</div>
      ${ch.length ? `<div class="card"><h3 style="margin-top:0">→ ${hexTitle(rel)} <span class="zh">${HEXAGRAMS[rel].zh}</span></h3><p class="small muted">${t('Where things are heading.')}</p>
        <h4>${t('Judgment')}</h4><p>${TEXTS[rel].judgment}</p><h4>${t('Image')}</h4><p>${TEXTS[rel].image}</p></div>` : ''}
      <div class="card"><h3 style="margin-top:0">${t('Going deeper')}</h3>${hexRow(nuclearOf(p), t('Nuclear hexagram – what works beneath the surface'))}</div>`
      : `<div class="card"><h4 style="margin-top:0">${t('Judgment')} · ${hexTitle(p)}</h4><p>${TEXTS[p].judgment}</p></div>
        ${paywallCard(t('See the full reading'), t('The Image, every changing line, the relating hexagram in full and the nuclear hexagram – the whole picture of your answer.'))}`}
      <div class="card"><h3 style="margin-top:0">${t('Your notes')}</h3><textarea id="notes" rows="5" maxlength="5000" placeholder="${t('First thoughts, what happened later …')}">${esc(r.notes)}</textarea><p class="help" id="saved-hint">${t('Saved automatically on this device.')}</p></div>
      <div class="row"><button class="btn secondary" id="share">${t('Share')}</button><button class="btn secondary" id="del">${t('Delete')}</button></div>
      <p><a class="btn block" href="#/cast" style="margin-top:12px">${t('New reading')}</a></p>`;
    bindPaywall();
    $('#notes').addEventListener('input', (e) => { r.notes = e.target.value; save('readings'); });
    $('#share').addEventListener('click', async () => { const res = await shareText(t('My I Ching reading'), readingText(r)); if (res === 'copied') alert(t('Copied to the clipboard.')); });
    $('#del').addEventListener('click', () => { if (confirm(t('Delete this reading?'))) { state.readings = state.readings.filter((x) => x.id !== r.id); save('readings'); go('#/journal', true); } });
  },

  hexagrams(filter) {
    setTitle(t('The 64 hexagrams'));
    const mode = filter && TRIGRAM_BY_KEY[filter] ? 'grid' : (state.settings.libMode || 'grid');
    const order = ['qian', 'dui', 'li', 'zhen', 'xun', 'kan', 'gen', 'kun'];
    const grid = `<div class="hex-grid"><div class="corner small muted">${t('upper')} ↓<br>${t('lower')} →</div>${order.map((k) => `<button class="gh" data-tri="${k}">${trigramSvg(k, { w: 22 })}<span>${TRIGRAM_BY_KEY[k].zh}</span></button>`).join('')}
      ${order.map((u) => `<button class="gh" data-tri="${u}">${trigramSvg(u, { w: 22 })}<span>${TRIGRAM_BY_KEY[u].zh}</span></button>${order.map((l) => { const h = HEXAGRAMS.find((x) => x && x.upper === u && x.lower === l);
        const dim = filter && TRIGRAM_BY_KEY[filter] && u !== filter && l !== filter;
        return `<a class="gc ${dim ? 'dim' : ''}" href="#/hex/${h.n}" title="${h.name}">${hexSvg(h.n, { w: 26 })}<span>${h.n}</span></a>`; }).join('')}`).join('')}</div>
      ${filter && TRIGRAM_BY_KEY[filter] ? `<p class="small center">${t('Highlighted: hexagrams with {tr}', { tr: triName(filter) })} · <a href="#/hexagrams">${t('show all')}</a></p>` : `<p class="help center">${t('Rows: upper trigram · columns: lower trigram. Tap a trigram for details.')}</p>`}`;
    view.innerHTML = `<input type="search" id="hs" placeholder="${t('Search by number, name or keyword')}" autocomplete="off">
      <div class="seg" id="lib-mode" style="margin:10px 0"><button data-lm="grid" class="${mode === 'grid' ? 'on' : ''}">${t('8 × 8 grid')}</button><button data-lm="list" class="${mode === 'list' ? 'on' : ''}">${t('List 1–64')}</button></div>
      <div id="lib">${mode === 'grid' ? grid : `<div class="list">${HEXAGRAMS.slice(1).map((h) => hexRow(h.n)).join('')}</div>`}</div>`;
    $('#lib-mode').addEventListener('click', (e) => { const b = e.target.closest('[data-lm]'); if (!b) return; state.settings.libMode = b.dataset.lm; save('settings'); routes.hexagrams(); });
    $('#lib').addEventListener('click', (e) => { const b = e.target.closest('[data-tri]'); if (b) trigramSheet(b.dataset.tri); });
    $('#hs').addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      if (!q) { routes.hexagrams(filter); return; }
      const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
      const hits = HEXAGRAMS.slice(1).filter((h) => String(h.n) === q || norm(h.name).includes(norm(q)) || norm(h.py).includes(norm(q)) || h.zh.includes(q) || TEXTS[h.n].kw.some((k) => k.includes(q)));
      $('#lib').innerHTML = hits.length ? `<div class="list">${hits.map((h) => hexRow(h.n)).join('')}</div>` : `<p class="muted center">${t('No hexagram found.')}</p>`;
    });
  },

  hex(arg) {
    const n = Number(arg);
    if (!(n >= 1 && n <= 64)) return go('#/hexagrams', true);
    const h = HEXAGRAMS[n], x = TEXTS[n];
    const full = premium.isPremium();
    setTitle(hexTitle(n), true);
    const rel = [[t('Pair partner'), partnerOf(n), t('the other half of its King Wen pair')], [t('Inverse'), inverseOf(n), t('upside down – the other side’s view')],
      [t('Opposite'), oppositeOf(n), t('every line changed – the shadow side')], [t('Nuclear'), nuclearOf(n), t('lines 2–5 – the inner core')]];
    view.innerHTML = `<div class="card hex-head"><div class="hh-fig" id="hfig">${hexSvg(n, { w: 120, num: true })}</div>
      <div><div class="lvl">${t('Hexagram {n}', { n })}</div><h2 style="margin:2px 0"><span class="zh">${h.zh}</span> ${h.py}</h2><div class="hh-name">${h.name}</div>
      <div class="chips">${x.kw.map((k) => `<span class="chip">${k}</span>`).join('')}</div></div></div>
      <div class="tri-pair"><button class="tri-card" data-tri="${h.upper}">${trigramSvg(h.upper, { w: 38 })}<span><span class="small muted">${t('Upper')}</span><br><b>${triName(h.upper)}</b></span></button>
        <button class="tri-card" data-tri="${h.lower}">${trigramSvg(h.lower, { w: 38 })}<span><span class="small muted">${t('Lower')}</span><br><b>${triName(h.lower)}</b></span></button></div>
      <div class="card"><p class="brief">${x.brief}</p><h4>${t('Judgment')}</h4><p>${x.judgment}</p>${full ? `<h4>${t('Image')}</h4><p>${x.image}</p>` : ''}</div>
      ${full ? `<div class="card"><h3 style="margin-top:0">${t('The lines')}</h3><p class="help">${t('From the top line down. Tap a line for its position.')}</p>
        ${[6, 5, 4, 3, 2, 1].map((pos) => `<button class="line-item btnlike" data-pos="${pos}">${linesSvg([h.lines[pos - 1]], { w: 44, cls: 'inline' })}<span><b>${lineLabel(n, pos)}</b><br>${x.lines[pos - 1]}</span></button>`).join('')}
        ${x.use ? `<div class="line-item"><span><b>${lineLabel(n, 7)}</b><br>${x.use}</span></div>` : ''}</div>
      <div class="card"><h3 style="margin-top:0">${t('Related hexagrams')}</h3>${rel.map(([lbl, m, sub]) => hexRow(m, `<b>${lbl}</b> – ${sub}`, 40)).join('')}</div>`
      : paywallCard(t('The full hexagram'), t('The Image, all six line texts with their positions, and the related hexagrams – for all 64 hexagrams.'))}
      <div class="row"><a class="btn secondary" href="#/hex/${n === 1 ? 64 : n - 1}">‹ ${n === 1 ? 64 : n - 1}</a><a class="btn secondary" href="#/hex/${n === 64 ? 1 : n + 1}">${n === 64 ? 1 : n + 1} ›</a></div>`;
    view.querySelectorAll('[data-tri]').forEach((b) => b.addEventListener('click', () => trigramSheet(b.dataset.tri)));
    view.querySelectorAll('[data-pos]').forEach((b) => b.addEventListener('click', () => lineSheet(n, Number(b.dataset.pos))));
    $('#hfig').addEventListener('click', (e) => { const g = e.target.closest('[data-line]'); if (!g) return; if (full) lineSheet(n, Number(g.dataset.line)); else go('#/premium'); });
    bindPaywall();
  },

  quiz(cat) {
    if (cat && CATEGORIES.some((c) => c.id === cat)) {
      const c = CATEGORIES.find((x) => x.id === cat);
      setTitle(c.name, true);
      if (premium.quizIsLocked(cat)) { view.innerHTML = paywallCard(t('This quiz is part of Premium.')); bindPaywall(); return; }
      view.innerHTML = '<div class="card" id="qz"></div>';
      runQuiz($('#qz'), makeRound(cat, 10), (score) => { if (score > (state.best[cat] || 0)) { state.best[cat] = score; save('best'); } });
      return;
    }
    setTitle(t('Quiz'));
    view.innerHTML = `<p class="muted">${t('Ten questions per round, new ones every time.')}</p><div class="cat-grid">${CATEGORIES.map((c) => `<button class="cat" data-cat="${c.id}"><div class="zh accent">${c.zh}</div><b>${premium.quizIsLocked(c.id) ? '🔒 ' : ''}${c.name}</b><div class="small muted">${c.desc}</div><div class="best">${state.best[c.id] ? t('Best: {s}/10', { s: state.best[c.id] }) : ''}</div></button>`).join('')}</div>`;
    view.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => go(`#/quiz/${b.dataset.cat}`)));
  },

  journal() {
    setTitle(t('Journal'));
    view.innerHTML = state.readings.length ? `<p class="muted small">${t('{n} reading(s), stored only on this device.', { n: state.readings.length })}${premium.isPremium() ? '' : ` ${t('Free version: up to {n}.', { n: premium.FREE_READINGS })} <a href="#/premium">${t('Unlimited with Premium')}</a>`}</p><div class="list">${state.readings.map(readingRow).join('')}</div>`
      : `<div class="card center"><div class="big-zh">記</div><h2>${t('No readings yet')}</h2><p class="muted">${t('Every hexagram you cast is saved here with your question, so you can add notes and look back later.')}</p><a class="btn" href="#/cast">${t('Cast your first hexagram')}</a></div>`;
  },

  fengshui(sub) {
    const pages = { kua: t('Your Kua number'), map: t('Bagua map of your home'), loshu: t('The Lo Shu square') };
    setTitle(pages[sub] || t('Feng shui & numbers'), true);
    if (!premium.isPremium()) {
      view.innerHTML = `<div class="card hero"><div class="big">☯</div><h2 style="margin:8px 0 4px">${t('Feng shui & numbers')}</h2><p>${t('The trigrams in your home and in numbers.')}</p></div>
        <ul class="benefits card"><li><b>${t('Your Kua number')}</b><span>${t('Your personal trigram, East or West group, and your four good and four difficult directions')}</span></li>
        <li><b>${t('Bagua map of your home')}</b><span>${t('Nine areas of life, their trigrams, phases and colours – with your own good directions marked')}</span></li>
        <li><b>${t('The Lo Shu square')}</b><span>${t('The magic square behind the Later Heaven Bagua, and your Lo Shu birth grid')}</span></li></ul>
        ${paywallCard(t('Feng shui & numbers are part of Premium.'))}`;
      bindPaywall(); return;
    }
    const k = state.settings.kua;
    const res = k ? kuaNumber(k.y, k.m, k.d, k.sex) : null;
    const mm = res ? mansions(res.kua) : null;
    const mansionAt = (dir) => mm && MANSIONS.find((x) => mm[x.key].direction === dir);
    if (!sub) {
      view.innerHTML = `<div class="list">
        <a class="card daily" href="#/fengshui/kua"><span class="fs-icon">${res ? res.kua : '命'}</span><span><div class="t">${t('Your Kua number')}</div><div class="s">${res ? t('Kua {k} · {tr} · {g} group', { k: res.kua, tr: `${TRIGRAM_BY_KEY[res.trigram].nature} ${TRIGRAM_BY_KEY[res.trigram].zh}`, g: t(res.group) }) : t('Your personal trigram and your good directions')}</div></span></a>
        <a class="card daily" href="#/fengshui/map"><span class="fs-icon">八</span><span><div class="t">${t('Bagua map of your home')}</div><div class="s">${t('Nine areas of life laid over your home')}</div></span></a>
        <a class="card daily" href="#/fengshui/loshu"><span class="fs-icon">洛</span><span><div class="t">${t('The Lo Shu square')}</div><div class="s">${t('The magic square, and your Lo Shu birth grid')}</div></span></a></div>
        <p class="small">${t('Lessons:')} <a href="#/lesson/loshu">${t('Lo Shu')}</a> · <a href="#/lesson/kua">${t('Kua number')}</a> · <a href="#/lesson/baguamap">${t('Bagua map')}</a> · <a href="#/lesson/plum">${t('Plum Blossom')}</a></p>
        <p class="note">${t('Feng shui is a cultural tradition. Use it to look at your home with fresh, caring eyes – it does not replace safety, health or building advice.')}</p>`;
      return;
    }
    const birthForm = (lbl) => `<div class="card"><h3 style="margin-top:0">${lbl}</h3>
      <label for="bd">${t('Date of birth')}</label><input type="date" id="bd" value="${k ? `${k.y}-${String(k.m).padStart(2, '0')}-${String(k.d).padStart(2, '0')}` : ''}" min="1900-01-01" max="2100-12-31">
      <label>${t('Sex (the classical formula uses birth sex)')}</label><div class="seg" id="sx"><button data-sx="f" class="${k?.sex === 'f' ? 'on' : ''}">${t('Female')}</button><button data-sx="m" class="${k?.sex === 'm' ? 'on' : ''}">${t('Male')}</button></div>
      <button class="btn block" id="kcalc" style="margin-top:12px">${t('Calculate')}</button><p class="help">${t('Stored only on this device.')}</p></div>`;
    const bindForm = () => {
      let sx = k?.sex || '';
      $('#sx').addEventListener('click', (e) => { const b = e.target.closest('[data-sx]'); if (!b) return; sx = b.dataset.sx; view.querySelectorAll('[data-sx]').forEach((x) => x.classList.toggle('on', x === b)); });
      $('#kcalc').addEventListener('click', () => { const [y, m, d] = ($('#bd').value || '').split('-').map(Number);
        if (!y || !sx) { alert(t('Please enter your date of birth and choose an option.')); return; }
        state.settings.kua = { y, m, d, sex: sx }; save('settings'); routes.fengshui(sub); });
    };
    if (sub === 'kua') {
      const other = res ? kuaNumber(k.y, k.m, k.d, k.sex === 'f' ? 'm' : 'f').kua : null;
      const lcTime = res ? new Date(res.liChunMs + 8 * 3600000).toISOString().slice(11, 16) : '';
      view.innerHTML = `${res ? `<div class="card kua-head"><div class="kua-n">${res.kua}</div><div>${trigramSvg(res.trigram, { w: 50 })}</div>
          <div><b>${TRIGRAM_BY_KEY[res.trigram].nature} ${TRIGRAM_BY_KEY[res.trigram].zh}</b><br><span class="small">${t('{g} group · own direction: {d}', { g: t(res.group), d: t(DIRECTION[res.trigram]) })}</span></div></div>
        <p class="small muted">${t('Solar year {y} (the year starts at Li Chun).', { y: res.year })}${res.sameDay ? ` ${t('You were born on the day of Li Chun ({time} Beijing time) – if you were born before that moment, use the previous year.', { time: lcTime })}` : ''}</p>
        <div class="card"><h3 style="margin-top:0">${t('Your directions')}</h3>${compassGrid((n) => n === 5 ? `<b class="ls-n">${res.kua}</b><span class="small">${t('Kua')}</span>` : (() => { const x = mansionAt(DIRECTION[LO_SHU_TRIGRAM[n]]); return `<span class="small">${t(DIR_SHORT[DIRECTION[LO_SHU_TRIGRAM[n]]])}</span><b class="${x.good ? 'good' : 'bad'}">${x.zh}</b><span class="small">${x.name}</span>`; })(), { cls: 'kua' })}
          ${MANSIONS.map((x) => `<div class="mansion ${x.good ? 'good' : 'bad'}"><b>${x.good ? '✓' : '✗'} ${t(mm[x.key].direction)} – ${x.zh} ${x.name}</b><span class="small">${t(x.meaning)}</span></div>`).join('')}</div>
        <p class="small muted">${t('With the other option the Kua number would be {k}.', { k: other })} <a href="#/lesson/kua">${t('How it is calculated')}</a></p>` : ''}
        ${birthForm(res ? t('Change your details') : t('Calculate your Kua number'))}`;
      bindForm(); return;
    }
    if (sub === 'map') {
      const north = !!state.settings.northUp;
      view.innerHTML = `<div class="seg" id="ori"><button data-o="s" class="${north ? '' : 'on'}">${t('South at top (traditional)')}</button><button data-o="n" class="${north ? 'on' : ''}">${t('North at top (modern maps)')}</button></div>
        ${compassGrid((n) => { const tr = LO_SHU_TRIGRAM[n], x = tr && mansionAt(DIRECTION[tr]);
          return `<b>${t(BAGUA_AREAS[n].area)}</b><span class="small">${tr ? `${TRIGRAM_BY_KEY[tr].zh} · ${t(DIR_SHORT[DIRECTION[tr]])}` : '☯'}</span>${x ? `<span class="small ${x.good ? 'good' : 'bad'}">${x.good ? '✓' : '✗'} ${x.name}</span>` : ''}`; }, { northUp: north, cls: 'map' })}
        <p class="help center">${res ? t('✓ / ✗ = your good and difficult directions (Kua {k}). Tap an area for ideas.', { k: res.kua }) : `${t('Tap an area for ideas.')} <a href="#/fengshui/kua">${t('Add your Kua number')}</a> ${t('to see your good directions on the map.')}`}</p>
        <p class="small"><a href="#/lesson/baguamap">${t('How to lay the map over your home')} ›</a></p>`;
      $('#ori').addEventListener('click', (e) => { const b = e.target.closest('[data-o]'); if (!b) return; state.settings.northUp = b.dataset.o === 'n'; save('settings'); routes.fengshui('map'); });
      view.querySelectorAll('[data-ls]').forEach((c) => c.addEventListener('click', () => { const n = Number(c.dataset.ls), A = BAGUA_AREAS[n], tr = LO_SHU_TRIGRAM[n], x = tr && mansionAt(DIRECTION[tr]);
        openSheet(`<div class="head">${tr ? trigramSvg(tr, { w: 54 }) : '<span class="big-zh">☯</span>'}<div><h2 style="margin:0">${t(A.area)}</h2><div class="muted">${tr ? `${t(DIRECTION[tr])} · ${TRIGRAM_BY_KEY[tr].nature} ${TRIGRAM_BY_KEY[tr].zh} · ` : ''}${t(A.phase)} · Lo Shu ${n}</div></div></div>
          <p><b>${t('Colours')}:</b> ${t(A.colours)}</p><p><b>${t('Ideas')}:</b> ${t(A.ideas)}</p>
          ${x ? `<p class="${x.good ? 'tip' : 'note'}">${t('For you (Kua {k}) this is {m}: {txt}', { k: res.kua, m: `${x.zh} ${x.name}`, txt: t(x.meaning) })}</p>` : ''}`); }));
      return;
    }
    // Lo Shu
    const g = k ? loShuBirthGrid(k.y, k.m, k.d) : null;
    view.innerHTML = `<div class="card"><h3 style="margin-top:0">${t('The Lo Shu square')}</h3>${compassGrid((n) => n === 5 ? `<b class="ls-n">5</b>` : `<b class="ls-n">${n}</b>${trigramSvg(LO_SHU_TRIGRAM[n], { w: 24 })}<span class="small">${t(DIR_SHORT[DIRECTION[LO_SHU_TRIGRAM[n]]])}</span>`)}
      <p class="help center">${t('Every row, column and diagonal adds up to 15. Opposite numbers add up to 10.')}</p></div>
      ${g ? `<div class="card"><h3 style="margin-top:0">${t('Your Lo Shu birth grid')}</h3><p class="small muted">${t('A modern numerology practice: the digits of your date of birth placed in the square. For reflection, not prediction.')}</p>
        ${compassGrid((n) => `<b class="ls-n ${g.counts[n] ? '' : 'missing'}">${g.counts[n] ? String(n).repeat(g.counts[n]) : '·'}</b><span class="small">${t(NUMBER_THEMES[n])}</span>`, { cls: 'birth' })}
        <p><b>${t('Strong')}:</b> ${Object.entries(g.counts).filter(([, c]) => c > 1).map(([n]) => `${n} (${t(NUMBER_THEMES[n])})`).join(', ') || '–'}</p>
        <p><b>${t('Missing')}:</b> ${g.missing.map((n) => `${n} (${t(NUMBER_THEMES[n])})`).join(', ') || '–'}</p>
        <p class="small muted">${t('Missing numbers are traditionally read as qualities to develop consciously. Life path number (digit sum of the date): {n}.', { n: g.lifePath })}</p></div>`
      : `<p class="note">${t('Enter your date of birth under “Your Kua number” to see your Lo Shu birth grid.')} <a href="#/fengshui/kua">${t('Go there')}</a></p>`}
      <p class="small"><a href="#/lesson/loshu">${t('About the Lo Shu')} ›</a></p>`;
  },

  premium() {
    setTitle(t('Premium'), true);
    const has = premium.isPremium();
    view.innerHTML = `<div class="card hero"><div class="big">✦</div><h2 style="margin:8px 0 4px">${t('I Ching Academy Premium')}</h2>
        <p>${has ? t('Premium is active. Thank you for supporting the app!') : premium.WEB ? t('Premium is available in the apps for iPhone and Android.') : t('One purchase. Everything unlocked. Yours forever.')}</p></div>
      <div class="card"><ul class="benefits">
        <li><b>${t('All {n} lessons', { n: LESSONS.length })}</b><span>${t('Building hexagrams, the King Wen sequence, Judgment and Image, line positions, coins and yarrow in depth, changing lines, hidden hexagrams, the seasons and the reading method')}</span></li>
        <li><b>${t('The full reading')}</b><span>${t('The Image, every changing line, the relating hexagram in full and the nuclear hexagram')}</span></li>
        <li><b>${t('All 64 hexagrams in full')}</b><span>${t('Image, all six line texts with their positions, and the related hexagrams')}</span></li>
        <li><b>${t('All quiz categories')}</b><span>${t('Building hexagrams, changing lines and meanings, besides trigrams and names')}</span></li>
        <li><b>${t('Feng shui & numbers')}</b><span>${t('Your Kua number with your four good and four difficult directions, the Bagua map of your home, the Lo Shu square and your Lo Shu birth grid')}</span></li>
        <li><b>${t('Plum Blossom numerology')}</b><span>${t('Cast from the moment (lunar date and hour) or from two numbers, with the classic Body and Use reading')}</span></li>
        <li><b>${t('Unlimited journal and backup')}</b><span>${t('Keep every reading and move them to a new phone (free: {n} readings)', { n: premium.FREE_READINGS })}</span></li>
        <li><b>${t('No ads, no subscription')}</b><span>${t('A one-time purchase; your data stays on your device')}</span></li></ul>
        ${has ? `<a class="btn block" href="#/learn">${t('Continue learning')}</a>` : premium.WEB ? storeButtons()
          : `<button class="btn block buy-btn">${t('Unlock for {price}', { price: premium.getPrice() })}</button>
        <button class="btn secondary block" id="restore" style="margin-top:10px">${t('Restore purchase')}</button>
        <p class="small muted" style="margin-bottom:0">${t('One-time payment through your {store} account. No subscription, nothing renews.', { store: t(premium.storeName) })}</p>`}</div>
      <p class="small muted center">${t('Free forever: lessons 1–{n}, casting with every method, the summary, Judgment and main line of every reading, and all 64 hexagrams with their Judgment.', { n: premium.FREE_LESSONS })}</p>`;
    bindPaywall();
  },

  about() {
    setTitle(t('Settings & support'), true);
    const seg = (id, attr, opts, cur) => `<div class="seg" id="${id}">${opts.map(([v, nm]) => `<button type="button" data-${attr}="${v}" class="${cur === v ? 'on' : ''}">${nm}</button>`).join('')}</div>`;
    view.innerHTML = `<div class="card"><h2 style="margin-top:0">${t('Settings')}</h2>
      <h3>${t('Appearance')}</h3>${seg('th-sel', 'theme', [['auto', t('Automatic')], ['light', t('Light')], ['dark', t('Dark')]], state.settings.theme || 'auto')}
      <h3>${t('Text size')}</h3>${seg('ts-sel', 'ts', [['1', t('Normal')], ['1.15', t('Large')], ['1.3', t('Extra large')]], String(state.settings.textSize || 1))}</div>
      ${premium.WEB ? '' : `<div class="card"><h2 style="margin-top:0">✦ ${t('Premium')}</h2>
        ${premium.isTestBuild ? `<p class="tip">${t('Test build {b}: Premium is unlocked for testing. Store versions use the real purchase.', { b: BUILD })}</p>` : ''}
        <p class="small">${premium.isPremium() ? t('Premium is active – thank you for supporting the app!') : `${t('Not purchased.')} <a href="#/premium">${t('See what’s included')}</a>`}</p>
        <button class="btn secondary block" id="restore">${t('Restore purchase')}</button></div>`}
      <div class="card"><h2 style="margin-top:0">${t('Backup & new phone')}</h2><p class="small">${t('Save your readings, notes and progress as a file, and import it on another device.')}</p>
      <div class="row"><button class="btn secondary" id="bk-export">${t('Export backup')}</button><button class="btn secondary" id="bk-import">${t('Import backup')}</button></div><input type="file" id="bk-file" accept="application/json,.json" hidden></div>
      <div class="card"><h2 style="margin-top:0">${t('Support')}</h2><p class="small">${t('Questions, ideas or a mistake in the texts? Write to us.')}</p>
      <a class="btn secondary block" href="${supportMailto()}">${t('Email support')}</a></div>
      <div class="card"><h2 style="margin-top:0">I Ching Academy</h2>
      <p>${t('An introduction to the I Ching (易經), the Book of Changes: yin and yang, the eight trigrams, the 64 hexagrams, casting with coins and yarrow stalks, and how to read the answer.')}</p>
      <h3>${t('About the texts')}</h3><p class="small">${t('The hexagram texts in this app are plain-language renderings written for the app, based on the traditional meanings of the Zhou Yi and its commentaries. They are not a translation of any particular modern edition.')}</p>
      <h3>${t('Privacy')}</h3><p class="small">${t('The app works offline. Your questions, readings, notes and progress are stored only on your device. Nothing is sent to a server – the app only checks with your app store whether Premium has been bought – and there is no tracking or advertising.')}</p>
      <h3>${t('Disclaimer')}</h3><p class="small">${t('The I Ching is a classic of Chinese philosophy and culture. The content is for education, reflection and entertainment and is no substitute for professional medical, legal, financial or psychological advice.')}</p>
      ${WEB_BUILD ? `<h3>${t('Get the app')}</h3>${storeButtons()}` : ''}
      <h3>${t('Progress')}</h3><button class="btn secondary block" id="reset">${t('Reset learning progress')}</button>
      <h3>${t('Legal notice (Impressum)')}</h3>
      <p class="small">${[PUBLISHER.company, PUBLISHER.street, PUBLISHER.city, PUBLISHER.country].map(esc).join('<br>')}</p>
      <p class="small">${t('Represented by the managing director: {name}', { name: esc(PUBLISHER.director) })}<br>${PUBLISHER.seat ? `${t('Registered seat: {seat}', { seat: esc(PUBLISHER.seat) })}<br>` : ''}${t('Register: {reg}', { reg: esc(PUBLISHER.register) })}${PUBLISHER.vatId ? `<br>${t('VAT ID: {id}', { id: esc(PUBLISHER.vatId) })}` : ''}</p>
      ${PUBLISHER.email ? `<p class="small">${t('Email:')} <a href="mailto:${esc(PUBLISHER.email)}">${esc(PUBLISHER.email)}</a></p>` : ''}
      <p class="small muted center">${t('Version {v} · build {b}', { v: '1.0.0', b: BUILD })}</p></div>`;
    $('#th-sel').onclick = (e) => { const b = e.target.closest('[data-theme]'); if (!b) return; state.settings.theme = b.dataset.theme; save('settings'); applyTheme(); routes.about(); };
    $('#ts-sel').onclick = (e) => { const b = e.target.closest('[data-ts]'); if (!b) return; state.settings.textSize = Number(b.dataset.ts); save('settings'); applyTextSize(); routes.about(); };
    bindPaywall();
    $('#bk-export').onclick = async () => {
      if (!premium.isPremium()) { go('#/premium'); return; }
      try { await shareTextFile(`iching-academy-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(makeBackup(state), null, 1)); } catch { alert(t('The backup could not be saved on this device.')); }
    };
    $('#bk-import').onclick = () => { if (!premium.isPremium()) { go('#/premium'); return; } $('#bk-file').click(); };
    $('#bk-file').onchange = async (e) => {
      const file = e.target.files?.[0]; if (!file) return;
      try {
        const backup = validateBackup(JSON.parse(await file.text()));
        if (!confirm(t('Import {n} reading(s) and learning progress from {date}? Existing readings are kept.', { n: backup.readings.length, date: backup.exported?.slice(0, 10) || t('the backup') }))) return;
        const { state: merged, added } = mergeBackup(state, backup);
        Object.assign(state, { readings: merged.readings, best: merged.best, done: merged.done });
        save('readings'); save('best'); save('done');
        alert(t('Imported {n} new reading(s).', { n: added })); go('#/journal');
      } catch (err) { alert(err instanceof SyntaxError ? t('This file is not an I Ching Academy backup.') : t(err.message)); }
      e.target.value = '';
    };
    $('#reset').onclick = () => { if (confirm(t('Reset lesson progress and quiz scores? Your readings are kept.'))) { state.done = {}; state.best = {}; save('done'); save('best'); go('#/learn'); } };
  },
};

// ---------- paywall ----------
function paywallCard(title, text) {
  return `<div class="card paywall"><div class="pw-icon">✦</div><h3>${title}</h3>
    <p class="small">${text || t('Unlock all lessons, the full readings and all 64 hexagram texts with a one-time purchase.')}</p>
    ${premium.WEB ? `<a class="btn block" href="#/premium">${t('Available in the app')}</a>` : `<button class="btn block buy-btn">${t('Unlock Premium – {price}', { price: premium.getPrice() })}</button>`}
    <a class="small" href="#/premium" style="display:block;text-align:center;margin-top:10px">${t('What’s included?')}</a></div>`;
}
function bindPaywall() {
  view.querySelectorAll('.buy-btn').forEach((b) => { if (b.dataset.bound) return; b.dataset.bound = '1'; b.addEventListener('click', async () => {
    b.disabled = true;
    const r = await premium.buy();
    b.disabled = false;
    if (r === 'purchased') { alert(t('Thank you! Premium is now unlocked.')); router(); }
    else if (r === 'pending') alert(t('Your purchase is pending. Premium unlocks as soon as the payment is confirmed.'));
    else if (r.startsWith('error:')) alert(t('The purchase could not be completed. Please try again later.'));
  }); });
  const rs = $('#restore', view);
  if (rs && !rs.onclick) rs.onclick = async () => { const ok = await premium.restore(); alert(ok ? t('Premium restored.') : t('No previous purchase found for this store account.')); router(); };
}

function readingRow(r) {
  const p = primaryOf(r.values), rel = relatingOf(r.values), ch = changingLines(r.values);
  return `<a class="card reading-row" href="#/reading/${r.id}">${hexSvg(p, { w: 40, values: r.values })}<span><span class="t">${esc(r.question) || `<span class="muted">${t('No question')}</span>`}</span>
    <span class="s">${hexTitle(p)}${ch.length ? ` → ${hexTitle(rel)}` : ''}</span><span class="s">${fmtDate(r.created)}${r.notes ? ' · ✎' : ''}</span></span></a>`;
}
function storeButtons() {
  const b = [STORE_LINKS.ios && `<a class="btn" href="${STORE_LINKS.ios}">App Store</a>`, STORE_LINKS.android && `<a class="btn" href="${STORE_LINKS.android}">Google Play</a>`].filter(Boolean);
  return b.length ? `<div class="row">${b.join('')}</div>` : `<p class="small muted">${t('The apps for iPhone and Android are coming soon.')}</p>`;
}

// ---------- quiz runner (lessons and quiz tab) ----------
function runQuiz(host, questions, onDone, { lesson = false } = {}) {
  let i = 0, score = 0;
  const show = () => {
    if (i >= questions.length) {
      onDone(score);
      host.innerHTML = `<div class="score-big">${score}/${questions.length}</div><p class="center">${score === questions.length ? t('Perfect!') : score >= questions.length * 0.7 ? t('Well done!') : t('Keep practising – you’ll get there.')}</p>
        ${lesson ? (score >= questions.length - 1 ? `<p class="center small">✓ ${t('Lesson completed')}</p>` : `<p class="center small muted">${t('Get at least {n} right to complete the lesson.', { n: questions.length - 1 })}</p>`) : ''}
        <button class="btn block" id="q-again">${t('Try again')}</button>`;
      host.querySelector('#q-again').onclick = () => { if (lesson) { i = 0; score = 0; show(); } else routes.quiz(location.hash.split('/')[2]); };
      return;
    }
    const q = questions[i];
    const figOpts = q.opts.some((o) => typeof o !== 'string');
    host.innerHTML = `<div class="q-head"><span>${t('Question {i} of {n}', { i: i + 1, n: questions.length })}</span><span>${t('Score: {s}', { s: score })}</span></div>
      <h3 class="q">${esc(q.q)}</h3>${q.fig ? `<div class="q-fig">${figHtml(q.fig, q.fig.type === 'trigram' ? 70 : 90)}</div>` : ''}
      <div class="q-opts ${figOpts ? 'fig-opts' : ''}">${q.opts.map((o, k) => `<button class="q-opt" data-k="${k}">${typeof o === 'string' ? esc(o) : figHtml(o)}</button>`).join('')}</div><div class="q-explain" hidden></div>`;
    host.querySelectorAll('.q-opt').forEach((b) => b.addEventListener('click', () => {
      const k = Number(b.dataset.k); const ok = k === q.a; if (ok) score++;
      host.querySelectorAll('.q-opt').forEach((x, j) => { x.disabled = true; if (j === q.a) x.classList.add('right'); else if (j === k) x.classList.add('wrong'); });
      const ex = host.querySelector('.q-explain'); ex.hidden = false;
      ex.innerHTML = `<p><b>${ok ? t('Right!') : t('Not quite.')}</b> ${esc(q.ex)}</p><button class="btn block" id="q-next">${i + 1 < questions.length ? t('Next') : t('Finish')}</button>`;
      host.querySelector('#q-next').onclick = () => { i++; show(); };
      host.querySelector('#q-next').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }));
  };
  show();
}

// ---------- router ----------
function setTitle(title, back = false) { $('#title').textContent = title; $('#back').hidden = !back; }
function go(hash, replace = false) { if (replace) location.replace(hash); else location.hash = hash; }
$('#back').addEventListener('click', () => { if (history.length > 1) history.back(); else go('#/learn'); });
function supportMailto() {
  const subject = `I Ching Academy – ${t('Support')}`;
  const body = `\n\n\n---\n${t('App version')}: ${BUILD}${WEB_BUILD ? ' (web)' : ''} · ${lang.toUpperCase()}`;
  return `mailto:${PUBLISHER.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
$('#info-btn').addEventListener('click', () => go('#/about'));

function router() {
  closeSheet();
  const [, name = 'learn', arg] = (location.hash || '#/learn').split('/');
  const tab = { lesson: 'learn', about: 'learn', premium: 'learn', fengshui: 'learn', reading: 'journal', hex: 'hexagrams' }[name] ?? name;
  document.querySelectorAll('.tabs a').forEach((a) => a.classList.toggle('active', a.dataset.tab === tab));
  (routes[name] || routes.learn)(arg ? decodeURIComponent(arg) : undefined);
  if (WEB_BUILD) view.insertAdjacentHTML('beforeend', `<p class="web-foot small muted"><a href="../impressum.html">${t('Legal notice (Impressum)')}</a> · <a href="../privacy.html">${t('Privacy')}</a></p>`);
  view.scrollTop = 0;
}
window.addEventListener('hashchange', router);
if (WEB_BUILD && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
function applyTextSize() { document.documentElement.style.setProperty('--text-zoom', String(state.settings.textSize || 1)); }
function applyTheme() {
  const th = state.settings.theme || 'auto';
  if (th === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = th;
  const dark = th === 'dark' || (th === 'auto' && globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#13211f' : '#1f4f4a');
}
applyTextSize(); applyTheme();
globalThis.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
document.documentElement.lang = lang;
document.querySelectorAll('.tabs a span:last-child').forEach((s) => { s.textContent = t(s.textContent); });
router();
window.__ichingStarted = true;
premium.onChange(() => router());
premium.init();

// ---------- Android hardware back button (Capacitor) ----------
const CapApp = plugin('App');
if (CapApp) {
  Promise.resolve().then(() => CapApp.addListener('backButton', ({ canGoBack }) => {
    if (!sheet.hidden) closeSheet();
    else if (canGoBack && !['', '#', '#/', '#/learn'].includes(location.hash)) history.back();
    else CapApp.exitApp();
  })).catch(() => {});
}
