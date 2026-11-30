import test from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES, makeRound } from '../www/js/quiz.js';
import { rng } from '../www/js/iching.js';
import { LESSONS } from '../www/js/lessons.js';
import { TEXTS } from '../www/js/texts.js';

const key = (o) => (typeof o === 'string' ? o : JSON.stringify(o));
test('every quiz category produces valid questions with distinct options', () => {
  const r = rng(3);
  for (const c of CATEGORIES) for (const q of makeRound(c.id, 200, r)) {
    assert.ok(q.q && q.ex, c.id);
    assert.equal(q.opts.length, 4, `${c.id}: ${q.q}`);
    assert.equal(new Set(q.opts.map(key)).size, 4, `${c.id}: duplicate options in “${q.q}”`);
    assert.ok(q.a >= 0 && q.a < 4);
  }
});

test('lessons are complete', () => {
  assert.equal(new Set(LESSONS.map((l) => l.id)).size, LESSONS.length);
  for (const l of LESSONS) {
    assert.ok(l.title && l.summary && l.body.length > 200, l.id);
    assert.ok(l.quiz.length >= 3, l.id);
    for (const q of l.quiz) { assert.ok(q.a < q.opts.length); assert.equal(new Set(q.opts).size, q.opts.length, `${l.id}: ${q.q}`); }
  }
});

test('all 64 hexagram texts are present', () => {
  for (let n = 1; n <= 64; n++) {
    const t = TEXTS[n];
    assert.ok(t, `text ${n}`); assert.equal(t.lines.length, 6, `lines ${n}`); assert.equal(t.kw.length, 3);
    assert.ok(t.judgment && t.image && t.brief);
  }
  assert.ok(TEXTS[1].use && TEXTS[2].use);
});
