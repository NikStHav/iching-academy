// Generates the search-engine pages of the website from the app's own data (run by tools/build-web.cjs):
//   /hexagrams/                 all 64 hexagrams
//   /hexagram/<n>-<name>/       one page per hexagram (free content only: summary, keywords, trigrams, Judgment)
//   /trigram/<key>/             one page per trigram
//   /guide/<slug>/              the free lessons as articles
//   /sitemap.xml, /robots.txt
// Usage: node tools/build-seo.mjs <outDir>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HEXAGRAMS, TRIGRAMS, TRIGRAM_BY_KEY } from '../www/js/data.js';
import { TEXTS } from '../www/js/texts.js';
import { LESSONS } from '../www/js/lessons.js';
import { FREE_LESSONS } from '../www/js/premium.js';
import { inverseOf, oppositeOf, nuclearOf, partnerOf } from '../www/js/iching.js';
import { hexSvg, trigramSvg } from '../www/js/figures.js';
import { STORE_LINKS } from '../www/js/store-links.js';
import { PUBLISHER } from '../www/js/publisher.js';
const SUPPORT = PUBLISHER.email;

export const SITE = 'https://ichingacademy.app';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.resolve(root, process.argv[2] || 'dist/site');
const today = new Date().toISOString().slice(0, 10);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const strip = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const hexPath = (n) => `/hexagram/${n}-${slug(HEXAGRAMS[n].name)}/`;
export const triPath = (k) => `/trigram/${k}/`;
export const GUIDES = {
  intro: 'what-is-the-i-ching', asking: 'how-to-ask-the-i-ching-a-question', firstcast: 'how-to-cast-the-i-ching-with-three-coins',
  lines: 'yin-and-yang-lines', trigrams1: 'eight-trigrams-heaven-earth-thunder-wind', trigrams2: 'eight-trigrams-water-fire-mountain-lake',
  family: 'trigram-family-and-bagua',
};
const guidePath = (id) => `/guide/${GUIDES[id]}/`;
const GUIDE_TITLES = {
  intro: 'What is the I Ching? The Book of Changes explained', asking: 'How to ask the I Ching a good question – 5 principles',
  firstcast: 'How to cast the I Ching with three coins – step by step', lines: 'Yin and yang lines: how to read a hexagram',
  trigrams1: 'The eight trigrams (1): Heaven, Earth, Thunder, Wind', trigrams2: 'The eight trigrams (2): Water, Fire, Mountain, Lake',
  family: 'The trigram family and the Bagua: Earlier and Later Heaven',
};
const free = LESSONS.slice(0, FREE_LESSONS);
const urls = [];

function page({ path: p, title, description, body, jsonld = [], crumbs = [] }) {
  urls.push(p);
  const bc = crumbs.length ? { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...crumbs].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u })) } : null;
  const ogType = p === '/' ? 'website' : 'article';
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${p}">
<meta property="og:type" content="${ogType}"><meta property="og:site_name" content="I Ching Academy">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${p}"><meta property="og:image" content="${SITE}/og.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/app/img/icon.svg"><link rel="stylesheet" href="/site.css">
${[...jsonld, bc].filter(Boolean).map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
</head>
<body>
<header class="site-head"><a href="/" class="brand">易經 I Ching Academy</a><nav><a href="/hexagrams/">Hexagrams</a><a href="/guide/${GUIDES.intro}/">Guides</a><a href="/app/" class="cta">Open the app</a></nav></header>
<main>
${crumbs.length ? `<p class="crumbs"><a href="/">Home</a>${crumbs.map(([n, u], i) => ` › ${i === crumbs.length - 1 ? esc(n) : `<a href="${u}">${esc(n)}</a>`}`).join('')}</p>` : ''}
${body}
${appBox()}
</main>
<footer class="site-foot"><a href="/">I Ching Academy</a> · <a href="/hexagrams/">All 64 hexagrams</a> · <a href="/privacy.html">Privacy</a> · <a href="/impressum.html">Impressum</a></footer>
</body>
</html>
`;
  const file = path.join(out, p, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

function appBox() {
  const stores = [STORE_LINKS.ios && `<a class="btn" href="${STORE_LINKS.ios}">App Store</a>`, STORE_LINKS.android && `<a class="btn" href="${STORE_LINKS.android}">Google Play</a>`].filter(Boolean);
  return `<aside class="app-box"><h2>Cast your own hexagram</h2>
<p>I Ching Academy teaches the Book of Changes step by step: ask a clear question, cast with coins, yarrow stalks or marbles, and get a reading that shows which text matters most. With all 64 hexagrams, the full line texts, a journal and quizzes.</p>
<p><a class="btn" href="/app/">Open in your browser</a> ${stores.join(' ') || '<span class="muted">iPhone & Android apps coming soon</span>'}</p></aside>`;
}

/** Turn in-app links into website links: hexagrams and free lessons stay on the site, the rest opens the web app. */
function siteLinks(html) {
  return html.replace(/href="#\/hex\/(\d+)"/g, (m, n) => `href="${hexPath(Number(n))}"`)
    .replace(/href="#\/lesson\/(\w+)"/g, (m, id) => `href="${GUIDES[id] ? guidePath(id) : `/app/#/lesson/${id}`}"`)
    .replace(/href="#\//g, 'href="/app/#/')
    .replace(/<div data-diagram="[^"]*"><\/div>/g, '');
}

// ---------- hexagram pages ----------
for (let n = 1; n <= 64; n++) {
  const h = HEXAGRAMS[n], x = TEXTS[n], up = TRIGRAM_BY_KEY[h.upper], lo = TRIGRAM_BY_KEY[h.lower];
  const rel = [['Pair partner', partnerOf(n)], ['Inverse (upside down)', inverseOf(n)], ['Opposite (every line changed)', oppositeOf(n)], ['Nuclear hexagram', nuclearOf(n)]];
  const title = `I Ching Hexagram ${n}: ${h.name} (${h.zh} ${h.py}) – Meaning`;
  const description = `Hexagram ${n} ${h.name} (${h.zh}, ${h.py}): ${x.brief} ${up.nature} over ${lo.nature}. Keywords: ${x.kw.join(', ')}.`;
  page({ path: hexPath(n), title, description, crumbs: [['Hexagrams', '/hexagrams/'], [`${n} ${h.name}`, hexPath(n)]],
    jsonld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: title, description, inLanguage: 'en', dateModified: today,
      author: { '@type': 'Organization', name: 'I Ching Academy' }, publisher: { '@type': 'Organization', name: 'NSH Holding GmbH' }, mainEntityOfPage: SITE + hexPath(n) }],
    body: `<article class="hex">
<div class="hex-head">${hexSvg(n, { w: 120 })}<div><p class="kicker">Hexagram ${n}</p><h1>${h.name} <span class="zh">${h.zh}</span> <span class="py">${h.py}</span></h1>
<p class="chips">${x.kw.map((k) => `<span>${esc(k)}</span>`).join('')}</p></div></div>
<p class="lead">${esc(x.brief)}</p>
<h2>The two trigrams</h2>
<div class="tri-pair"><a href="${triPath(up.key)}">${trigramSvg(up.key, { w: 40 })}<span><small>Upper trigram</small><br><b>${up.nature} ${up.zh}</b> – ${up.quality.toLowerCase()}</span></a>
<a href="${triPath(lo.key)}">${trigramSvg(lo.key, { w: 40 })}<span><small>Lower trigram</small><br><b>${lo.nature} ${lo.zh}</b> – ${lo.quality.toLowerCase()}</span></a></div>
<p>${up.nature} above ${lo.nature} below: the upper (outer) trigram describes the outer situation, the lower (inner) trigram the inner attitude.</p>
<h2>The Judgment</h2>
<blockquote>${esc(x.judgment)}</blockquote>
<h2>The Image and the six lines</h2>
<p>The Image of ${h.name} and the texts of all six lines – including which line matters most when they change – are in the <a href="/app/#/hex/${n}">I Ching Academy app</a>. To read a changing line well, first learn <a href="${guidePath('asking')}">how to ask a good question</a> and <a href="${guidePath('firstcast')}">how to cast with three coins</a>.</p>
<h2>Related hexagrams</h2>
<ul class="rel">${rel.map(([lbl, m]) => `<li>${lbl}: <a href="${hexPath(m)}">${m} ${HEXAGRAMS[m].name} (${HEXAGRAMS[m].zh})</a></li>`).join('')}</ul>
<p class="prevnext"><a href="${hexPath(n === 1 ? 64 : n - 1)}">‹ ${n === 1 ? 64 : n - 1} ${HEXAGRAMS[n === 1 ? 64 : n - 1].name}</a><a href="${hexPath(n === 64 ? 1 : n + 1)}">${n === 64 ? 1 : n + 1} ${HEXAGRAMS[n === 64 ? 1 : n + 1].name} ›</a></p>
</article>` });
}

// ---------- overview of all 64 ----------
page({ path: '/hexagrams/', title: 'The 64 I Ching Hexagrams – Names, Meanings and Trigrams',
  description: 'All 64 hexagrams of the I Ching (Book of Changes) in the King Wen order, with Chinese names, pinyin, trigrams and a one-line meaning for each.',
  crumbs: [['Hexagrams', '/hexagrams/']],
  body: `<h1>The 64 hexagrams of the I Ching</h1>
<p class="lead">Six lines, each yin or yang, make 64 hexagrams. They are numbered in the traditional King Wen order, from 1 The Creative to 64 Before Completion. Each is built from two of the <a href="${triPath('qian')}">eight trigrams</a>.</p>
<ul class="hex-list">${HEXAGRAMS.slice(1).map((h) => `<li><a href="${hexPath(h.n)}">${hexSvg(h.n, { w: 36 })}<span><b>${h.n} ${h.name}</b> <span class="zh">${h.zh}</span> <span class="py">${h.py}</span><br><small>${esc(TEXTS[h.n].brief)}</small></span></a></li>`).join('')}</ul>` });

// ---------- trigram pages ----------
for (const tr of TRIGRAMS) {
  const withIt = HEXAGRAMS.slice(1).filter((h) => h.upper === tr.key || h.lower === tr.key);
  page({ path: triPath(tr.key), title: `${tr.nature} ${tr.zh} (${tr.py}) – the I Ching trigram ${tr.sym}`,
    description: `The trigram ${tr.py} ${tr.zh}, ${tr.nature}: ${tr.quality.toLowerCase()}. Family: ${tr.family.toLowerCase()}, direction ${tr.dirLater.toLowerCase()}, ${tr.phase.toLowerCase()} – and the 15 hexagrams that contain it.`,
    crumbs: [['Trigrams', triPath('qian')], [tr.nature, triPath(tr.key)]],
    body: `<article><div class="hex-head">${trigramSvg(tr.key, { w: 90 })}<div><p class="kicker">Trigram</p><h1>${tr.nature} <span class="zh">${tr.zh}</span> <span class="py">${tr.py}</span></h1><p>${tr.quality}</p></div></div>
<p class="lead">${esc(tr.desc)}</p>
<table><tr><th>Image</th><td>${tr.nature} ${tr.natureZh}</td></tr><tr><th>Family</th><td>${tr.family}</td></tr><tr><th>Body</th><td>${tr.body}</td></tr><tr><th>Animal</th><td>${tr.animal}</td></tr>
<tr><th>Direction (Later Heaven)</th><td>${tr.dirLater} · ${tr.season}</td></tr><tr><th>Direction (Earlier Heaven)</th><td>${tr.dirEarlier}</td></tr><tr><th>Five phases</th><td>${tr.phase}</td></tr></table>
<h2>The eight trigrams</h2><p class="tri-nav">${TRIGRAMS.map((t2) => `<a href="${triPath(t2.key)}" ${t2.key === tr.key ? 'class="on"' : ''}>${trigramSvg(t2.key, { w: 24 })}<span>${t2.nature}</span></a>`).join('')}</p>
<h2>Hexagrams with ${tr.nature}</h2>
<ul class="hex-list">${withIt.map((h) => `<li><a href="${hexPath(h.n)}">${hexSvg(h.n, { w: 32 })}<span><b>${h.n} ${h.name}</b> <span class="zh">${h.zh}</span><br><small>${TRIGRAM_BY_KEY[h.upper].nature} over ${TRIGRAM_BY_KEY[h.lower].nature}</small></span></a></li>`).join('')}</ul>
<p>Learn more in the guides <a href="${guidePath('trigrams1')}">Heaven, Earth, Thunder, Wind</a>, <a href="${guidePath('trigrams2')}">Water, Fire, Mountain, Lake</a> and <a href="${guidePath('family')}">the trigram family and the Bagua</a>.</p></article>` });
}

// ---------- guides from the free lessons ----------
free.forEach((l, i) => {
  const next = free[i + 1];
  const title = GUIDE_TITLES[l.id] || l.title;
  page({ path: guidePath(l.id), title: `${title} | I Ching Academy`, description: `${l.summary}. ${strip(l.body).slice(0, 110)}…`,
    crumbs: [['Guides', guidePath('intro')], [l.title, guidePath(l.id)]],
    jsonld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: title, description: l.summary, inLanguage: 'en', dateModified: today,
      author: { '@type': 'Organization', name: 'I Ching Academy' }, publisher: { '@type': 'Organization', name: 'NSH Holding GmbH' }, mainEntityOfPage: SITE + guidePath(l.id) }],
    body: `<article class="guide"><p class="kicker">Guide ${i + 1} of ${free.length} · ${l.level}</p><h1>${esc(title)} <span class="zh">${l.zh}</span></h1>
${siteLinks(l.body)}
<h2>All guides</h2><ol class="guides">${free.map((g) => `<li>${g.id === l.id ? `<b>${esc(GUIDE_TITLES[g.id])}</b>` : `<a href="${guidePath(g.id)}">${esc(GUIDE_TITLES[g.id])}</a>`}</li>`).join('')}</ol>
${next ? `<p class="prevnext"><span></span><a href="${guidePath(next.id)}">Next: ${esc(GUIDE_TITLES[next.id])} ›</a></p>` : `<p>The course continues in the app with ${LESSONS.length - free.length} more lessons: building hexagrams, line positions, changing lines, yarrow stalks, hidden hexagrams, feng shui and Plum Blossom. <a href="/app/#/learn">Continue in the app ›</a></p>`}</article>` });
});

// ---------- landing page ----------
const ORDER = ['qian', 'dui', 'li', 'zhen', 'xun', 'kan', 'gen', 'kun'];
const FAQ = [
  ['What is the I Ching?', 'The I Ching (易經, Book of Changes) is a classic of Chinese philosophy, about 3,000 years old. It describes 64 situations as hexagrams – figures of six yin or yang lines – and is used for reflection and divination.'],
  ['How do I cast a hexagram?', 'The most common way is with three coins: heads counts 3, tails 2. Toss them six times; each total (6, 7, 8 or 9) gives one line, from the bottom up. The app guides you step by step, or casts for you – and also supports yarrow stalks, 16 marbles and Plum Blossom numerology.'],
  ['How should I ask the I Ching a question?', 'Ask an open question about one situation and your own part in it – “What should I keep in mind about …?” rather than “Will I …?”. Ask once, and work with the answer.'],
  ['Coins or yarrow stalks?', 'Both give the same four kinds of line. With yarrow stalks old yang (a changing yang line) is three times as likely as old yin; with coins both are equally likely.'],
  ['Which text should I read?', 'The app marks the main text of every reading, following the traditional rules of Zhu Xi for 0 to 6 changing lines.'],
  ['Is the app free?', 'Yes – lessons 1–7, casting with every method and the core of every reading are free. A one-time Premium purchase unlocks all lessons, the full readings, all 64 hexagram texts, feng shui tools and Plum Blossom. No subscription.'],
  ['Where are my readings stored?', 'Only on your device. There is no account, no tracking and no advertising.'],
];
page({ path: '/', title: 'I Ching Academy – Learn the I Ching (Book of Changes) & Cast Hexagrams',
  description: 'Learn the I Ching step by step: how to ask a good question, cast with coins or yarrow stalks, and read all 64 hexagrams. Lessons, readings, journal, feng shui and Plum Blossom. Free app for iPhone, Android and the web.',
  jsonld: [
    { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'I Ching Academy', applicationCategory: 'EducationalApplication', operatingSystem: 'iOS, Android, Web',
      description: 'Learn and use the I Ching: lessons, casting with coins, yarrow stalks or marbles, readings for all 64 hexagrams, journal, quizzes, feng shui and Plum Blossom.',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, url: SITE + '/', publisher: { '@type': 'Organization', name: 'NSH Holding GmbH' } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
  body: `<section class="hero-home"><div class="big">易經</div><h1>Learn the I Ching – the Book of Changes</h1>
<p class="lead">Ask a clear question, cast your hexagram by hand or in the app, and understand what you threw – step by step, in plain language.</p>
<p><a class="btn" href="/app/">Open I Ching Academy</a></p></section>
<ul class="features">
<li><b>21 lessons</b><br>From yin and yang and the eight trigrams to changing lines, hidden hexagrams, feng shui and Plum Blossom.</li>
<li><b>Cast your way</b><br>Your own coins, yarrow stalks or 16 marbles – guided – or let the app cast. Plum Blossom from the moment or from numbers.</li>
<li><b>Clear readings</b><br>Primary and relating hexagram, the main text marked by the traditional rules, notes in your journal.</li>
<li><b>Ask well</b><br>A question coach that explains why open questions about your own part work best.</li>
<li><b>Feng shui</b><br>Your Kua number and good directions, the Bagua map of your home, the Lo Shu square.</li>
<li><b>Private</b><br>Offline, no account, no tracking, no ads. One-time Premium, no subscription.</li></ul>
<h2>Start here</h2>
<ol>${free.map((l) => `<li><a href="${guidePath(l.id)}">${esc(GUIDE_TITLES[l.id])}</a></li>`).join('')}</ol>
<h2>The 64 hexagrams</h2>
<p>Rows: upper trigram · columns: lower trigram. <a href="/hexagrams/">All 64 with their meanings ›</a></p>
<div class="grid64">${ORDER.map((u) => ORDER.map((lw) => { const h = HEXAGRAMS.find((x) => x && x.upper === u && x.lower === lw);
  return `<a href="${hexPath(h.n)}" title="${h.n} ${esc(h.name)}">${hexSvg(h.n, { w: 26 })}<span>${h.n}</span></a>`; }).join('')).join('')}</div>
<h2>The eight trigrams</h2><p class="tri-nav">${TRIGRAMS.map((t2) => `<a href="${triPath(t2.key)}">${trigramSvg(t2.key, { w: 24 })}<span>${t2.nature} ${t2.zh}</span></a>`).join('')}</p>
<h2>Frequently asked questions</h2>
${FAQ.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}
<h2>Support</h2><p>Questions, bug reports or ideas: <a href="mailto:${SUPPORT}">${SUPPORT}</a>. Published by NSH Holding GmbH · <a href="/impressum.html">Impressum / legal notice</a> · <a href="/privacy.html">Privacy policy</a> (<a href="/datenschutz.html">Deutsch</a>)</p>` });

// ---------- sitemap & robots ----------
const all = [...urls, '/app/', '/privacy.html', '/datenschutz.html', '/impressum.html'];
fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${all.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`SEO pages: ${urls.length} pages + sitemap (${all.length} URLs)`);
