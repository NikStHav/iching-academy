import test from 'node:test';
import assert from 'node:assert/strict';
import { checkQuestion, EXAMPLES, PATTERNS } from '../www/js/question.js';

const kinds = (q) => checkQuestion(q).map((h) => h.kind);

test('empty question gives no hints', () => { assert.deepEqual(checkQuestion(''), []); assert.deepEqual(checkQuestion('   '), []); });
test('yes/no questions', () => {
  assert.ok(kinds('Will I get the job?').includes('yesno'));
  assert.ok(kinds('Should I accept the offer from the bank?').includes('yesno'));
  assert.ok(kinds('Is this the right time to move house?').includes('yesno'));
});
test('timing questions', () => { assert.deepEqual(kinds('When will I meet the right partner?'), ['when']); });
test('two options in one question', () => { assert.ok(kinds('Should I move to Berlin or stay in Hamburg?').includes('either')); });
test('questions about other people’s feelings', () => {
  assert.ok(kinds('Does she love me?').includes('others'));
  assert.ok(kinds('What does my boss think of my work?').includes('others'));
});
test('several questions and short questions', () => {
  assert.ok(kinds('What about work? And what about love?').includes('several'));
  assert.ok(kinds('My future?').includes('short'));
});
test('open questions are praised', () => {
  assert.deepEqual(kinds('What should I keep in mind as I apply for this job?'), ['good']);
  assert.deepEqual(kinds('How can I best approach the talk with my landlord?'), ['good']);
});
test('every built-in example passes the checker', () => {
  for (const g of EXAMPLES) for (const q of g.items) assert.equal(checkQuestion(q)[0].level, 'ok', q);
  assert.ok(PATTERNS.length >= 5);
});
