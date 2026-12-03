# Content review – how I Ching Academy's content is checked

There is no external proofreader for the hexagram texts. They are checked in four ways instead, none of which depends on outside opinions. The same approach is
used in [BaZi Academy](https://github.com/NikStHav/bazi-academy) and
[Feng Shui Academy](https://github.com/NikStHav/feng-shui-academy).

## 1. The engine is checked by tests

The trigrams, the King Wen order, casting, changing lines, relating/nuclear/inverse/opposite hexagrams, Zhu Xi's
reading rules, the Kua number and Plum Blossom follow fixed rules and are tested in `test/iching.test.mjs`,
`test/fengshui.test.mjs` and `test/quiz.test.mjs`. To do:

- [ ] Check the 64 hexagram structures (lines, trigrams, King Wen number, names) against a second published table in
      a test, so the data can't drift.
- [x] A test that the yarrow simulation gives the classical probabilities (old yin 1/16, young yang 5/16, young yin
      7/16, old yang 3/16) over many casts, and the coins 1/8, 3/8, 3/8, 1/8 (`test/iching.test.mjs`; a real random
      split of the stalks gives these only approximately, so the yarrow tolerance is ±3 %).
- [x] Kua numbers for a table of published examples, including births before and on the day of Li Chun
      (`test/fengshui.test.mjs`; the Eight Mansions are also checked against the classic table for every Kua number).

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

### Wording review (done 3 Dec 2026)

All 64 hexagrams were read through once: every line text still close to the Wilhelm/Baynes English edition was
rewritten in the app's own words (most of 17–44, several in 1–16 and 49–64, and the Judgments of 4, 20, 35, 43, 44),
obscure lines were made clearer for beginners (e.g. 12.5, 14.4, 20.3/20.5), and the traditional meaning of each line
was kept. The two-source check per hexagram (`SOURCES.md`) is still to do.

## 3. Disagreements are shown, not hidden

Where traditions differ, the app gives the main views and says which one it uses. To check that the lessons and
readings say it clearly:

- [ ] which text to read for 0–6 changing lines: Zhu Xi's rules are used; mention that other rules exist
- [ ] the line texts where translations differ strongly (e.g. hexagrams 1, 2 and the "use" texts 用九/用六)
- [ ] the Kua formula for births in January and early February, and the 5 rule (2 for men, 8 for women)
- [ ] the Lo Shu birth grid is a modern numerology practice (already marked)
- [ ] the Bagua map: compass method used; mention the "front door" (BTB) method and why it is not used

## 4. Say which school, up front – and keep emails to a minimum

Other practitioners will often disagree because they follow another lineage, not because the app is wrong. So the
app answers that question before anyone writes:

- [ ] An **"About the sources"** page (Learn → About this course, and on the website): which school the app follows, the sources from `SOURCES.md`, and one
      sentence: "Other lineages teach some points differently; the lessons name the main differences."
- [ ] Each disputed point (§3) says in the lesson itself which view the app uses and that others exist.
- There is **no "Report an error" link** and no call for corrections. The support address stays where it is (the
  stores require one).
- An email is acted on only if it shows a **factual error**: a typo, a wrong character or pinyin, a wrong number, a
  calculation that differs from a published table. Those are fixed in the next version, collected in batches.
- Everything else (another lineage, a personal view) gets the standard reply below, or none.

Standard reply (EN): *Thank you for writing. The app follows the Zhou Yi with Zhu Xi's reading rules; its sources are listed under "About the
sources". Other lineages teach some points differently, and the app names the main differences. We correct factual
errors, but we don't change the school the app follows.*

Standard reply (DE): *Danke für Ihre Nachricht. Die App folgt dem Zhou Yi mit den Leseregeln von Zhu Xi; ihre Quellen stehen unter „Über die
Quellen". Andere Linien lehren manche Punkte anders, die App nennt die wichtigsten Unterschiede. Sachliche Fehler
korrigieren wir, die Schule, der die App folgt, ändern wir nicht.*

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
