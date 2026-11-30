import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FREE_LESSONS, FREE_READINGS, FREE_QUIZ, lessonIsLocked, quizIsLocked, journalFull, isPremium, PRODUCT_ID } from '../www/js/premium.js';
import { LESSONS } from '../www/js/lessons.js';
import { CATEGORIES } from '../www/js/quiz.js';

test('the test-build flag is off in the repository', () => {
  assert.match(readFileSync(new URL('../www/js/build-flags.js', import.meta.url), 'utf8'), /export const TEST_BUILD = false;/);
});
test('free split: lessons 1–7, two quiz categories, 10 readings', () => {
  assert.equal(isPremium(), false);
  assert.equal(PRODUCT_ID, 'iching_premium');
  assert.equal(FREE_LESSONS, 7);
  assert.equal(LESSONS.slice(0, FREE_LESSONS).map((l) => l.id).join(), 'intro,asking,firstcast,lines,trigrams1,trigrams2,family');
  assert.equal(lessonIsLocked(6), false); assert.equal(lessonIsLocked(7), true);
  assert.deepEqual(CATEGORIES.filter((c) => !quizIsLocked(c.id)).map((c) => c.id), FREE_QUIZ);
  assert.equal(journalFull(FREE_READINGS - 1), false); assert.equal(journalFull(FREE_READINGS), true);
});
