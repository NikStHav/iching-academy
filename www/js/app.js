import { TRIGRAM_BY_KEY, HEXAGRAMS, POSITIONS, hexSymbol } from './data.js';
import { LINE_VALUES, primaryOf, relatingOf, changingLines, nuclearOf, inverseOf, oppositeOf, partnerOf, lineInfo,
  tossCoins, yarrowLine, randomSource, readingFocus, RULE_TEXT, hexagramOfDay } from './iching.js';
import { TEXTS, lineText } from './texts.js';
import { LESSONS, LEVELS } from './lessons.js';
import { CATEGORIES, makeRound } from './quiz.js';
import { linesSvg, trigramSvg, hexSvg, figHtml } from './figures.js';
import { renderDiagrams } from './diagrams.js';
import { t, lang, LOCALE } from './i18n.js';
import { plugin } from './cap.js';
import { BUILD, WEB_BUILD } from './build-flags.js';
import { PUBLISHER } from './publisher.js';
import { STORE_LINKS } from './store-links.js';
import { makeBackup, validateBackup, mergeBackup } from './backup.js';
import { shareText, shareTextFile } from './share.js';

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
  state.readings.unshift(r); save('readings');
  return r.id;
}

function castView() {
  const c = castState;
  const n = c.values.length;
  const prog = `<div class="cast-build">${c.values.length ? linesSvg(c.values, { w: 150 }) : ''}${Array.from({ length: 6 - n }).map(() => '<div class="ghost-line"></div>').join('')}</div>`;
  const stepTxt = n < 6 ? t('Line {n} of 6 – built from the bottom up', { n: n + 1 }) : '';
  let controls = '';
  if (c.method === 'coins') controls = `<div class="coins big" id="coins">${(c.lastCoins || [0, 0, 0]).map((x) => `<span class="coin ${x === 3 ? 'heads' : x === 2 ? 'tails' : ''}">${x === 3 ? t('heads') : x === 2 ? t('tails') : '?'}</span>`).join('')}</div>
      ${c.lastValue ? `<p class="small center">${c.lastCoins.join(' + ')} = <b>${c.lastValue}</b> · ${t(LINE_VALUES[c.lastValue].name)}</p>` : `<p class="small center muted">${t('Heads = 3, tails = 2. Focus on your question and toss.')}</p>`}
      <button class="btn block" id="toss">${t('Toss the coins')}</button>`;
  else if (c.method === 'yarrow') controls = `${c.lastSteps ? `<div class="yarrow-steps small">${c.lastSteps.map((s, i) => `<div>${t('Round {i}', { i: i + 1 })}: ${t('{l} left · {r} right → set aside {x}, {rem} remain', { l: s.left, r: s.right, x: s.removed, rem: s.remaining })}</div>`).join('')}
      <div>${t('{rem} ÷ 4 = {v}', { rem: c.lastSteps[2].remaining, v: c.lastValue })} · <b>${t(LINE_VALUES[c.lastValue].name)}</b></div></div>` : `<p class="small center muted">${t('49 stalks are divided at random three times for each line.')}</p>`}
      <button class="btn block" id="divide">${t('Divide the stalks')}</button>`;
  else controls = `<p class="small center muted">${t('Enter the line you cast yourself (coins or stalks):')}</p><div class="manual">${[6, 7, 8, 9].map((v) => `<button class="btn secondary" data-v="${v}">${linesSvg([v], { w: 60, cls: 'inline' })}<span><b>${v}</b> ${t(LINE_VALUES[v].name)}</span></button>`).join('')}</div>`;
  view.innerHTML = `${c.question ? `<p class="question">“${esc(c.question)}”</p>` : ''}<div class="card cast-card">${prog}<p class="center small">${stepTxt}</p>${controls}
    ${n ? `<button class="btn secondary block" id="undo" style="margin-top:10px">${t('Undo last line')}</button>` : ''}</div>`;
  const add = (v) => { c.values.push(v); if (c.values.length === 6) { const id = saveReading(c); castState = null; go(`#/reading/${id}`, true); } else castView(); };
  $('#toss')?.addEventListener('click', () => {
    const r = tossCoins(rand); c.lastCoins = r.coins; c.lastValue = r.value;
    $('#coins').querySelectorAll('.coin').forEach((el) => el.classList.add('spin'));
    $('#toss').disabled = true;
    setTimeout(() => add(r.value), 550);
  });
  $('#divide')?.addEventListener('click', () => { const r = yarrowLine(rand); c.lastSteps = r.steps; c.lastValue = r.value; add(r.value); });
  view.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => add(Number(b.dataset.v))));
  $('#undo')?.addEventListener('click', () => { c.values.pop(); c.lastCoins = c.lastValue = c.lastSteps = undefined; castView(); });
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
      <a class="card daily" href="#/hex/${d}">${hexSvg(d, { w: 54 })}<span><span class="lvl">${t('Hexagram of the day')}</span><div class="t"><b>${d}</b> ${HEXAGRAMS[d].name} <span class="zh">${HEXAGRAMS[d].zh}</span></div><div class="s">${TEXTS[d].brief}</div></span></a>
      ${LEVELS.map((lvl) => { const group = LESSONS.filter((l) => l.level === lvl); const gd = group.filter((l) => state.done[l.id]).length;
        return `<div class="lvl-head"><h3>${t(lvl)}</h3><span class="small muted">${t('{done} of {n}', { done: gd, n: group.length })}</span></div>
        <div class="list">${group.map((l) => { const i = LESSONS.indexOf(l);
          return `<a class="card lesson-item ${state.done[l.id] ? 'done' : ''} ${next && l.id === next.id ? 'here' : ''}" href="#/lesson/${l.id}"><span class="badge">${state.done[l.id] ? '✓' : l.zh.slice(0, 2)}</span>
          <span><span class="lvl">${t('Lesson {n}', { n: i + 1 })}</span><div class="t">${l.title}</div><div class="s">${l.summary}</div></span></a>`; }).join('')}</div>`; }).join('')}
      <a class="card about-link" href="#/about"><span>⚙︎</span><span><b>${t('Settings, support & backup')}</b><br><span class="small muted">${t('Appearance, text size, backup and legal notice')}</span></span><span class="go">›</span></a>`;
  },

  lesson(id) {
    const idx = LESSONS.findIndex((l) => l.id === id);
    const l = LESSONS[idx];
    if (!l) return go('#/learn', true);
    setTitle(l.title, true);
    const next = LESSONS[idx + 1];
    view.innerHTML = `<article class="lesson-body"><div class="lvl small">${t('LESSON {n}', { n: idx + 1 })} · ${t(l.level).toUpperCase()}</div>
      <h2>${l.title} <span class="zh accent">${l.zh}</span></h2>${l.body}</article>
      <div class="card"><h3 style="margin-top:0">${t('Check yourself')}</h3><div id="lq"></div></div>
      <div class="row">${next ? `<a class="btn secondary" href="#/lesson/${next.id}">${t('Next lesson')} ›</a>` : `<a class="btn secondary" href="#/cast">${t('Cast a hexagram')} ›</a>`}</div>`;
    renderDiagrams(view, { onTrigram: trigramSheet });
    runQuiz($('#lq'), l.quiz, (score) => { if (score === l.quiz.length || score >= l.quiz.length - 1) { state.done[l.id] = true; save('done'); } }, { lesson: true });
  },

  cast(arg) {
    setTitle(t('Cast a hexagram'), !!castState);
    if (castState && arg === 'go') return castView();
    castState = null;
    const m = state.settings.method || 'coins';
    view.innerHTML = `<div class="card"><h2 style="margin-top:0">${t('Ask the I Ching')}</h2>
      <label for="q">${t('Your question (optional)')}</label><textarea id="q" rows="3" maxlength="300" placeholder="${t('e.g. What should I keep in mind about …?')}"></textarea>
      <p class="help">${t('Open questions work best. Take a moment to settle your mind before you start.')}</p>
      <label>${t('Method')}</label><div class="seg" id="method">${[['coins', t('Three coins')], ['yarrow', t('Yarrow stalks')], ['manual', t('Enter my own')]].map(([k, n]) => `<button type="button" data-m="${k}" class="${k === m ? 'on' : ''}">${n}</button>`).join('')}</div>
      <p class="help" id="m-help"></p>
      <button class="btn block" id="start" style="margin-top:14px">${t('Begin')}</button></div>
      ${state.readings.length ? `<h3>${t('Recent readings')}</h3><div class="list">${state.readings.slice(0, 3).map(readingRow).join('')}</div><p><a href="#/journal">${t('All readings')} ›</a></p>`
        : `<p class="note">${t('New to this? Lessons 10–12 explain casting and how to read the result.')} <a href="#/lesson/coins">${t('Start here')}</a></p>`}`;
    const HELP = { coins: t('Six tosses of three coins. Quick and the most common method today.'),
      yarrow: t('The classic method, simulated round by round. Old yang changes more often than old yin.'),
      manual: t('You cast with your own coins or stalks; the app records the lines and gives the reading.') };
    const setM = (k) => { state.settings.method = k; save('settings'); view.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('on', b.dataset.m === k)); $('#m-help').textContent = HELP[k]; };
    setM(m);
    $('#method').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (b) setM(b.dataset.m); });
    $('#start').addEventListener('click', () => { castState = { method: state.settings.method || 'coins', question: $('#q').value, values: [] }; go('#/cast/go'); });
  },

  reading(id) {
    const r = state.readings.find((x) => x.id === id);
    if (!r) return go('#/journal', true);
    setTitle(t('Reading'), true);
    const p = primaryOf(r.values), rel = relatingOf(r.values), ch = changingLines(r.values);
    const f = readingFocus(r.values);
    const up = TRIGRAM_BY_KEY[HEXAGRAMS[p].upper], lo = TRIGRAM_BY_KEY[HEXAGRAMS[p].lower];
    view.innerHTML = `${r.question ? `<p class="question">“${esc(r.question)}”</p>` : ''}<p class="small muted center">${fmtDate(r.created)} · ${t({ coins: 'Three coins', yarrow: 'Yarrow stalks', manual: 'Own cast' }[r.method] || 'Three coins')}</p>
      <div class="card reading-head"><div class="dg-row dg-center">
        <a class="dg-cap" href="#/hex/${p}">${hexSvg(p, { w: 100, values: r.values })}<b>${hexTitle(p)}</b><span class="zh">${HEXAGRAMS[p].zh} ${HEXAGRAMS[p].py}</span></a>
        ${ch.length ? `<span class="arrow">→</span><a class="dg-cap" href="#/hex/${rel}">${hexSvg(rel, { w: 100 })}<b>${hexTitle(rel)}</b><span class="zh">${HEXAGRAMS[rel].zh} ${HEXAGRAMS[rel].py}</span></a>` : ''}</div>
        <p class="small center muted">${up.nature} ${t('over')} ${lo.nature}${ch.length ? ` · ${t('changing lines')}: ${ch.join(', ')}` : ` · ${t('no changing lines')}`}</p></div>
      <div class="card"><h3 style="margin-top:0">${t('In brief')}</h3><p><b>${HEXAGRAMS[p].name}:</b> ${TEXTS[p].brief}</p>${ch.length ? `<p><b>→ ${HEXAGRAMS[rel].name}:</b> ${TEXTS[rel].brief}</p>` : ''}
        <p class="small muted">${t(RULE_TEXT[f.rule])}</p>${f.focus.map((x) => textBlock(x.hex, x.line, x.main)).join('')}</div>
      <div class="card"><h3 style="margin-top:0">${hexTitle(p)} <span class="zh">${HEXAGRAMS[p].zh}</span></h3>
        <h4>${t('Judgment')}</h4><p>${TEXTS[p].judgment}</p><h4>${t('Image')}</h4><p>${TEXTS[p].image}</p>
        ${ch.length ? `<h4>${t('Changing lines')}</h4>${ch.map((pos) => `<div class="line-item"><b>${lineLabel(p, pos)}</b><p>${lineText(p, pos)}</p></div>`).join('')}${ch.length === 6 && TEXTS[p].use ? `<div class="line-item"><b>${lineLabel(p, 7)}</b><p>${TEXTS[p].use}</p></div>` : ''}` : ''}</div>
      ${ch.length ? `<div class="card"><h3 style="margin-top:0">→ ${hexTitle(rel)} <span class="zh">${HEXAGRAMS[rel].zh}</span></h3><p class="small muted">${t('Where things are heading.')}</p>
        <h4>${t('Judgment')}</h4><p>${TEXTS[rel].judgment}</p><h4>${t('Image')}</h4><p>${TEXTS[rel].image}</p></div>` : ''}
      <div class="card"><h3 style="margin-top:0">${t('Going deeper')}</h3>${hexRow(nuclearOf(p), t('Nuclear hexagram – what works beneath the surface'))}</div>
      <div class="card"><h3 style="margin-top:0">${t('Your notes')}</h3><textarea id="notes" rows="5" maxlength="5000" placeholder="${t('First thoughts, what happened later …')}">${esc(r.notes)}</textarea><p class="help" id="saved-hint">${t('Saved automatically on this device.')}</p></div>
      <div class="row"><button class="btn secondary" id="share">${t('Share')}</button><button class="btn secondary" id="del">${t('Delete')}</button></div>
      <p><a class="btn block" href="#/cast" style="margin-top:12px">${t('New reading')}</a></p>`;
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
    setTitle(hexTitle(n), true);
    const rel = [[t('Pair partner'), partnerOf(n), t('the other half of its King Wen pair')], [t('Inverse'), inverseOf(n), t('upside down – the other side’s view')],
      [t('Opposite'), oppositeOf(n), t('every line changed – the shadow side')], [t('Nuclear'), nuclearOf(n), t('lines 2–5 – the inner core')]];
    view.innerHTML = `<div class="card hex-head"><div class="hh-fig" id="hfig">${hexSvg(n, { w: 120, num: true })}</div>
      <div><div class="lvl">${t('Hexagram {n}', { n })}</div><h2 style="margin:2px 0"><span class="zh">${h.zh}</span> ${h.py}</h2><div class="hh-name">${h.name}</div>
      <div class="chips">${x.kw.map((k) => `<span class="chip">${k}</span>`).join('')}</div></div></div>
      <div class="tri-pair"><button class="tri-card" data-tri="${h.upper}">${trigramSvg(h.upper, { w: 38 })}<span><span class="small muted">${t('Upper')}</span><br><b>${triName(h.upper)}</b></span></button>
        <button class="tri-card" data-tri="${h.lower}">${trigramSvg(h.lower, { w: 38 })}<span><span class="small muted">${t('Lower')}</span><br><b>${triName(h.lower)}</b></span></button></div>
      <div class="card"><p class="brief">${x.brief}</p><h4>${t('Judgment')}</h4><p>${x.judgment}</p><h4>${t('Image')}</h4><p>${x.image}</p></div>
      <div class="card"><h3 style="margin-top:0">${t('The lines')}</h3><p class="help">${t('From the top line down. Tap a line for its position.')}</p>
        ${[6, 5, 4, 3, 2, 1].map((pos) => `<button class="line-item btnlike" data-pos="${pos}">${linesSvg([h.lines[pos - 1]], { w: 44, cls: 'inline' })}<span><b>${lineLabel(n, pos)}</b><br>${x.lines[pos - 1]}</span></button>`).join('')}
        ${x.use ? `<div class="line-item"><span><b>${lineLabel(n, 7)}</b><br>${x.use}</span></div>` : ''}</div>
      <div class="card"><h3 style="margin-top:0">${t('Related hexagrams')}</h3>${rel.map(([lbl, m, sub]) => hexRow(m, `<b>${lbl}</b> – ${sub}`, 40)).join('')}</div>
      <div class="row"><a class="btn secondary" href="#/hex/${n === 1 ? 64 : n - 1}">‹ ${n === 1 ? 64 : n - 1}</a><a class="btn secondary" href="#/hex/${n === 64 ? 1 : n + 1}">${n === 64 ? 1 : n + 1} ›</a></div>`;
    view.querySelectorAll('[data-tri]').forEach((b) => b.addEventListener('click', () => trigramSheet(b.dataset.tri)));
    view.querySelectorAll('[data-pos]').forEach((b) => b.addEventListener('click', () => lineSheet(n, Number(b.dataset.pos))));
    $('#hfig').addEventListener('click', (e) => { const g = e.target.closest('[data-line]'); if (g) lineSheet(n, Number(g.dataset.line)); });
  },

  quiz(cat) {
    if (cat && CATEGORIES.some((c) => c.id === cat)) {
      const c = CATEGORIES.find((x) => x.id === cat);
      setTitle(c.name, true);
      view.innerHTML = '<div class="card" id="qz"></div>';
      runQuiz($('#qz'), makeRound(cat, 10), (score) => { if (score > (state.best[cat] || 0)) { state.best[cat] = score; save('best'); } });
      return;
    }
    setTitle(t('Quiz'));
    view.innerHTML = `<p class="muted">${t('Ten questions per round, new ones every time.')}</p><div class="cat-grid">${CATEGORIES.map((c) => `<button class="cat" data-cat="${c.id}"><div class="zh accent">${c.zh}</div><b>${c.name}</b><div class="small muted">${c.desc}</div><div class="best">${state.best[c.id] ? t('Best: {s}/10', { s: state.best[c.id] }) : ''}</div></button>`).join('')}</div>`;
    view.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => go(`#/quiz/${b.dataset.cat}`)));
  },

  journal() {
    setTitle(t('Journal'));
    view.innerHTML = state.readings.length ? `<p class="muted small">${t('{n} reading(s), stored only on this device.', { n: state.readings.length })}</p><div class="list">${state.readings.map(readingRow).join('')}</div>`
      : `<div class="card center"><div class="big-zh">記</div><h2>${t('No readings yet')}</h2><p class="muted">${t('Every hexagram you cast is saved here with your question, so you can add notes and look back later.')}</p><a class="btn" href="#/cast">${t('Cast your first hexagram')}</a></div>`;
  },

  about() {
    setTitle(t('Settings & support'), true);
    const seg = (id, attr, opts, cur) => `<div class="seg" id="${id}">${opts.map(([v, nm]) => `<button type="button" data-${attr}="${v}" class="${cur === v ? 'on' : ''}">${nm}</button>`).join('')}</div>`;
    view.innerHTML = `<div class="card"><h2 style="margin-top:0">${t('Settings')}</h2>
      <h3>${t('Appearance')}</h3>${seg('th-sel', 'theme', [['auto', t('Automatic')], ['light', t('Light')], ['dark', t('Dark')]], state.settings.theme || 'auto')}
      <h3>${t('Text size')}</h3>${seg('ts-sel', 'ts', [['1', t('Normal')], ['1.15', t('Large')], ['1.3', t('Extra large')]], String(state.settings.textSize || 1))}</div>
      <div class="card"><h2 style="margin-top:0">${t('Backup & new phone')}</h2><p class="small">${t('Save your readings, notes and progress as a file, and import it on another device.')}</p>
      <div class="row"><button class="btn secondary" id="bk-export">${t('Export backup')}</button><button class="btn secondary" id="bk-import">${t('Import backup')}</button></div><input type="file" id="bk-file" accept="application/json,.json" hidden></div>
      <div class="card"><h2 style="margin-top:0">${t('Support')}</h2><p class="small">${t('Questions, ideas or a mistake in the texts? Write to us.')}</p>
      <a class="btn secondary block" href="${supportMailto()}">${t('Email support')}</a></div>
      <div class="card"><h2 style="margin-top:0">I Ching Academy</h2>
      <p>${t('An introduction to the I Ching (易經), the Book of Changes: yin and yang, the eight trigrams, the 64 hexagrams, casting with coins and yarrow stalks, and how to read the answer.')}</p>
      <h3>${t('About the texts')}</h3><p class="small">${t('The hexagram texts in this app are plain-language renderings written for the app, based on the traditional meanings of the Zhou Yi and its commentaries. They are not a translation of any particular modern edition.')}</p>
      <h3>${t('Privacy')}</h3><p class="small">${t('The app works offline. Your questions, readings, notes and progress are stored only on your device. Nothing is sent to a server, and there is no tracking or advertising.')}</p>
      <h3>${t('Disclaimer')}</h3><p class="small">${t('The I Ching is a classic of Chinese philosophy and culture. The content is for education, reflection and entertainment and is no substitute for professional medical, legal, financial or psychological advice.')}</p>
      ${WEB_BUILD ? `<h3>${t('Get the app')}</h3>${storeButtons()}` : ''}
      <h3>${t('Progress')}</h3><button class="btn secondary block" id="reset">${t('Reset learning progress')}</button>
      <h3>${t('Legal notice (Impressum)')}</h3>
      <p class="small">${[PUBLISHER.company, PUBLISHER.street, PUBLISHER.city, PUBLISHER.country].map(esc).join('<br>')}</p>
      <p class="small">${t('Represented by the managing director: {name}', { name: esc(PUBLISHER.director) })}<br>${t('Register: {reg}', { reg: esc(PUBLISHER.register) })}${PUBLISHER.vatId ? `<br>${t('VAT ID: {id}', { id: esc(PUBLISHER.vatId) })}` : ''}</p>
      ${PUBLISHER.email ? `<p class="small">${t('Email:')} <a href="mailto:${esc(PUBLISHER.email)}">${esc(PUBLISHER.email)}</a></p>` : ''}
      <p class="small muted center">${t('Version {v} · build {b}', { v: '1.0.0', b: BUILD })}</p></div>`;
    $('#th-sel').onclick = (e) => { const b = e.target.closest('[data-theme]'); if (!b) return; state.settings.theme = b.dataset.theme; save('settings'); applyTheme(); routes.about(); };
    $('#ts-sel').onclick = (e) => { const b = e.target.closest('[data-ts]'); if (!b) return; state.settings.textSize = Number(b.dataset.ts); save('settings'); applyTextSize(); routes.about(); };
    $('#bk-export').onclick = async () => {
      try { await shareTextFile(`iching-academy-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(makeBackup(state), null, 1)); } catch { alert(t('The backup could not be saved on this device.')); }
    };
    $('#bk-import').onclick = () => $('#bk-file').click();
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
  const tab = { lesson: 'learn', about: 'learn', reading: 'journal', hex: 'hexagrams' }[name] ?? name;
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

// ---------- Android hardware back button (Capacitor) ----------
const CapApp = plugin('App');
if (CapApp) {
  Promise.resolve().then(() => CapApp.addListener('backButton', ({ canGoBack }) => {
    if (!sheet.hidden) closeSheet();
    else if (canGoBack && !['', '#', '#/', '#/learn'].includes(location.hash)) history.back();
    else CapApp.exitApp();
  })).catch(() => {});
}
