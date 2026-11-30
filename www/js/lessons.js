// Course content. Each lesson has a body (HTML; <div data-diagram="…"> is replaced by an interactive picture)
// and a short quiz: { q, opts, a (index of the right option), ex (explanation) }.
export const LESSONS = [
  { id: 'intro', level: 'Foundations', zh: '易經', title: 'What is the I Ching?', summary: 'The Book of Changes: origins, structure and how it is used',
    body: `<p>The <b>I Ching</b> (易經, <i>Yì Jīng</i>, “Book of Changes”) is one of the oldest books in the world. Its core, the <b>Zhou Yi</b> (周易, “Changes of Zhou”), was put together around 1000–750 BCE in China, from older practices of divination.</p>
<p>The book is built on a simple idea: <b>everything is constantly changing</b>, and change follows patterns. Those patterns are written in lines – a solid line for yang, a broken line for yin. Six lines stacked together form a <b>hexagram</b> (卦, <i>guà</i>), and there are exactly <b>64</b> of them.</p>
<div data-diagram="hex-sample"></div>
<h3>What is in the book?</h3>
<ul><li>For each of the 64 hexagrams: a name, a short <b>Judgment</b> (卦辭) and six <b>line texts</b> (爻辭), one for each line.</li>
<li>Later commentaries called the <b>Ten Wings</b> (十翼), traditionally linked to Confucius. They add the <b>Image</b> (象) – a picture built from the two trigrams – and much of the philosophy.</li></ul>
<h3>How is it used?</h3>
<p>Traditionally you ask a question, then <b>cast</b> a hexagram with coins or yarrow stalks. The texts are read as a mirror for the situation: not as a fixed prediction, but as a description of the forces at work and the attitude that fits them.</p>
<p class="tip">This app teaches the I Ching step by step. In the next two lessons you learn how to ask a good question and then cast your first hexagram yourself – with coins, stalks or marbles – and the app explains what you threw. Then come the building blocks: lines → trigrams → hexagrams → reading.</p>
<p class="note">The I Ching is a classic of Chinese philosophy and culture. Use it for reflection – it is no substitute for professional advice.</p>`,
    quiz: [
      { q: 'How many hexagrams are there in the I Ching?', opts: ['8', '24', '64', '384'], a: 2, ex: 'Six lines, each yin or yang: 2⁶ = 64 hexagrams.' },
      { q: 'What does “Yì” (易) in Yì Jīng mean?', opts: ['Heaven', 'Change', 'Number', 'Fortune'], a: 1, ex: 'Yì means change – the I Ching is the Book of Changes.' },
      { q: 'Which part was added later by the commentaries (the Ten Wings)?', opts: ['The hexagram names', 'The line texts', 'The Image', 'The Judgments'], a: 2, ex: 'The Image (象) comes from the Ten Wings commentaries.' },
    ] },

  { id: 'asking', level: 'Foundations', zh: '問', title: 'How to ask a good question', summary: 'Five principles – and why they work',
    body: `<p>Before you cast, you ask. The question is not a formality: <b>the hexagram you receive is read as an answer to exactly the question you asked.</b> A clear question gives you a clear mirror; a vague or confused question gives you a picture you can read any way you like.</p>
<p>The idea is very old. In ancient China a diviner first spoke a formal <b>charge</b> (命辭) – a precise statement of the matter – before the oracle was consulted. Today the same care helps you, for a simple reason: the texts only make sense when you know what they are answering.</p>
<h3>What the I Ching can – and cannot – answer</h3>
<p>Look at how the texts speak: “perseverance brings good fortune”, “going on brings misfortune”, “no blame”, “it helps to see the great person”. They describe <b>the forces at work in a situation and the attitude that fits them</b> – and their outcomes almost always depend on how you act. So the I Ching answers <b>how</b> and <b>what</b> questions well, and <b>whether</b> and <b>when</b> questions badly.</p>
<h3>Five principles</h3>
<ol class="how-to">
<li><b>Ask an open question.</b> “What should I keep in mind about the new job?” rather than “Will I get the job?”<br><span class="why">Why: a hexagram is a rich picture with six lines and two trigrams. A yes/no question squeezes that picture into one bit of information – and in practice you will read whichever “yes” or “no” you were hoping for.</span></li>
<li><b>Make yourself the subject.</b> “How can I best approach the talk with my father?” rather than “What does my father think of me?”<br><span class="why">Why: the advice of the texts – especially the Image, “so the noble one …” – is advice for the person who asks. You can change your own actions; you cannot change someone else’s mind by reading about it.</span></li>
<li><b>One situation per question.</b> If you are choosing between two paths, cast twice: “What happens if I take the offer?” and, separately, “What happens if I stay?”<br><span class="why">Why: one hexagram describes one situation. If a question holds two options, you cannot tell which one the answer is about.</span></li>
<li><b>Be specific and sincere.</b> Name the real situation, the people involved and, if it matters, a time frame (“in the next three months”). Ask what you really want to know, not what sounds good.<br><span class="why">Why: a vague question gets a vague answer. And the I Ching values sincerity above all – hexagram <a href="#/hex/61">61 Inner Truth</a> is about it. An honest question opens you to an honest answer.</span></li>
<li><b>Ask once, then work with the answer.</b> Don’t cast again because you don’t like what you received.<br><span class="why">Why: hexagram <a href="#/hex/4">4 Youthful Folly</a> says it directly: the first question gets an answer; asking again and again gets none. If you keep asking until you like the answer, you are no longer asking – you are looking for permission. Come back to the same question only when the situation has really changed.</span></li></ol>
<h3>Questions that work well</h3>
<ul><li>What should I keep in mind about …?</li><li>How can I best approach …?</li><li>What is the nature of the situation with …?</li>
<li>What happens if I …? <span class="small muted">(one option per cast)</span></li><li>What attitude helps me with …?</li><li>What can I learn from …?</li></ul>
<h3>Before and after</h3>
<div class="table-wrap"><table><tr><th>Instead of …</th><th>ask …</th><th>because …</th></tr>
<tr><td>Will I get the job?</td><td>What should I keep in mind as I apply for this job?</td><td>open, and about your part</td></tr>
<tr><td>Should I move to Berlin or stay?</td><td>Two casts: “What happens if I move to Berlin?” – “What happens if I stay?”</td><td>one option per hexagram</td></tr>
<tr><td>Does she love me?</td><td>How can I best nurture my relationship with her?</td><td>you can act on your own part</td></tr>
<tr><td>When will things get better?</td><td>What helps me through this difficult time?</td><td>the I Ching speaks of how, not when</td></tr>
<tr><td>What about my life?</td><td>What is the most important thing for me to focus on this year?</td><td>specific enough to recognise in the answer</td></tr></table></div>
<h3>Try it</h3>
<p>Type a question and the app checks it against these principles – the same check appears on the Cast screen.</p>
<div data-diagram="question-check"></div>
<h3>When not to ask</h3>
<ul><li><b>When you are very upset.</b> Wait until you are calm – a question asked in panic tends to be answered with your panic.</li>
<li><b>To test the book</b>, or about trivial things you could simply decide.</li>
<li><b>Instead of professional advice.</b> For health, legal or money decisions, use the I Ching to reflect on your attitude – alongside a doctor, lawyer or adviser, never instead of them.</li></ul>
<p class="tip">Write your question down before you cast and keep it with the result – the app does this for you. Weeks later you can see how the answer related to what you asked, which is how you learn to read.</p>`,
    quiz: [
      { q: 'Which question follows the principles best?', opts: ['Will I pass the exam?', 'What should I keep in mind as I prepare for the exam?', 'When will I pass the exam?', 'Should I study or go travelling?'], a: 1, ex: 'Open, specific and about your own part.' },
      { q: 'You are choosing between two job offers. What do you do?', opts: ['Ask “Job A or job B?” once', 'Cast once for each offer', 'Cast until both answers agree', 'Ask about the boss’s opinion'], a: 1, ex: 'One hexagram describes one situation – one cast per option.' },
      { q: 'Why ask about your own part rather than what someone else thinks?', opts: ['The I Ching cannot read names', 'The advice in the texts is for the person who acts – and you can only change your own actions', 'It is impolite to ask about others', 'Questions about others need yarrow stalks'], a: 1, ex: 'The Image tells the noble one – you – how to act.' },
      { q: 'You don’t like the answer. What does hexagram 4 advise?', opts: ['Cast again until it improves', 'Ask the first question once and work with the answer', 'Switch from coins to stalks', 'Ask a friend to cast'], a: 1, ex: 'The first question gets an answer; asking again and again gets none.' },
    ] },

  { id: 'firstcast', level: 'Foundations', zh: '起卦', title: 'Cast your first hexagram by hand', summary: 'Three coins, a question and a piece of paper – step by step',
    body: `<p>The best way to learn the I Ching is to use it. In this lesson you cast a real hexagram with your own hands. The app then turns what you threw into a reading, and the following lessons explain step by step what you see.</p>
<h3>What you need</h3>
<ul><li><b>Three coins</b> of the same kind – any coins work. Traditionally Chinese coins with a square hole are used.</li>
<li>A <b>piece of paper and a pen</b> to note each line.</li>
<li>A quiet moment and a <b>question</b>.</li></ul>
<p class="note">Other traditional tools: <b>50 yarrow stalks</b> (or wooden skewers) for the oldest method, or <b>16 marbles</b> in four colours. The app guides you through both too – see the lessons “The yarrow stalk method” and “Casting with three coins”.</p>
<h3>Step by step</h3>
<ol class="how-to">
<li><b>Settle.</b> Sit down, breathe calmly for a minute and let everyday thoughts go.</li>
<li><b>Ask.</b> Write your question down – open, about one situation and about your own part (see the lesson <a href="#/lesson/asking">How to ask a good question</a>).</li>
<li><b>Choose heads and tails.</b> Decide which side of your coins counts as heads (yang, worth <b>3</b>) and which as tails (yin, worth <b>2</b>). Keep it the same for the whole cast.</li>
<li><b>Toss all three coins</b> while you keep the question in mind, and add up the values: the total is always 6, 7, 8 or 9.</li>
<li><b>Draw the line</b> on your paper: 7 or 9 is a solid line ━━━, 6 or 8 a broken line ━ ━. Mark 9 with ○ and 6 with × – these are <b>changing lines</b>.</li>
<li><b>Repeat five more times.</b> Each new line goes <b>above</b> the previous one: the first toss is the bottom line, the sixth toss the top line.</li>
<li><b>Enter it in the app</b> – or enter each toss as you go. The app shows your hexagram, tells you which text matters most and gives the reading.</li></ol>
<div data-diagram="coins"></div>
<h3>Example notes</h3>
<p>Six tosses, written from the bottom up – the paper is read upwards, just like the hexagram:</p>
<div class="paper">6th toss  3+2+2 = 7  ━━━
5th toss  2+2+2 = 6  ━ ━ ×
4th toss  3+3+2 = 8  ━ ━
3rd toss  3+3+2 = 8  ━ ━
2nd toss  3+3+3 = 9  ━━━ ○
1st toss  3+2+2 = 7  ━━━</div>
<p>This is hexagram <a href="#/hex/41">41 Decrease</a> with changing lines 2 and 5, which turns into <a href="#/hex/42">42 Increase</a>.</p>
<p><a class="btn block" href="#/cast/self-coins">✋ Cast now with your own coins</a></p>
<p class="tip">Don’t worry if you don’t understand the reading yet. Keep it in your journal – after the next lessons you will read it with new eyes.</p>`,
    quiz: [
      { q: 'Heads counts 3 and tails 2. What is 3 + 3 + 2?', opts: ['7 – young yang', '8 – young yin', '9 – old yang', '6 – old yin'], a: 1, ex: '3 + 3 + 2 = 8: a broken line that does not change.' },
      { q: 'Where does the line from your first toss go?', opts: ['At the top', 'At the bottom', 'In the middle', 'Anywhere'], a: 1, ex: 'The first toss is line 1, the bottom line. Each new line goes on top.' },
      { q: 'Which totals give changing lines?', opts: ['7 and 8', '6 and 9', '6 and 7', 'Only 9'], a: 1, ex: '6 (old yin, ×) and 9 (old yang, ○) change into their opposites.' },
    ] },

  { id: 'lines', level: 'Foundations', zh: '陰陽', title: 'Yin and yang lines', summary: 'The two kinds of line and how to read them from the bottom up',
    body: `<p>Everything in the I Ching is built from just two kinds of line:</p>
<div data-diagram="yin-yang"></div>
<ul><li><b>Yang</b> (陽) – a solid line ━━━: firm, active, bright, creative, moving outward.</li>
<li><b>Yin</b> (陰) – a broken line ━ ━: soft, receptive, dark, nourishing, moving inward.</li></ul>
<p>Yin and yang are not “bad” and “good”. They need each other, and each turns into the other at its extreme – like day into night and night into day.</p>
<h3>Reading from the bottom up</h3>
<p>Lines are <b>always counted from the bottom</b>. Line 1 is at the bottom, line 6 at the top. A hexagram grows like a plant: from the ground upwards. The bottom line is the beginning of a situation, the top line its end.</p>
<div data-diagram="line-numbers"></div>
<p class="tip">Tap a line in the picture to switch it between yin and yang and watch the hexagram change.</p>`,
    quiz: [
      { q: 'What does a solid line stand for?', opts: ['Yin', 'Yang', 'Change', 'Earth'], a: 1, ex: 'Solid = yang, broken = yin.' },
      { q: 'Where is line 1 of a hexagram?', opts: ['At the top', 'In the middle', 'At the bottom', 'It depends'], a: 2, ex: 'Lines are always counted from the bottom up.' },
      { q: 'Which quality belongs to yin?', opts: ['Active', 'Receptive', 'Bright', 'Hard'], a: 1, ex: 'Yin is soft, receptive and yielding.' },
    ] },

  { id: 'trigrams1', level: 'Foundations', zh: '八卦', title: 'The eight trigrams (1): Heaven, Earth, Thunder, Wind', summary: 'Three lines make a trigram – the first four',
    body: `<p>Three lines stacked together make a <b>trigram</b> (卦 or 八卦, <i>bāguà</i>, “eight trigrams”). With two kinds of line there are 2³ = <b>8</b> trigrams. Each is an image from nature with a set of qualities.</p>
<div data-diagram="trigrams:qian,kun,zhen,xun"></div>
<ul><li><b>☰ Qián 乾 – Heaven.</b> Three yang lines: pure strength and initiative.</li>
<li><b>☷ Kūn 坤 – Earth.</b> Three yin lines: receptive, carrying, nourishing.</li>
<li><b>☳ Zhèn 震 – Thunder.</b> A yang line at the bottom bursts up under two yin lines: sudden movement, awakening.</li>
<li><b>☴ Xùn 巽 – Wind / Wood.</b> A yin line at the bottom under two yang lines: gentle, penetrating, persistent.</li></ul>
<p class="tip">The key to a trigram is often its “odd one out”: in Thunder the single yang line at the bottom pushes upward; in Wind the single yin line at the bottom works its way in quietly.</p>`,
    quiz: [
      { q: 'Which trigram has three solid lines?', opts: ['Kūn – Earth', 'Qián – Heaven', 'Zhèn – Thunder', 'Xùn – Wind'], a: 1, ex: '☰ Qián, Heaven, is pure yang.' },
      { q: 'Thunder ☳ has its yang line …', opts: ['at the top', 'in the middle', 'at the bottom', 'nowhere'], a: 2, ex: 'Thunder: one yang line pushes up from below.' },
      { q: 'Which quality fits Wind ☴?', opts: ['Gentle and penetrating', 'Still and resting', 'Dangerous', 'Clinging'], a: 0, ex: 'Wind gets in everywhere through gentle persistence.' },
    ] },

  { id: 'trigrams2', level: 'Foundations', zh: '八卦', title: 'The eight trigrams (2): Water, Fire, Mountain, Lake', summary: 'The other four trigrams',
    body: `<div data-diagram="trigrams:kan,li,gen,dui"></div>
<ul><li><b>☵ Kǎn 坎 – Water.</b> A yang line caught between two yin lines, like water in a ravine: danger, depth, flowing on.</li>
<li><b>☲ Lí 離 – Fire.</b> A yin line held between two yang lines, hollow like a flame: light, clarity, clinging.</li>
<li><b>☶ Gèn 艮 – Mountain.</b> A yang line on top of two yin lines: it goes no further – stillness, boundaries.</li>
<li><b>☱ Duì 兌 – Lake.</b> A yin line on top of two yang lines: soft on the surface, firm below – joy, openness, exchange.</li></ul>
<p>Notice the pairs: Water and Fire are exact opposites (every line changed), and so are Mountain and Lake, Thunder and Wind, Heaven and Earth.</p>
<div data-diagram="trigram-table"></div>`,
    quiz: [
      { q: 'Which trigram is “a yin line between two yang lines”?', opts: ['Water ☵', 'Fire ☲', 'Lake ☱', 'Mountain ☶'], a: 1, ex: 'Fire ☲ is hollow in the middle like a flame.' },
      { q: 'What is the opposite (every line changed) of Mountain ☶?', opts: ['Thunder ☳', 'Lake ☱', 'Earth ☷', 'Water ☵'], a: 1, ex: 'Mountain ☶ (yin, yin, yang) becomes Lake ☱ (yang, yang, yin).' },
      { q: 'Which trigram stands for danger and depth?', opts: ['Kǎn – Water', 'Duì – Lake', 'Lí – Fire', 'Gèn – Mountain'], a: 0, ex: 'Water ☵: the strong line is caught in a ravine.' },
    ] },

  { id: 'family', level: 'Foundations', zh: '先天後天', title: 'The trigram family and the two arrangements', summary: 'Father, mother, three sons, three daughters – and the Bagua circle',
    body: `<p>The trigrams form a family. Heaven ☰ is the father and Earth ☷ the mother. The children are named after their single “odd” line: where it sits shows their age – bottom = eldest, middle = middle, top = youngest.</p>
<table><tr><th>Sons (one yang line)</th><th>Daughters (one yin line)</th></tr>
<tr><td>☳ Thunder – eldest son</td><td>☴ Wind – eldest daughter</td></tr>
<tr><td>☵ Water – middle son</td><td>☲ Fire – middle daughter</td></tr>
<tr><td>☶ Mountain – youngest son</td><td>☱ Lake – youngest daughter</td></tr></table>
<h3>Two circles: Earlier and Later Heaven</h3>
<p>The trigrams are arranged in a circle – the <b>Bagua</b> – in two classic ways (South is at the top, as on old Chinese maps):</p>
<div data-diagram="bagua"></div>
<ul><li><b>Earlier Heaven</b> (先天, attributed to Fu Xi): opposites face each other – Heaven opposite Earth, Fire opposite Water. A picture of ideal balance.</li>
<li><b>Later Heaven</b> (後天, attributed to King Wen): the trigrams follow the cycle of the seasons and directions – Thunder in the east (spring), Fire in the south (summer), Lake in the west (autumn), Water in the north (winter). A picture of the world in motion; it is also the arrangement used in feng shui.</li></ul>`,
    quiz: [
      { q: 'Which trigram is the youngest daughter?', opts: ['Wind ☴', 'Fire ☲', 'Lake ☱', 'Earth ☷'], a: 2, ex: 'Lake ☱: the single yin line sits at the top – youngest.' },
      { q: 'In the Later Heaven arrangement, which trigram is in the South?', opts: ['Heaven', 'Fire', 'Thunder', 'Water'], a: 1, ex: 'Later Heaven: Fire in the south, Water in the north.' },
      { q: 'In the Earlier Heaven arrangement, Heaven faces …', opts: ['Earth', 'Fire', 'Lake', 'Wind'], a: 0, ex: 'Earlier Heaven places opposites face to face.' },
    ] },

  { id: 'hexagrams', level: 'The hexagrams', zh: '六十四卦', title: 'From trigrams to hexagrams', summary: 'Two trigrams make a hexagram – 8 × 8 = 64',
    body: `<p>A hexagram is two trigrams stacked: the <b>lower trigram</b> (lines 1–3, also called the inner trigram) and the <b>upper trigram</b> (lines 4–6, the outer trigram). With 8 trigrams below and 8 above there are 8 × 8 = <b>64</b> hexagrams.</p>
<div data-diagram="builder"></div>
<p>The inner trigram often describes the inner attitude or what is close, the outer trigram the outer situation or what is further away. Many hexagram names come straight from their trigrams: Fire ☲ above Water ☵ is <b>64 Before Completion</b> – fire rises, water sinks, and they do not meet. Water above Fire is <b>63 After Completion</b> – they work together like a pot of water over a flame.</p>
<h3>Naming</h3>
<p>Hexagrams are read “upper over lower”, for example <i>Earth over Heaven</i> = <b>11 Peace</b>. Earth sinks and Heaven rises, so they meet – harmony. Turn it around (Heaven over Earth) and they drift apart: <b>12 Standstill</b>.</p>
<p class="tip">Use the builder above: pick a lower and an upper trigram and see which hexagram they make. The <b>Hexagrams</b> tab shows all 64 in an 8 × 8 grid.</p>`,
    quiz: [
      { q: 'Which lines form the upper trigram?', opts: ['Lines 1–3', 'Lines 2–4', 'Lines 4–6', 'Lines 1, 3, 5'], a: 2, ex: 'Upper (outer) trigram = lines 4–6.' },
      { q: 'Earth over Heaven makes …', opts: ['1 The Creative', '11 Peace', '12 Standstill', '2 The Receptive'], a: 1, ex: 'Earth sinks, Heaven rises: they meet – Peace.' },
      { q: 'Why are there 64 hexagrams?', opts: ['A tradition from 64 sages', '8 lower × 8 upper trigrams', '64 days of a lunar season', '4 seasons × 16'], a: 1, ex: 'Every combination of two of the 8 trigrams: 8 × 8 = 64.' },
    ] },

  { id: 'sequence', level: 'The hexagrams', zh: '序卦', title: 'The King Wen sequence', summary: 'The traditional order of the 64 hexagrams and its pairs',
    body: `<p>The hexagrams are numbered 1 to 64 in the <b>King Wen sequence</b>, the order of the received text. It starts with 1 The Creative and 2 The Receptive and ends with 63 After Completion and 64 Before Completion – the book ends on “not yet”, because change never stops.</p>
<h3>Pairs</h3>
<p>The sequence is made of 32 <b>pairs</b>: 1–2, 3–4, 5–6 … In 28 pairs the second hexagram is the first one <b>turned upside down</b>. In the other 4 pairs the hexagram looks the same upside down, so its partner is the <b>opposite</b> (every line changed) instead.</p>
<div data-diagram="pairs"></div>
<p>So the hexagrams show one situation from two sides: 11 Peace and 12 Standstill, 41 Decrease and 42 Increase, 63 After Completion and 64 Before Completion.</p>
<p class="tip">On every hexagram page in the app you find its partner, its inverse and its opposite – try exploring them.</p>`,
    quiz: [
      { q: 'With which hexagram does the I Ching end?', opts: ['63 After Completion', '64 Before Completion', '2 The Receptive', '52 Keeping Still'], a: 1, ex: 'The book ends with 64 Before Completion – change goes on.' },
      { q: 'How is hexagram 4 related to hexagram 3?', opts: ['It is 3 upside down', 'Every line is changed', 'It has the same trigrams', 'No relation'], a: 0, ex: 'Most pairs are inversions: 4 Youthful Folly is 3 Difficulty at the Beginning turned over.' },
      { q: 'If a hexagram looks the same upside down, its partner is …', opts: ['itself', 'its opposite', 'the next one', 'hexagram 64'], a: 1, ex: 'For symmetric hexagrams (like 1 and 2, 29 and 30) the partner is the opposite.' },
    ] },

  { id: 'texts', level: 'The hexagrams', zh: '彖象', title: 'Judgment and Image', summary: 'The two main texts of a hexagram and the “noble one”',
    body: `<p>Every hexagram has two main texts that describe the situation as a whole:</p>
<ul><li><b>The Judgment</b> (卦辭 / 彖): a short, often cryptic statement about the time – whether it brings success, what helps and what to avoid. Many begin with the four old words <b>元亨利貞</b> (yuán hēng lì zhēn), which this app renders as “supreme success, through perseverance”.</li>
<li><b>The Image</b> (象): describes the picture made by the two trigrams – “Thunder within the earth”, “Wind over the lake” – and then says how <b>the noble one</b> (君子, <i>jūnzǐ</i>) responds to such a time.</li></ul>
<p>The noble one is not a person of high birth: it is the ideal of someone who acts with integrity and wisdom. The Image tells you what that person would do – which is the practical advice of a reading.</p>
<h3>Common words in the texts</h3>
<table><tr><th>Phrase</th><th>Meaning</th></tr>
<tr><td>Good fortune 吉</td><td>things go well</td></tr>
<tr><td>Misfortune 凶</td><td>things go badly if you continue</td></tr>
<tr><td>Remorse / regret 悔</td><td>a small mistake you will feel sorry for – but can correct</td></tr>
<tr><td>Humiliation 吝</td><td>embarrassment from stubbornness</td></tr>
<tr><td>No blame 無咎</td><td>no mistake, even if things are not easy</td></tr>
<tr><td>Cross the great water</td><td>a big, risky undertaking</td></tr></table>
<div data-diagram="hex:24"></div>`,
    quiz: [
      { q: 'Which text describes the picture made by the two trigrams?', opts: ['The Judgment', 'The Image', 'The line texts', 'The sequence'], a: 1, ex: 'The Image (象) starts from the two trigrams.' },
      { q: 'What does “no blame” (無咎) mean?', opts: ['Great success', 'No mistake', 'Misfortune', 'Wait'], a: 1, ex: 'No blame: you make no mistake, even if things are not easy.' },
      { q: 'Who is “the noble one” (君子)?', opts: ['The emperor', 'A person of integrity and wisdom', 'A fortune teller', 'An ancestor'], a: 1, ex: 'The jūnzǐ is the ideal of an upright, wise person.' },
    ] },

  { id: 'positions', level: 'The hexagrams', zh: '爻位', title: 'The six line positions', summary: 'Correct places, central lines and lines that answer each other',
    body: `<p>Each of the six places has its own character. The commentaries read the lines with a few simple rules:</p>
<div data-diagram="positions"></div>
<h3>1. Correct place (當位)</h3>
<p>Odd places (1, 3, 5) are yang places, even places (2, 4, 6) yin places. A yang line in an odd place or a yin line in an even place is <b>correct</b>: it fits its role. In 63 After Completion every line is in its correct place; in 64 Before Completion not one is.</p>
<h3>2. The centre (中)</h3>
<p>Line 2 is the centre of the lower trigram, line 5 the centre of the upper. Central lines stand for balance and are usually favourable. Line 5 is the <b>ruler’s place</b>, line 2 the place of the capable official.</p>
<h3>3. Correspondence (應)</h3>
<p>Lines 1 and 4, 2 and 5, 3 and 6 are partners in the two trigrams. They <b>correspond</b> (answer each other) when one is yin and the other yang – like a call and a response. 2 and 5 corresponding is especially good: ruler and official work together.</p>
<h3>4. Three levels</h3>
<p>Lines 1–2 are the place of Earth, 3–4 of Humans, 5–6 of Heaven.</p>
<p class="tip">Every hexagram page shows these properties line by line – tap a line to see them.</p>`,
    quiz: [
      { q: 'Which line is the ruler’s place?', opts: ['Line 1', 'Line 3', 'Line 5', 'Line 6'], a: 2, ex: 'Line 5, the centre of the upper trigram, is the ruler’s place.' },
      { q: 'A yin line in place 4 is …', opts: ['in its correct place', 'in the wrong place', 'central', 'the ruler'], a: 0, ex: 'Even places are yin places, so yin in place 4 is correct.' },
      { q: 'Which lines are partners (correspond)?', opts: ['1 and 2', '2 and 5', '3 and 4', '1 and 6'], a: 1, ex: 'Partners: 1–4, 2–5, 3–6.' },
    ] },

  { id: 'coins', level: 'Casting & reading', zh: '擲錢', title: 'Casting with three coins', summary: 'Old and young lines: the values 6, 7, 8 and 9',
    body: `<p>The most common way to cast a hexagram today is with <b>three coins</b>. Heads counts <b>3</b> (yang), tails counts <b>2</b> (yin). Toss all three and add them up – six times, building the hexagram <b>from the bottom up</b>.</p>
<div data-diagram="coins"></div>
<table><tr><th>Total</th><th>Line</th><th>Chance</th></tr>
<tr><td>6 (2+2+2)</td><td>Old yin – broken, <b>changing</b> ×</td><td>1 in 8</td></tr>
<tr><td>7 (3+2+2)</td><td>Young yang – solid</td><td>3 in 8</td></tr>
<tr><td>8 (3+3+2)</td><td>Young yin – broken</td><td>3 in 8</td></tr>
<tr><td>9 (3+3+3)</td><td>Old yang – solid, <b>changing</b> ○</td><td>1 in 8</td></tr></table>
<p><b>Young</b> lines (7 and 8) are stable. <b>Old</b> lines (6 and 9) have reached their extreme and are about to turn into their opposite: old yang becomes yin, old yin becomes yang. These <b>changing lines</b> are the most important part of a reading.</p>
<p class="tip">Why 6–9? The numbers come from the yarrow-stalk method (next lesson): 9 and 7 are odd (yang), 8 and 6 even (yin).</p>
<p><a class="btn secondary block" href="#/cast/self-coins">✋ Cast with your own coins</a></p>`,
    quiz: [
      { q: 'Three heads (3+3+3) give …', opts: ['Young yang (7)', 'Old yang (9)', 'Old yin (6)', 'Young yin (8)'], a: 1, ex: '3+3+3 = 9, old yang – a changing solid line.' },
      { q: 'Which lines are changing lines?', opts: ['7 and 8', '6 and 9', '6 and 7', '8 and 9'], a: 1, ex: 'Old yin (6) and old yang (9) change into their opposites.' },
      { q: 'The first toss gives which line?', opts: ['The top line', 'The bottom line', 'Line 5', 'Any line you choose'], a: 1, ex: 'Hexagrams are built from the bottom up.' },
    ] },

  { id: 'yarrow', level: 'Casting & reading', zh: '揲蓍', title: 'The yarrow stalk method', summary: 'The oldest method – slow, meditative, and with different odds',
    body: `<p>The classic method uses <b>50 yarrow stalks</b>. One is set aside and never used; the other 49 are worked with in three rounds (“changes”) for each line:</p>
<ol><li>Divide the stalks at random into two heaps.</li>
<li>Take one stalk from the right heap and hold it between your fingers.</li>
<li>Count off each heap in fours and set aside what is left over (1 to 4 from each heap).</li>
<li>Put the held stalk and the remainders aside – 5 or 9 stalks in the first round, 4 or 8 in the next two.</li></ol>
<p>After three rounds 24, 28, 32 or 36 stalks remain. Divided by four this gives <b>6, 7, 8 or 9</b> – the same values as the coins. It takes about 15–20 minutes for a whole hexagram, and many people value it as a meditation.</p>
<h3>Different odds</h3>
<table><tr><th>Line</th><th>Coins</th><th>Yarrow</th></tr>
<tr><td>6 old yin</td><td>2/16</td><td>1/16</td></tr><tr><td>7 young yang</td><td>6/16</td><td>5/16</td></tr>
<tr><td>8 young yin</td><td>6/16</td><td>7/16</td></tr><tr><td>9 old yang</td><td>2/16</td><td>3/16</td></tr></table>
<p>With yarrow, yang changes more easily than yin (3/16 vs 1/16) – yin is the more stable force. The coins treat both the same.</p>
<h3>Sixteen marbles: the yarrow odds made quick</h3>
<p>Put 16 marbles in a bag: <b>1</b> of one colour (old yin, 6), <b>3</b> of a second colour (old yang, 9), <b>5</b> of a third (young yang, 7) and <b>7</b> of a fourth (young yin, 8). Draw one without looking, note it, put it back and shake – six times. This gives exactly the yarrow probabilities in a couple of minutes.</p>
<div class="row"><a class="btn secondary" href="#/cast/self-yarrow">✋ Guided cast with stalks</a><a class="btn secondary" href="#/cast/self-marbles">✋ Cast with marbles</a></div>
<p class="help">With your own stalks, the app talks you through every round and checks your counting. The app can also simulate the stalks for you.</p>`,
    quiz: [
      { q: 'How many yarrow stalks are actually used?', opts: ['50', '49', '64', '36'], a: 1, ex: 'Of 50 stalks, one is set aside; 49 are used.' },
      { q: 'With yarrow, which changing line is rarer?', opts: ['Old yang (9)', 'Old yin (6)', 'Both equal', 'Neither changes'], a: 1, ex: 'Old yin has a chance of 1/16, old yang 3/16.' },
      { q: 'In the 16-marble method, how many marbles stand for old yin?', opts: ['1', '3', '5', '7'], a: 0, ex: '1 of 16 – the same 1/16 chance as with yarrow stalks.' },
    ] },

  { id: 'changing', level: 'Casting & reading', zh: '變卦', title: 'Changing lines and the relating hexagram', summary: 'Where you are and where things are going – and which texts to read',
    body: `<p>When a cast contains changing lines, you get <b>two hexagrams</b>:</p>
<ul><li>The <b>primary hexagram</b> (本卦): the hexagram as cast – the present situation.</li>
<li>The <b>relating hexagram</b> (之卦 or 變卦): every changing line turned into its opposite – where the situation is heading.</li></ul>
<div data-diagram="change-demo"></div>
<h3>Which texts do I read?</h3>
<p>The most widely used rules come from the scholar <b>Zhu Xi</b> (12th century):</p>
<table><tr><th>Changing lines</th><th>Read</th></tr>
<tr><td>none</td><td>Judgment (and Image) of the primary hexagram</td></tr>
<tr><td>1</td><td>that line text</td></tr>
<tr><td>2</td><td>both line texts – the upper one is the main one</td></tr>
<tr><td>3</td><td>the Judgments of both hexagrams</td></tr>
<tr><td>4</td><td>the two <i>unchanging</i> lines in the relating hexagram – the lower is main</td></tr>
<tr><td>5</td><td>the one unchanging line in the relating hexagram</td></tr>
<tr><td>6</td><td>Judgment of the relating hexagram (Qian and Kun have a special 7th text)</td></tr></table>
<p class="tip">You don’t have to memorise this – the app marks the main text of every reading. Many readers also simply read everything and let the main text guide them.</p>`,
    quiz: [
      { q: 'What does the relating hexagram show?', opts: ['The past', 'Where the situation is heading', 'Your personality', 'The answer “no”'], a: 1, ex: 'It shows the direction of the change.' },
      { q: 'With one changing line, the main text is …', opts: ['the Judgment', 'that line text', 'the Image', 'the relating hexagram'], a: 1, ex: 'A single changing line is the heart of the answer.' },
      { q: 'Qian with all six lines changing becomes …', opts: ['1 The Creative', '2 The Receptive', '11 Peace', '64 Before Completion'], a: 1, ex: 'All yang lines change to yin: 2 The Receptive.' },
    ] },

  { id: 'hidden', level: 'Going deeper', zh: '互綜錯', title: 'Hidden hexagrams: nuclear, inverse, opposite', summary: 'Three ways to look behind a hexagram',
    body: `<p>Each hexagram contains or implies other hexagrams. They add depth to a reading:</p>
<ul><li><b>Nuclear hexagram</b> (互卦): lines 2–3–4 form a lower trigram and lines 3–4–5 an upper one. It shows the inner core of the situation – what is working beneath the surface.</li>
<li><b>Inverse hexagram</b> (綜卦): the hexagram turned upside down – the same situation from the other person’s point of view.</li>
<li><b>Opposite hexagram</b> (錯卦): every line changed – the shadow side, or what is missing.</li></ul>
<div data-diagram="hidden:11"></div>
<p>Repeat the nuclear step and every hexagram ends up in one of just four: <b>1, 2, 63 or 64</b>. At the core of all change lie pure yang, pure yin, and the two hexagrams of “complete” and “not yet complete”.</p>`,
    quiz: [
      { q: 'Which lines form the nuclear hexagram?', opts: ['1–3 and 4–6', '2–4 and 3–5', '1, 3, 5 and 2, 4, 6', '1–2 and 5–6'], a: 1, ex: 'Lower nuclear trigram: lines 2–4, upper: lines 3–5.' },
      { q: 'The inverse hexagram is …', opts: ['every line changed', 'the hexagram turned upside down', 'the next in the sequence', 'the relating hexagram'], a: 1, ex: 'Inverse = upside down (綜).' },
      { q: 'The opposite of 1 The Creative is …', opts: ['2 The Receptive', '64 Before Completion', '11 Peace', '1 itself'], a: 0, ex: 'Change every line of pure yang and you get pure yin.' },
    ] },

  { id: 'seasons', level: 'Going deeper', zh: '十二消息卦', title: 'The twelve sovereign hexagrams', summary: 'Yin and yang wax and wane through the year',
    body: `<p>Twelve hexagrams show yang growing line by line from the bottom and then yin taking over again. Han-dynasty scholars matched them to the twelve months, starting at the winter solstice:</p>
<div data-diagram="sovereign"></div>
<p>At the winter solstice the first yang line returns below five yin lines: <b>24 Return</b>. Yang grows until it fills all six lines in <b>1 The Creative</b> at the start of summer. At the summer solstice the first yin line enters from below: <b>44 Coming to Meet</b>. Yin grows until <b>2 The Receptive</b> fills the month before the winter solstice, and the cycle begins again.</p>
<p class="tip">This cycle is the I Ching in a nutshell: nothing stays at its peak, and the seed of the opposite is always already there.</p>`,
    quiz: [
      { q: 'Which hexagram belongs to the winter solstice?', opts: ['1 The Creative', '24 Return', '44 Coming to Meet', '2 The Receptive'], a: 1, ex: 'At the solstice the first yang line returns: 24 Return.' },
      { q: 'What happens in 44 Coming to Meet?', opts: ['The first yin line enters from below', 'Yang returns', 'All lines are yang', 'Yin and yang are equal'], a: 0, ex: '44: one yin line below five yang – the summer solstice.' },
      { q: 'Which hexagram has three yang lines below three yin lines?', opts: ['12 Standstill', '11 Peace', '63 After Completion', '34 Great Strength'], a: 1, ex: '11 Peace (Earth over Heaven) – the first month of spring.' },
    ] },

  { id: 'practice', level: 'Going deeper', zh: '讀', title: 'Reading your hexagram', summary: 'A step-by-step method for working with an answer',
    body: `<p>You have asked a clear question (see <a href="#/lesson/asking">How to ask a good question</a>) and cast a hexagram. Now read it in this order – from the big picture to the details:</p>
<ol class="how-to"><li><b>Re-read your question.</b> Everything that follows is an answer to it.</li>
<li><b>Look at the two trigrams</b> and the Image – what picture do they make, and how does it relate to your situation?</li>
<li><b>Read the Judgment</b> for the overall character of the time.</li>
<li><b>Read the changing lines</b> – especially the main one the app marks. They point to the specific part of the situation that is moving.</li>
<li><b>Look at the relating hexagram</b> for the direction things are heading.</li>
<li><b>Ask yourself what the advice means in practice:</b> what would “perseverance”, “retreat” or “seeing the great person” look like in your life this week?</li>
<li><b>Write down your first thoughts</b> in the journal, and come back after a week or a month: often the meaning only becomes clear later.</li></ol>
<p class="note">The I Ching describes situations and attitudes. It doesn’t decide for you – you remain responsible for your choices.</p>`,
    quiz: [
      { q: 'What should you do first when reading a hexagram?', opts: ['Read the relating hexagram', 'Re-read your question', 'Count the yin lines', 'Look up the number'], a: 1, ex: 'The whole reading is an answer to your question.' },
      { q: 'What do the changing lines point to?', opts: ['The past only', 'The specific part of the situation that is moving', 'Mistakes in the cast', 'Nothing important'], a: 1, ex: 'Changing lines show where the situation is in motion.' },
      { q: 'Why keep a journal of readings?', opts: ['The app requires it', 'The meaning often becomes clear later', 'To share with others', 'To repeat the reading'], a: 1, ex: 'Looking back helps you learn how the texts speak to your life.' },
    ] },

  { id: 'loshu', level: 'I Ching in everyday life', zh: '洛書', title: 'The Lo Shu square and the trigrams', summary: 'A magic square of nine numbers behind feng shui and the Later Heaven Bagua',
    body: `<p>According to legend, a turtle rose from the river Luo with a pattern of dots on its shell – the <b>Lo Shu</b> (洛書, “Luo River writing”). It is a square of the numbers 1 to 9 in which <b>every row, column and diagonal adds up to 15</b>:</p>
<div data-diagram="loshu"></div>
<p>The Lo Shu fits the <b>Later Heaven</b> arrangement of the trigrams exactly (lesson 7): 1 is Water ☵ in the North, 9 is Fire ☲ in the South, 3 is Thunder ☳ in the East, 7 is Lake ☱ in the West – and 5 sits in the centre, belonging to no trigram. Opposite numbers always add up to 10 (1 + 9, 2 + 8, 3 + 7, 4 + 6).</p>
<h3>Why it matters</h3>
<ul><li>In <b>feng shui</b> each Lo Shu number is a direction and an area of the home – the basis of the Bagua map (lesson 20).</li>
<li>Your personal <b>Kua number</b> (next lesson) is a Lo Shu number, and so it is a trigram and a direction.</li>
<li>The square links three systems you already know: numbers, trigrams and the compass.</li></ul>
<p class="note">Many people also place the digits of their birth date in the Lo Shu square – a modern numerology practice. You find it in the Feng shui tools, marked as such.</p>
<p><a class="btn secondary block" href="#/fengshui/loshu">Open the Lo Shu tools</a></p>`,
    quiz: [
      { q: 'What do the rows, columns and diagonals of the Lo Shu add up to?', opts: ['9', '10', '15', '45'], a: 2, ex: 'Every line of the square adds up to 15.' },
      { q: 'Which trigram belongs to the number 9 (South)?', opts: ['Water ☵', 'Fire ☲', 'Heaven ☰', 'Lake ☱'], a: 1, ex: 'In the Later Heaven arrangement Fire is in the South.' },
      { q: 'Which number is in the centre?', opts: ['1', '5', '9', 'None'], a: 1, ex: '5 is the centre and belongs to no trigram.' },
    ] },

  { id: 'kua', level: 'I Ching in everyday life', zh: '命卦', title: 'Your Kua number and the Eight Mansions', summary: 'Your personal trigram and your four good directions',
    body: `<p>The <b>Eight Mansions</b> school of feng shui (八宅) gives every person a <b>Kua number</b> (命卦, “life trigram”) from the year of birth. It is a Lo Shu number and therefore a trigram – your personal trigram.</p>
<h3>How it is calculated</h3>
<ol class="how-to"><li><b>Find the right year.</b> The Chinese solar year begins at <b>Li Chun</b> (立春, about 4 February). If you were born in January or before Li Chun in February, use the previous year.</li>
<li><b>Add up the digits</b> of the year until one digit remains: 1985 → 1 + 9 + 8 + 5 = 23 → 2 + 3 = 5.</li>
<li><b>Apply the traditional formula:</b> men 11 − that digit, women that digit + 4, reduced to one digit again. For 1985: men 11 − 5 = 6, women 5 + 4 = 9.</li>
<li><b>Kua 5 does not exist</b> because 5 has no trigram: it becomes 2 for men and 8 for women.</li></ol>
<p class="note">The classical formula uses birth sex. Some modern teachers let people choose; the app offers both options and shows the result for each.</p>
<h3>East and West group</h3>
<p>Kua 1, 3, 4 and 9 (Water, Thunder, Wind, Fire) form the <b>East group</b>; Kua 2, 6, 7 and 8 (Earth, Heaven, Lake, Mountain) the <b>West group</b>. The directions of your own group are your favourable ones.</p>
<h3>Found by changing lines</h3>
<p>The eight directions come straight from the trigrams. Start with your own trigram and change one line at a time – top, middle, bottom, middle, top, middle, bottom. Each new trigram gives the next “mansion”:</p>
<div data-diagram="mansions"></div>
<ul><li><b>生氣 Sheng Qi</b> – success and vitality (desk, front door)</li><li><b>天醫 Tian Yi</b> – health (head of the bed)</li><li><b>延年 Yan Nian</b> – relationships</li><li><b>伏位 Fu Wei</b> – personal growth, calm</li></ul>
<p>The other four – Huo Hai, Wu Gui, Liu Sha and Jue Ming – are the difficult directions, best used for storage, bathrooms or corridors.</p>
<p><a class="btn secondary block" href="#/fengshui/kua">Calculate your Kua number</a></p>`,
    quiz: [
      { q: 'When does the Chinese solar year begin?', opts: ['1 January', 'At Chinese New Year', 'At Li Chun, about 4 February', 'At the winter solstice'], a: 2, ex: 'The Kua number uses the solar year, which starts at Li Chun.' },
      { q: 'A man born in 1985: what is his Kua number?', opts: ['5', '6', '9', '2'], a: 1, ex: '1+9+8+5 = 23 → 5; 11 − 5 = 6.' },
      { q: 'Which Kua numbers form the East group?', opts: ['1, 3, 4, 9', '2, 6, 7, 8', '1, 2, 3, 4', 'odd numbers'], a: 0, ex: 'Water, Thunder, Wind and Fire: 1, 3, 4, 9.' },
    ] },

  { id: 'baguamap', level: 'I Ching in everyday life', zh: '八卦圖', title: 'The Bagua map of your home', summary: 'Nine areas of life, laid over a room or a flat',
    body: `<p>Feng shui lays the Lo Shu square over a home or a single room and gives each of the nine areas a trigram, a phase and an area of life:</p>
<div data-diagram="bagua-map"></div>
<h3>How to use it</h3>
<ol class="how-to"><li><b>Find the directions.</b> Stand in the middle of your home with a compass (your phone has one) and note where North is.</li>
<li><b>Divide the floor plan</b> into a 3 × 3 grid and match the squares to the directions.</li>
<li><b>Look at each area:</b> is it tidy, bright and cared for? Clutter, broken things or a dark corner in an area are traditionally linked with blocked energy in that part of life.</li>
<li><b>Strengthen an area</b> with its phase and colours – plants for Wood, light and red for Fire, ceramics and earth tones for Earth, metal and white for Metal, water and dark blue for Water.</li></ol>
<h3>Two schools</h3>
<p>This app uses the <b>compass method</b> of classical feng shui. A modern Western variant (the “BTB” method) ignores the compass and always places the entrance along the bottom edge of the map. Both are in use – choose one and stay with it.</p>
<p class="tip">Combine the map with your Kua number: the app marks your four good directions on the map, so you can see, for example, which corner suits your desk.</p>
<p class="note">Feng shui is a cultural tradition. Use it to look at your home with fresh, caring eyes – it does not replace safety, health or building advice.</p>
<p><a class="btn secondary block" href="#/fengshui/map">Open the Bagua map</a></p>`,
    quiz: [
      { q: 'Which area belongs to the North (Water ☵)?', opts: ['Fame', 'Career & life path', 'Love', 'Family'], a: 1, ex: 'North, Water: career and the path of life.' },
      { q: 'How do you strengthen a Wood area?', opts: ['With candles', 'With healthy plants and green', 'With metal objects', 'With mirrors only'], a: 1, ex: 'Wood is strengthened with plants and the colour green.' },
      { q: 'What does the compass method use to place the map?', opts: ['The front door', 'The real compass directions', 'The largest room', 'The window'], a: 1, ex: 'The compass method uses the actual directions; the BTB method uses the entrance.' },
    ] },

  { id: 'plum', level: 'I Ching in everyday life', zh: '梅花易數', title: 'Plum Blossom numerology', summary: 'Casting a hexagram from numbers and the moment – after Shao Yong',
    body: `<p><b>Plum Blossom numerology</b> (梅花易數, <i>Méihuā Yìshù</i>) is traditionally attributed to the philosopher <b>Shao Yong</b> (1011–1077). The story goes that he saw two sparrows fighting on a plum tree and cast a hexagram from the date and hour – no coins, no stalks. Numbers that arise in the moment become the hexagram.</p>
<h3>The trigram numbers</h3>
<p>Plum Blossom numbers the trigrams in the <b>Earlier Heaven</b> order: 1 Heaven ☰, 2 Lake ☱, 3 Fire ☲, 4 Thunder ☳, 5 Wind ☴, 6 Water ☵, 7 Mountain ☶, 8 Earth ☷.</p>
<h3>The number method</h3>
<ol class="how-to"><li>Take two numbers – the first two that come to mind, or numbers you meet in the situation.</li>
<li>The <b>first number</b> divided by 8: the remainder is the <b>upper trigram</b> (a remainder of 0 counts as 8).</li>
<li>The <b>second number</b> divided by 8: the remainder is the <b>lower trigram</b>.</li>
<li>Both numbers added and divided by 6: the remainder is the <b>one moving line</b> (0 counts as 6).</li></ol>
<div data-diagram="plum-demo"></div>
<h3>The time method</h3>
<p>Shao Yong’s own method uses the <b>Chinese lunar date</b>: the number of the year’s earthly branch (Rat 1 … Pig 12) plus the lunar month plus the lunar day gives the upper trigram; adding the number of the double hour (子 1 … 亥 12) gives the lower trigram and the moving line. The app calculates the lunar date for you.</p>
<h3>Body and Use</h3>
<p>A Plum Blossom cast always has <b>exactly one moving line</b>. The trigram <i>without</i> it is the <b>Body</b> (體) – you; the trigram <i>with</i> it is the <b>Use</b> (用) – the matter you asked about. Their five phases give a quick first judgment: if the matter nourishes you, things tend to go well; if it presses on you (overcomes your phase), be careful.</p>
<p class="tip">In the classic example, Shao Yong’s cast was 49 Revolution with the first line moving: Lake (Metal) is the Body, Fire is the Use – Fire overcomes Metal, a warning. Read the moving line as usual and the relating hexagram, 31 Influence, for the outcome.</p>
<div class="row"><a class="btn secondary" href="#/cast/plum-time">🌸 This moment</a><a class="btn secondary" href="#/cast/plum-numbers">🌸 Two numbers</a></div>`,
    quiz: [
      { q: 'Which order does Plum Blossom use to number the trigrams?', opts: ['King Wen order', 'Earlier Heaven order', 'Lo Shu numbers', 'Alphabetical'], a: 1, ex: '1 Heaven, 2 Lake, 3 Fire, 4 Thunder, 5 Wind, 6 Water, 7 Mountain, 8 Earth.' },
      { q: 'Your first number is 11. Which is the upper trigram?', opts: ['Heaven', 'Lake', 'Fire', 'Earth'], a: 2, ex: '11 ÷ 8 leaves 3 → Fire.' },
      { q: 'What is the Body (體) in a Plum Blossom reading?', opts: ['The trigram with the moving line', 'The trigram without the moving line – you', 'The nuclear hexagram', 'The upper trigram always'], a: 1, ex: 'The Body is the trigram without the moving line; the Use is the matter.' },
    ] },
];
export const LEVELS = [...new Set(LESSONS.map((l) => l.level))];
