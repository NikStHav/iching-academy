// Smoke test: load the app in Chromium the way the Android/iOS WebView sees it (a native Capacitor
// bridge without plugins) and fail if any screen is blank or throws. Run: npm run smoke
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium, devices } = require('playwright');

const root = path.join(__dirname, '..', 'www');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webmanifest': 'application/json', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!file.startsWith(root) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
const LESSONS = ['intro', 'asking', 'firstcast', 'lines', 'trigrams1', 'trigrams2', 'family', 'hexagrams', 'sequence', 'texts', 'positions', 'coins', 'yarrow', 'changing', 'hidden', 'seasons', 'practice', 'loshu', 'kua', 'baguamap', 'plum'];

(async () => {
  await new Promise((r) => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/index.html`;
  const browser = await chromium.launch();
  let failed = false;
  for (const [platform, paid] of [['android', false], ['ios', false], ['android', true], ['ios', true]]) {
    const label = `${platform}/${paid ? 'premium' : 'free'}`;
    const ctx = await browser.newContext({ ...devices[platform === 'ios' ? 'iPhone 15' : 'Pixel 7'] });
    await ctx.addInitScript(([pf, paid]) => {
      if (paid) localStorage.setItem('iching.premium', 'true');
      window.Capacitor = { isNativePlatform: () => true, getPlatform: () => pf, PluginHeaders: [],
        nativePromise: () => Promise.reject(new Error('no native layer in smoke test')), nativeCallback: () => '1', toNative: () => {} };
      localStorage.setItem('iching.readings', JSON.stringify([
        { id: 'a', created: 1764500000000, method: 'coins', question: 'What should I keep in mind?', values: [7, 9, 8, 8, 6, 7], notes: 'n' },
        { id: 'b', created: 1764400000000, method: 'yarrow', question: '', values: [9, 9, 9, 9, 9, 9], notes: '' }]));
    }, [platform, paid]);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const routes = ['#/learn', ...LESSONS.map((l) => `#/lesson/${l}`), '#/cast', '#/cast/self-coins', '#/cast/self-yarrow', '#/cast/self-marbles', '#/reading/a', '#/reading/b', '#/hexagrams', '#/hexagrams/kan', '#/hex/1', '#/hex/2', '#/hex/64',
      '#/quiz', ...['trigrams', 'build', 'names', 'change', 'meaning', 'mixed'].map((c) => `#/quiz/${c}`), '#/journal', '#/about', '#/premium', '#/fengshui', '#/fengshui/kua', '#/fengshui/map', '#/fengshui/loshu', '#/cast/plum-time', '#/cast/plum-numbers'];
    for (const route of routes) {
      await page.goto(base + route); await page.waitForTimeout(120);
      const text = (await page.locator('#view').innerText()).trim();
      if (text.length < 40) { failed = true; console.error(`✗ ${label} ${route}: screen is blank`); }
    }
    // The free/Premium split shows a paywall exactly where expected.
    for (const [route, locked] of [['#/lesson/family', false], ['#/lesson/hexagrams', true], ['#/reading/a', true], ['#/hex/24', true], ['#/quiz/names', false], ['#/quiz/change', true], ['#/fengshui', true], ['#/fengshui/map', true], ['#/cast/plum-time', true]]) {
      await page.goto(base + route); await page.waitForTimeout(100);
      const has = (await page.locator('#view .paywall').count()) > 0;
      if (has !== (locked && !paid)) { failed = true; console.error(`✗ ${label} ${route}: paywall ${has ? 'shown' : 'missing'}`); }
    }
    if (paid) {
      // Kua number: enter a birth date, get Kua 6 (man, 1985) and the map with good directions.
      await page.goto(base + '#/fengshui/kua'); await page.fill('#bd', '1985-06-14'); await page.click('[data-sx="m"]'); await page.click('#kcalc'); await page.waitForTimeout(100);
      if ((await page.locator('.kua-n').innerText()).trim() !== '6') { failed = true; console.error(`✗ ${label}: Kua number wrong`); }
      await page.goto(base + '#/fengshui/map'); await page.locator('.compass .cg').first().click();
      if (!(await page.locator('#sheet-body').innerText()).includes('Kua 6')) { failed = true; console.error(`✗ ${label}: Bagua map sheet without Kua`); }
      await page.goto(base + '#/fengshui/loshu'); if (!(await page.locator('.compass.birth').count())) { failed = true; console.error(`✗ ${label}: Lo Shu birth grid missing`); }
      // Plum Blossom: both methods end on a reading with the Body/Use card.
      for (const pm of ['plum-time', 'plum-numbers']) {
        await page.goto(base + `#/cast/${pm}`); await page.click('#start');
        if (pm === 'plum-numbers') { await page.fill('#pa', '3'); await page.fill('#pb', '6'); await page.click('#p-go'); }
        await page.click('#p-save'); await page.waitForTimeout(150);
        if (!(await page.locator('.plum-card').count())) { failed = true; console.error(`✗ ${label}: ${pm} reading has no Body/Use card`); }
      }
    }
    // The question coach reacts to a yes/no question and the help sheet inserts an example.
    await page.goto(base + '#/cast'); await page.fill('#q', 'Will I get the job?'); await page.waitForTimeout(500);
    if (!(await page.locator('#q-hints .q-hint.warn').count())) { failed = true; console.error(`✗ ${label}: question coach did not react`); }
    await page.click('#q-help'); await page.locator('.ex-btn').first().click();
    if (!(await page.inputValue('#q')).startsWith('What')) { failed = true; console.error(`✗ ${label}: example question not inserted`); }
    await page.goto(base + '#/lesson/asking'); await page.fill('[data-qc]', 'Does she love me?');
    if (!(await page.locator('[data-diagram="question-check"] .q-hint').count())) { failed = true; console.error(`✗ ${label}: lesson question check did not react`); }
    // A full cast with each method ends on the reading screen.
    for (const m of ['coins', 'yarrow', 'self-coins', 'self-yarrow', 'self-marbles', 'manual']) {
      await page.goto(base + `#/cast/${m}`); await page.waitForTimeout(100);
      await page.fill('#q', `Test ${m}`); await page.click('#start');
      for (let i = 0; i < 6; i++) {
        if (m === 'coins') { await page.click('#toss'); await page.waitForTimeout(650); }
        else if (m === 'yarrow') await page.click('#divide');
        else if (m === 'self-coins') { for (let k = 0; k < 3; k++) await page.click(`[data-coin="${k}"]`); await page.click('#add-coins'); }
        else if (m === 'self-yarrow') {
          // A wrong count is caught first, then three valid rounds: 1+1+3 = 5, then 1+1+2 = 4 twice.
          if (i === 0) { await page.click('[data-rem="l1"]'); await page.click('[data-rem="r1"]'); await page.click('#y-next');
            if (!(await page.locator('.error').count())) { failed = true; console.error(`✗ ${label}: wrong yarrow count not caught`); } }
          for (const [l, r] of [[1, 3], [1, 2], [1, 2]]) { await page.click(`[data-rem="l${l}"]`); await page.click(`[data-rem="r${r}"]`); await page.click('#y-next'); }
        } else await page.click('[data-v="7"]');
      }
      await page.waitForTimeout(150);
      if (!(await page.evaluate(() => location.hash.startsWith('#/reading/')))) { failed = true; console.error(`✗ ${label}: ${m} cast did not open a reading`); }
    }
    if (errors.length) { failed = true; console.error(`✗ ${label}: ${[...new Set(errors)].join('; ')}`); }
    else console.log(`✓ ${label}: all ${routes.length} screens and 6 casting methods work without errors`);
    await ctx.close();
  }
  await browser.close(); server.close();
  process.exit(failed ? 1 : 0);
})();
