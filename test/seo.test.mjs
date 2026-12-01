import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { TEXTS } from '../www/js/texts.js';

const out = mkdtempSync(path.join(tmpdir(), 'seo-'));
execFileSync(process.execPath, ['tools/build-seo.mjs', out]);
const read = (p) => readFileSync(path.join(out, p), 'utf8');

test('one page per hexagram, trigram and free guide, plus sitemap and robots', () => {
  assert.equal(readdirSync(path.join(out, 'hexagram')).length, 64);
  assert.equal(readdirSync(path.join(out, 'trigram')).length, 8);
  assert.equal(readdirSync(path.join(out, 'guide')).length, 7);
  assert.ok(existsSync(path.join(out, 'index.html')) && existsSync(path.join(out, 'hexagrams/index.html')));
  assert.equal((read('sitemap.xml').match(/<loc>/g) || []).length, 1 + 64 + 1 + 8 + 7 + 4);
  assert.match(read('robots.txt'), /Sitemap: https:\/\/ichingacademy\.app\/sitemap\.xml/);
});

test('hexagram pages have title, description, canonical and the free texts', () => {
  const h = read('hexagram/24-return/index.html');
  assert.match(h, /<title>I Ching Hexagram 24: Return/);
  assert.match(h, /<link rel="canonical" href="https:\/\/ichingacademy\.app\/hexagram\/24-return\/">/);
  assert.ok(h.includes(TEXTS[24].judgment) && h.includes(TEXTS[24].brief));
  assert.match(read('index.html'), /"@type":"FAQPage"/);
});

test('Premium texts never appear on the website', () => {
  for (const dir of readdirSync(path.join(out, 'hexagram'))) {
    const h = read(`hexagram/${dir}/index.html`), n = Number(dir.split('-')[0]);
    assert.ok(!h.includes(TEXTS[n].image), `Image of ${n} leaked`);
    TEXTS[n].lines.forEach((l, i) => assert.ok(!h.includes(l), `line ${i + 1} of ${n} leaked`));
  }
});
