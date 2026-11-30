import test from 'node:test';
import assert from 'node:assert/strict';
import { kuaNumber, solarYear, mansions, LO_SHU, LO_SHU_TRIGRAM, loShuBirthGrid, BAGUA_AREAS } from '../www/js/fengshui.js';
import { plumCast, plumNumbers, plumTime, bodyUse, hourNumber, trigramOfNumber } from '../www/js/plum.js';
import { relatingOf } from '../www/js/iching.js';
import { lunarDate } from '../www/js/astro.js';

test('Lo Shu: every row, column and diagonal adds up to 15', () => {
  const L = LO_SHU, sums = [...L.map((r) => r[0] + r[1] + r[2]), ...[0, 1, 2].map((c) => L[0][c] + L[1][c] + L[2][c]), L[0][0] + L[1][1] + L[2][2], L[0][2] + L[1][1] + L[2][0]];
  assert.ok(sums.every((s) => s === 15));
  assert.equal(Object.keys(LO_SHU_TRIGRAM).length, 8);
  assert.equal(Object.keys(BAGUA_AREAS).length, 9);
});

test('solar year starts at Li Chun', () => {
  assert.equal(solarYear(1985, 2, 3).year, 1984);
  assert.equal(solarYear(1985, 2, 5).year, 1985);
  assert.equal(solarYear(2026, 2, 4).sameDay, true);
});

test('Kua numbers (known values)', () => {
  const k = (y, m, d, s) => kuaNumber(y, m, d, s).kua;
  assert.equal(k(1985, 6, 1, 'm'), 6); assert.equal(k(1985, 6, 1, 'f'), 9);
  assert.equal(k(1990, 6, 1, 'm'), 1); assert.equal(k(1990, 6, 1, 'f'), 8); // female 5 → 8
  assert.equal(k(1984, 6, 1, 'm'), 7); assert.equal(k(1985, 2, 3, 'm'), 7); // before Li Chun = 1984
  assert.equal(k(2000, 6, 1, 'm'), 9); assert.equal(k(2000, 6, 1, 'f'), 6);
  assert.equal(k(2001, 6, 1, 'm'), 8); assert.equal(k(2001, 6, 1, 'f'), 7);
  assert.equal(k(1977, 6, 1, 'm'), 2); // 1977: 11 − 6 = 5 → 2 for men
  assert.equal(kuaNumber(1990, 6, 1, 'm').group, 'East');
});

test('Eight Mansions derived from line changes match the classic table', () => {
  const TABLE = { // Sheng Qi, Tian Yi, Yan Nian, Fu Wei | Huo Hai, Wu Gui, Liu Sha, Jue Ming
    1: 'SE E S N W NE NW SW', 2: 'NE W NW SW E SE S N', 3: 'S N SE E SW NW NE W', 4: 'N S E SE NW SW W NE',
    6: 'W NE SW NW SE E N S', 7: 'NW SW NE W N S SE E', 8: 'SW NW W NE S N E SE', 9: 'E SE N S NE W SW NW' };
  const SHORT = { North: 'N', Northeast: 'NE', East: 'E', Southeast: 'SE', South: 'S', Southwest: 'SW', West: 'W', Northwest: 'NW' };
  for (const [kua, row] of Object.entries(TABLE)) {
    const m = mansions(Number(kua));
    const got = ['shengqi', 'tianyi', 'yannian', 'fuwei', 'huohai', 'wugui', 'liusha', 'jueming'].map((x) => SHORT[m[x].direction]).join(' ');
    assert.equal(got, row, `Kua ${kua}`);
  }
});

test('Lo Shu birth grid', () => {
  const g = loShuBirthGrid(1985, 6, 14); // 14 06 1985 → 1,4,6,1,9,8,5
  assert.equal(g.counts[1], 2); assert.deepEqual(g.missing, [2, 3, 7]);
  assert.equal(g.lifePath, 7); // 1+4+6+1+9+8+5 = 34 → 7
});

test('Plum Blossom: Shao Yong’s plum blossom example (辰 year, 12th month, 17th day, 申 hour)', () => {
  const c = plumCast(5 + 12 + 17, 5 + 12 + 17 + 9, 5 + 12 + 17 + 9);
  assert.equal(c.upper, 'dui'); assert.equal(c.lower, 'li'); assert.equal(c.moving, 1);
  assert.equal(c.hex, 49); assert.equal(relatingOf(c.values), 31); // 澤火革, first line moving → 澤山咸
  const bu = bodyUse(c.upper, c.lower, c.moving);
  assert.equal(bu.body, 'dui'); assert.equal(bu.use, 'li'); assert.equal(bu.rel, 'use-overcomes-body'); // Fire overcomes Metal
});

test('Plum Blossom: numbers, hours and remainders', () => {
  assert.equal(trigramOfNumber(8).key, 'kun'); assert.equal(trigramOfNumber(16).key, 'kun'); assert.equal(trigramOfNumber(9).key, 'qian');
  assert.equal(hourNumber(23), 1); assert.equal(hourNumber(0), 1); assert.equal(hourNumber(1), 2); assert.equal(hourNumber(15), 9); assert.equal(hourNumber(22), 12);
  const n = plumNumbers(3, 6); assert.equal(n.upper, 'li'); assert.equal(n.lower, 'kan'); assert.equal(n.moving, 3); assert.equal(n.hex, 64);
  assert.equal(n.values.filter((v) => v === 6 || v === 9).length, 1);
});

test('Plum Blossom: time method uses the lunar date', () => {
  const d = new Date(2026, 1, 17, 15, 30); // Chinese New Year 2026 (丙午, Horse year), 申 hour
  const p = plumTime(d);
  assert.equal(lunarDate(2026, 2, 17).label, '正月初一');
  assert.deepEqual([p.inputs.yearNum, p.inputs.month, p.inputs.day, p.inputs.hourNum], [7, 1, 1, 9]);
  assert.equal(p.sums.upper, 9); assert.equal(p.upper, 'qian'); assert.equal(p.sums.lower, 18); assert.equal(p.lower, 'dui'); assert.equal(p.moving, 6);
});
