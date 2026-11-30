import test from 'node:test';
import assert from 'node:assert/strict';
import { HEXAGRAMS, TRIGRAMS, hexNumber } from '../www/js/data.js';
import { primaryOf, relatingOf, changingLines, nuclearOf, inverseOf, oppositeOf, partnerOf, lineInfo, rng, tossCoins, yarrowLine,
  cast, readingFocus, PROBABILITIES, hexagramOfDay, trigramAt } from '../www/js/iching.js';

test('64 distinct hexagrams covering every line pattern', () => {
  assert.equal(HEXAGRAMS.length, 65);
  const seen = new Set(HEXAGRAMS.slice(1).map((h) => h.lines.join('')));
  assert.equal(seen.size, 64);
  for (let n = 1; n <= 64; n++) assert.equal(hexNumber(HEXAGRAMS[n].lines), n);
});

test('trigram codes are unique and trigrams match their hexagrams', () => {
  assert.equal(new Set(TRIGRAMS.map((t) => t.code)).size, 8);
  for (let n = 1; n <= 64; n++) {
    const h = HEXAGRAMS[n];
    assert.equal(trigramAt(h.lines, 1).key, h.lower);
    assert.equal(trigramAt(h.lines, 4).key, h.upper);
  }
});

test('known hexagrams', () => {
  const k = (n) => `${HEXAGRAMS[n].upper}/${HEXAGRAMS[n].lower}`;
  assert.equal(k(1), 'qian/qian'); assert.equal(k(2), 'kun/kun');
  assert.equal(k(11), 'kun/qian'); assert.equal(k(12), 'qian/kun');
  assert.equal(k(3), 'kan/zhen'); assert.equal(k(4), 'gen/kan');
  assert.equal(k(29), 'kan/kan'); assert.equal(k(30), 'li/li');
  assert.equal(k(63), 'kan/li'); assert.equal(k(64), 'li/kan');
  assert.equal(k(61), 'xun/dui'); assert.equal(k(62), 'zhen/gen');
});

test('King Wen pairs: each pair is either inverted or, if symmetric, opposite', () => {
  for (let n = 1; n <= 64; n += 2) {
    const inv = inverseOf(n);
    if (inv === n) assert.equal(oppositeOf(n), n + 1, `pair ${n}`);
    else assert.equal(inv, n + 1, `pair ${n}`);
    assert.equal(partnerOf(n), n + 1); assert.equal(partnerOf(n + 1), n);
  }
});

test('nuclear hexagrams', () => {
  assert.equal(nuclearOf(1), 1); assert.equal(nuclearOf(2), 2);
  assert.equal(nuclearOf(63), 64); assert.equal(nuclearOf(64), 63);
  assert.equal(nuclearOf(11), 54); assert.equal(nuclearOf(12), 53);
  // Only four hexagrams are their own end point: every chain of nuclear hexagrams ends in 1, 2, 63 or 64.
  for (let n = 1; n <= 64; n++) { let x = n; for (let i = 0; i < 4; i++) x = nuclearOf(x); assert.ok([1, 2, 63, 64].includes(x)); }
});

test('changing lines and relating hexagram', () => {
  const v = [7, 7, 7, 7, 7, 9]; // Qian with a changing top line
  assert.equal(primaryOf(v), 1);
  assert.deepEqual(changingLines(v), [6]);
  assert.equal(relatingOf(v), 43);
  assert.equal(relatingOf([6, 6, 6, 6, 6, 6]), 1);
  assert.equal(relatingOf([8, 8, 8, 8, 8, 8]), 2);
});

test('line positions', () => {
  const a = lineInfo(63, 1); assert.equal(a.correct, true); // After Completion: every line in its proper place
  for (let p = 1; p <= 6; p++) { assert.equal(lineInfo(63, p).correct, true); assert.equal(lineInfo(64, p).correct, false); assert.equal(lineInfo(63, p).corresponds, true); }
  assert.equal(lineInfo(1, 2).corresponds, false);
  assert.equal(lineInfo(1, 5).central, true);
});

// A real random split of the stalks gives roughly (not exactly) the textbook 1/16 · 5/16 · 7/16 · 3/16.
test('coin and yarrow probabilities', () => {
  const r = rng(42); const N = 80000;
  for (const [method, fn] of [['coins', tossCoins], ['yarrow', yarrowLine]]) {
    const count = { 6: 0, 7: 0, 8: 0, 9: 0 };
    for (let i = 0; i < N; i++) count[fn(r).value]++;
    for (const v of [6, 7, 8, 9]) assert.ok(Math.abs(count[v] / N - PROBABILITIES[method][v]) < (method === 'coins' ? 0.01 : 0.03), `${method} ${v}: ${count[v] / N}`);
  }
});

test('yarrow steps remove 5 or 9, then 4 or 8 stalks', () => {
  const r = rng(7);
  for (let i = 0; i < 500; i++) {
    const { steps, value } = yarrowLine(r);
    assert.ok([5, 9].includes(steps[0].removed)); assert.ok([4, 8].includes(steps[1].removed)); assert.ok([4, 8].includes(steps[2].removed));
    assert.ok([6, 7, 8, 9].includes(value));
  }
});

test('cast returns six valid line values', () => {
  for (const m of ['coins', 'yarrow']) { const v = cast(m, rng(1)); assert.equal(v.length, 6); v.forEach((x) => assert.ok(x >= 6 && x <= 9)); }
});

test('reading rules for 0–6 changing lines', () => {
  assert.equal(readingFocus([7, 8, 7, 8, 7, 8]).rule, 'none');
  assert.deepEqual(readingFocus([9, 8, 7, 8, 7, 8]).focus[0], { hex: 63, line: 1, main: true });
  assert.equal(readingFocus([9, 6, 7, 8, 7, 8]).focus[0].line, 2); // upper line of two is the main one
  assert.equal(readingFocus([9, 6, 9, 8, 7, 8]).rule, 'three');
  const four = readingFocus([9, 6, 9, 6, 7, 8]);
  assert.deepEqual(four.focus.map((f) => f.line), [5, 6]);
  assert.equal(four.focus[0].hex, relatingOf([9, 6, 9, 6, 7, 8]));
  assert.deepEqual(readingFocus([9, 6, 9, 6, 9, 8]).focus[0].line, 6);
  assert.equal(readingFocus([9, 9, 9, 9, 9, 9]).rule, 'six-special');
  assert.equal(readingFocus([9, 6, 9, 6, 9, 6]).rule, 'six');
});

test('hexagram of the day is stable and within range', () => {
  const a = hexagramOfDay(new Date(2026, 10, 30)); assert.equal(a, hexagramOfDay(new Date(2026, 10, 30, 23, 59)));
  const seen = new Set(); for (let i = 0; i < 64; i++) seen.add(hexagramOfDay(new Date(2026, 0, 1 + i)));
  assert.equal(seen.size, 64);
});
