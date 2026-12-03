# I Ching Academy – Android & iPhone app

An offline app for Android and iPhone for learning the **I Ching (易經, Book of Changes)**. It is the sister app of
[BaZi Academy](https://github.com/NikStHav/bazi-academy) and uses the same stack, structure and release process.

## Features

- **Learn**: 21 lessons with interactive pictures and a short quiz each, from the basics to deeper reading:
  what the I Ching is, how to ask a good question (five principles and the reasoning behind them), casting your
  first hexagram by hand, yin and yang lines, the eight trigrams, the trigram family and the Earlier/Later Heaven
  arrangements, building hexagrams, the King Wen sequence and its pairs, Judgment and Image, the six line positions,
  casting with coins, the yarrow-stalk method, changing lines and the relating hexagram, nuclear/inverse/opposite
  hexagrams, the twelve sovereign hexagrams, a step-by-step reading method, and "I Ching in everyday life": the
  Lo Shu square, the Kua number and Eight Mansions, the Bagua map of the home, and Plum Blossom numerology.
- **Cast**: three coins (animated), yarrow stalks (a real simulation of the 49-stalk method, round by round) or
  "enter my own" for people who cast with physical coins or stalks. An optional question is saved with the reading.
- **Reading**: primary and relating hexagram with the changing lines marked, the main text picked with
  Zhu Xi's rules for 0–6 changing lines, all Judgment, Image and line texts, the nuclear hexagram, notes, share.
- **Hexagrams**: all 64 as an 8 × 8 trigram grid or a list, with search by number, name, pinyin or keyword.
  Each hexagram page has its keywords, a one-line summary, Judgment, Image, the six lines (tap one for its position:
  correct place, centre, correspondence) and its related hexagrams (pair partner, inverse, opposite, nuclear).
- **Quiz**: endless, generated questions in 5 categories plus a mixed mode, with best scores.
- **Feng shui & numbers** (Premium): Kua number from the date of birth (solar year from Li Chun, calculated
  astronomically) with East/West group and the eight directions, derived by changing the lines of your trigram; the
  Bagua map of the home (compass method, South or North at top) with your good directions marked; the Lo Shu square
  and the Lo Shu birth grid (marked as a modern numerology practice).
- **Plum Blossom** (Premium): cast from this moment (Chinese lunar date and double hour, Shao Yong's time method) or
  from two numbers, with the Body/Use five-phase judgment on the reading.
- **Journal**: every reading with its question, date and your notes.
- **Hexagram of the day** on the Learn screen (the same for everyone on a given day – a study prompt, not a reading).
- **Backup**: export/import readings and progress as a JSON file (Settings).
- Fully offline, no tracking, light and dark mode, three text sizes.
- **Premium** (one-time in-app purchase, product ID `iching_premium`, about €4.99; set in `www/js/premium.js`):
  - **Free:** lessons 1–7, casting with every method, the summary, Judgment and main line of every reading,
    all 64 hexagrams with name, trigrams, summary and Judgment, the Trigrams and Names quizzes, a journal of 10 readings.
  - **Premium:** lessons 8–21, feng shui & numbers, Plum Blossom, the full reading (Image, all changing lines, relating and nuclear hexagram), the
    Image, line texts and related hexagrams of all 64 hexagrams, all quiz categories, an unlimited journal and backup.
  - StoreKit 2 / Google Play Billing via `@capgo/native-purchases`, no server. The CI debug APK has Premium unlocked
    (`TEST_BUILD`); in a desktop browser "Unlock Premium" simulates the purchase (reset with `localStorage.clear()`).
  - Store setup: create the non-consumable product `iching_premium` in Play Console and App Store Connect, as in the
    in-app purchase sections of BaZi Academy's `PLAY_STORE.md` and `APP_STORE.md`.
- **Language:** English for now. The i18n layer is the same as BaZi Academy's (`t('…')` in `www/js/i18n.js`), so
  German and Spanish can be added the same way.

### About the texts

The hexagram texts (`www/js/texts-1.js` … `texts-4.js`) are plain-language renderings written for this app, based on
the traditional meanings of the Zhou Yi and its commentaries. They are deliberately **not** a copy of any modern
translation (the Wilhelm/Baynes English edition is still under copyright). There is no external proofreader: the texts
are checked with tests, two sources per meaning, disagreements between traditions shown openly, an "About the sources"
page and a wording check list. See **[CONTENT_REVIEW.md](CONTENT_REVIEW.md)**.

## Tech

Plain HTML/CSS/JavaScript (ES modules, no build step) in `www/`, wrapped as native Android and iOS apps with
[Capacitor 8](https://capacitorjs.com).

```
www/js/data.js       the 8 trigrams and 64 hexagrams (King Wen order), line positions, sovereign hexagrams
www/js/iching.js     engine: casting (coins, yarrow), changing lines, relating/nuclear/inverse/opposite, reading rules
www/js/texts*.js     Judgment, Image, line texts, keywords and summaries for all 64 hexagrams
www/js/lessons.js    course content and lesson quizzes
www/js/quiz.js       quiz question generators
www/js/figures.js    SVG drawings of lines, trigrams and hexagrams
www/js/diagrams.js   interactive lesson pictures (Bagua circles, builder, coins, …)
www/js/fengshui.js   Kua number, Eight Mansions, Lo Shu, Bagua map areas, Lo Shu birth grid
www/js/plum.js       Plum Blossom (time and number methods, Body/Use)
www/js/astro.js      sun position, solar terms, new moons and lunar date (from BaZi Academy)
www/js/backup.js     export/import
www/js/app.js        UI and router
test/                node:test unit tests + a Playwright smoke test of every screen
android/ ios/        Capacitor native projects (app ID app.ichingacademy)
resources/           icon and splash sources (www/img/icon.svg → npm run assets)
docs/                support page, privacy policy (EN/DE) and Impressum for GitHub Pages
```

## Develop

```bash
npm install
npm test             # engine, texts, lessons and quiz tests
npm run smoke        # every screen and a full cast with each method, in a simulated Android/iOS WebView
npm run serve        # open http://localhost:8080 in a browser (use the phone emulation in devtools)
```

## Build for Android

You need Android Studio (or the Android SDK) and JDK 21.

```bash
npm run sync                       # copy www/ into the Android and iOS projects
npx cap open android               # open in Android Studio, run it on a device or emulator
npm run build:apk                  # debug APK -> android/app/build/outputs/apk/debug/
npm run build:aab                  # signed release bundle (signing as in BaZi Academy's PLAY_STORE.md)
```

## Build for iPhone

You need a Mac with Xcode, or use the GitHub workflow `.github/workflows/ios.yml`, which runs on a cloud Mac.

```bash
npx cap sync ios
npx cap open ios                   # opens Xcode: pick your team under Signing & Capabilities, then run
```

## CI

Same as BaZi Academy: `.github/workflows/android.yml` runs the tests and the smoke test, builds a debug APK on every
push, and a signed `.aab` once the secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`,
`ANDROID_KEY_ALIAS` and `ANDROID_KEY_PASSWORD` are set. `.github/workflows/ios.yml` builds for the simulator and
uploads to TestFlight once `APPSTORE_API_PRIVATE_KEY`, `APPSTORE_API_KEY_ID`, `APPSTORE_API_ISSUER_ID` and
`APPLE_TEAM_ID` are set. The publishing steps are the ones in BaZi Academy's `PLAY_STORE.md` and `APP_STORE.md`
(use the app ID `app.ichingacademy` and the product ID `iching_premium`).

## Website (web version)

`npm run build:web` builds `dist/site/`: the pages from `docs/` at the root and the web app under `app/`, with a
service worker so it works offline. Publish with Settings → Pages → Source **GitHub Actions**, then run the workflow
*I Ching Academy (Website)*. Before publishing, `node tools/check-release.cjs` must pass.

## Search engines (SEO)

`tools/build-seo.mjs` runs as part of `npm run build:web` and generates, from the app's own data:
the landing page, `/hexagrams/`, one page per hexagram (`/hexagram/24-return/`), one per trigram (`/trigram/kan/`),
the 7 free lessons as guides (`/guide/…`), `sitemap.xml` and `robots.txt`, with titles, descriptions, canonical URLs,
share previews (`docs/og.png`) and structured data (app, FAQ, articles, breadcrumbs). The pages only show free content
(summary, keywords, trigrams, Judgment); `test/seo.test.mjs` fails if an Image or line text ever appears there.
After the domain is live: add it to Google Search Console (DNS TXT record) and submit `https://ichingacademy.app/sitemap.xml`.
App store texts (name, subtitle, keywords, description) are in `STORE_LISTING.md`.

## Store listing (draft)

- **Name:** I Ching Academy – Book of Changes
- **Short description (80 chars):** Learn the I Ching: trigrams, all 64 hexagrams, casting, readings and quizzes.
- **Description:**
  Learn the I Ching (易經), the 3,000-year-old Book of Changes, step by step – and use it.
  • 17 lessons with interactive pictures: how to ask a good question, casting by hand, yin and yang, the eight trigrams, the Bagua, the 64 hexagrams, line
  positions, changing lines and hidden hexagrams
  • Cast a hexagram with three coins or the classic yarrow-stalk method – or enter your own cast
  • Clear readings: the app shows which text matters most, following the traditional rules
  • All 64 hexagrams with plain-language Judgment, Image and line texts
  • A journal for your questions and notes
  • Endless quizzes to practise
  • Free to try – unlock everything once with Premium, no subscription
  • Offline, no account, no tracking

## Open points

- Support email: `www/js/publisher.js` and `docs/*.html` use `support@baziacademy.app` until an I Ching Academy
  address exists.
- Check the hexagram texts as in [CONTENT_REVIEW.md](CONTENT_REVIEW.md); translate the app into German and Spanish.
