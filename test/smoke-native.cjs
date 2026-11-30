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
const LESSONS = ['intro', 'lines', 'trigrams1', 'trigrams2', 'family', 'hexagrams', 'sequence', 'texts', 'positions', 'coins', 'yarrow', 'changing', 'hidden', 'seasons', 'practice'];

(async () => {
  await new Promise((r) => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/index.html`;
  const browser = await chromium.launch();
  let failed = false;
  for (const platform of ['android', 'ios']) {
    const ctx = await browser.newContext({ ...devices[platform === 'ios' ? 'iPhone 15' : 'Pixel 7'] });
    await ctx.addInitScript((pf) => {
      window.Capacitor = { isNativePlatform: () => true, getPlatform: () => pf, PluginHeaders: [],
        nativePromise: () => Promise.reject(new Error('no native layer in smoke test')), nativeCallback: () => '1', toNative: () => {} };
      localStorage.setItem('iching.readings', JSON.stringify([
        { id: 'a', created: 1764500000000, method: 'coins', question: 'What should I keep in mind?', values: [7, 9, 8, 8, 6, 7], notes: 'n' },
        { id: 'b', created: 1764400000000, method: 'yarrow', question: '', values: [9, 9, 9, 9, 9, 9], notes: '' }]));
    }, platform);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const routes = ['#/learn', ...LESSONS.map((l) => `#/lesson/${l}`), '#/cast', '#/reading/a', '#/reading/b', '#/hexagrams', '#/hexagrams/kan', '#/hex/1', '#/hex/2', '#/hex/64',
      '#/quiz', ...['trigrams', 'build', 'names', 'change', 'meaning', 'mixed'].map((c) => `#/quiz/${c}`), '#/journal', '#/about'];
    for (const route of routes) {
      await page.goto(base + route); await page.waitForTimeout(120);
      const text = (await page.locator('#view').innerText()).trim();
      if (text.length < 40) { failed = true; console.error(`✗ ${platform} ${route}: screen is blank`); }
    }
    // A full cast with each method ends on the reading screen.
    for (const m of ['coins', 'yarrow', 'manual']) {
      await page.goto(base + '#/cast'); await page.waitForTimeout(100);
      await page.click(`[data-m="${m}"]`); await page.fill('#q', `Test ${m}`); await page.click('#start');
      for (let i = 0; i < 6; i++) {
        if (m === 'coins') { await page.click('#toss'); await page.waitForTimeout(650); }
        else if (m === 'yarrow') await page.click('#divide');
        else await page.click('[data-v="7"]');
      }
      await page.waitForTimeout(150);
      if (!(await page.evaluate(() => location.hash.startsWith('#/reading/')))) { failed = true; console.error(`✗ ${platform}: ${m} cast did not open a reading`); }
    }
    if (errors.length) { failed = true; console.error(`✗ ${platform}: ${[...new Set(errors)].join('; ')}`); }
    else console.log(`✓ ${platform}: all ${routes.length} screens and 3 casts work without errors`);
    await ctx.close();
  }
  await browser.close(); server.close();
  process.exit(failed ? 1 : 0);
})();
