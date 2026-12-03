# Content review – how I Ching Academy's content is checked

There is no external proofreader for the hexagram texts. They are checked in four ways instead. The same approach is
used in [BaZi Academy](https://github.com/NikStHav/bazi-academy) and
[Feng Shui Academy](https://github.com/NikStHav/feng-shui-academy).

## 1. The engine is checked by tests

The trigrams, the King Wen order, casting, changing lines, relating/nuclear/inverse/opposite hexagrams, Zhu Xi's
reading rules, the Kua number and Plum Blossom follow fixed rules and are tested in `test/iching.test.mjs`,
`test/fengshui.test.mjs` and `test/quiz.test.mjs`. To do:

- [ ] Check the 64 hexagram structures (lines, trigrams, King Wen number, names) against a second published table in
      a test, so the data can't drift.
- [ ] A test that the yarrow simulation gives the classical probabilities (old yin 1/16, young yang 5/16, young yin
      7/16, old yang 3/16) over many casts, and the coins 1/8, 3/8, 3/8, 1/8.
- [ ] Kua numbers for a table of published examples, including births on the day of Li Chun.

## 2. Two sources for every claim

`SOURCES.md` (to be written) lists, for each hexagram and lesson, the sources for its meaning, at least two each.
The texts stay plain-language renderings written for the app, not copies of a modern translation. Candidates to
confirm while writing the list:

- the Zhou Yi with the Ten Wings (十翼): the Tuan and Xiang commentaries for Judgment and Image
- Zhu Xi's *Zhouyi benyi* (周易本義) and Cheng Yi's *Yichuan* (伊川易傳) for the line texts
- Shao Yong's *Meihua yishu* (梅花易數) for Plum Blossom, *Bazhai mingjing* (八宅明鏡) for the Kua and Eight Mansions
- James Legge's translation (1882, public domain) as a free English cross-check, plus one or two modern editions
  for comparison only (not to copy from)

Order of work: the summaries and Judgments of all 64 (free, read most), then Image and line texts, then lessons 8–21.

## 3. Disagreements are shown, not hidden

Where traditions differ, the app gives the main views and says which one it uses. To check that the lessons and
readings say it clearly:

- [ ] which text to read for 0–6 changing lines: Zhu Xi's rules are used; mention that other rules exist
- [ ] the line texts where translations differ strongly (e.g. hexagrams 1, 2 and the "use" texts 用九/用六)
- [ ] the Kua formula for births in January and early February, and the 5 rule (2 for men, 8 for women)
- [ ] the Lo Shu birth grid is a modern numerology practice (already marked)
- [ ] the Bagua map: compass method used; mention the "front door" (BTB) method and why it is not used

## 4. The public is the proofreader

- [ ] A **"Report an error"** link on every hexagram page, every lesson and every reading: an email to the support
      address with the hexagram, line or lesson and the app version filled in (built like `supportMailto()` in
      `www/js/app.js`).
- [ ] Reports go into `docs/errata.md` (date, where, what, fixed in version). Fix in the next version.
- [ ] Ask for corrections on the website ("Found something wrong? Tell us.").

## Wording check list

Every hexagram text and lesson is checked against this list before a release:

- No predictions as facts: "the Judgment advises…", "this line points to…", not "you will…".
- No health, money, legal or relationship advice; a reading is for reflection, not a decision made for the user.
- No fear: difficult hexagrams and lines are described with what they advise, not as threats.
- Modern additions are marked as modern.
- The note in the app and store text stays: traditional knowledge for learning and reflection, not a guarantee and
  not a replacement for a doctor or an adviser.
- German and Spanish, once added, are checked against the same list.

## Optional, later

If someone who knows the I Ching well turns up, a paid one-off check of the line texts. It is not a requirement for
the store release.
