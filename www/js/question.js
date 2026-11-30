// Question coach: gentle hints on how a question to the I Ching is worded. Pure functions, unit tested.
// The reasoning behind each hint is taught in the lesson "How to ask a good question".

const YES_NO = /^(will|shall|should|is|are|am|was|were|can|could|does|do|did|would|has|have|may|must)\b/i;
const OPEN = /^(what|how|which|in what way|where do i|why)\b/i;
const OTHERS_MIND = /\b(does|do|did|will|would|is|are)\s+(he|she|they|him|her|my\s+\w+|[A-Z][a-z]+)\s+(really\s+)?(love|like|think|want|miss|care|feel|hate|cheat|still)\b|\bwhat\s+(does|do|is)\s+(he|she|they|[A-Z][a-z]+|my\s+\w+)\s+(think|feel|want)/;

/**
 * Hints for a question. Each hint: { kind, level: 'ok' | 'warn', text }.
 * Returns [] for an empty question.
 */
export function checkQuestion(raw) {
  const q = String(raw || '').trim();
  if (!q) return [];
  const hints = [];
  const words = q.split(/\s+/).filter(Boolean).length;
  const marks = (q.match(/\?/g) || []).length;
  if (marks > 1 || /\?\s*\S.*\?/.test(q)) hints.push({ kind: 'several', level: 'warn',
    text: 'This looks like more than one question. One hexagram describes one situation – ask one question per cast.' });
  if (/^when\b/i.test(q)) hints.push({ kind: 'when', level: 'warn',
    text: 'The I Ching speaks about how to act, not about dates. Try: “What helps me while I wait for …?” or “What is the right timing for …?”' });
  else if (YES_NO.test(q)) hints.push({ kind: 'yesno', level: 'warn',
    text: 'This is a yes/no question. The answer is a picture of the situation, not a yes or a no – an open question lets the texts speak. Try: “What should I keep in mind if I …?” or “How can I best …?”' });
  if (/\b(or|versus|vs\.?)\b/i.test(q)) hints.push({ kind: 'either', level: 'warn',
    text: 'Two options in one question can’t be told apart in one hexagram. Cast once for each option: “What happens if I choose A?” and then “What happens if I choose B?”' });
  if (OTHERS_MIND.test(q[0].toLowerCase() + q.slice(1))) hints.push({ kind: 'others', level: 'warn',
    text: 'Questions about what someone else feels or thinks are hard to read – you can only act on your own part. Try: “How can I best approach my relationship with …?”' });
  if (words < 4) hints.push({ kind: 'short', level: 'warn',
    text: 'Say a little more about the situation. A clear, specific question gives a clearer answer.' });
  if (!hints.length && OPEN.test(q)) hints.push({ kind: 'good', level: 'ok',
    text: 'Good – an open question about a specific situation.' });
  if (!hints.length) hints.push({ kind: 'fine', level: 'ok',
    text: 'Make sure the question is open, about one situation, and about your own part in it.' });
  return hints;
}

/** Question patterns that work well, and examples by topic (shown on the Cast screen). */
export const PATTERNS = [
  'What should I keep in mind about …?',
  'How can I best approach …?',
  'What is the nature of the situation with …?',
  'What happens if I …?',
  'What attitude helps me with …?',
  'What can I learn from …?',
];
export const EXAMPLES = [
  { topic: 'Work', items: ['What should I keep in mind as I apply for this job?', 'How can I best handle the conflict with my team?', 'What happens if I start my own business this year?'] },
  { topic: 'Relationships', items: ['How can I best nurture my relationship with my partner?', 'What attitude helps me in the argument with my sister?', 'What do I need to understand about this new friendship?'] },
  { topic: 'Decisions', items: ['What happens if I move to another city?', 'What happens if I stay where I am?', 'What should I consider before I sign this contract?'] },
  { topic: 'Personal growth', items: ['What is the most important thing for me to focus on this year?', 'What can I learn from this difficult time?', 'How can I find more calm in my everyday life?'] },
];
