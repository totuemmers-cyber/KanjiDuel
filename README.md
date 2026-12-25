# 漢字決闘 · Kanji Duel

A browser-based 2D turn-based dueling game, inspired by classics like *International Karate +* and *Barbarian*, in the look of old woodblock prints. You face **five enemies, one for each JLPT level from N5 to N1**, drawn at random from forty for every run. Each one "attacks" by hurling a **kanji** — choose the correct meaning from three options to land your blow. Answer wrong, or run out of time, and the blade falls on you.

**2,148 kanji from JLPT N5 to N1.** The game remembers what you know and brings back what you miss.

**Play it:** https://totuemmers-cyber.github.io/KanjiDuel/ — or just open `index.html` in a browser. No build step, no dependencies.

## Playing

- Made for **Safari on iPad in landscape**; phones, upright screens, iPad Split View and computers work too.
- Tap an answer to strike, or press **1–3**. **Enter** or **Space** goes on, **P** pauses. A fuse burning around the kanji is your timer.
- **After every answer** the options and the solution stay for a moment, with a **Pause** button whose fuse burns down. Leave it and the duel goes on by itself; press it and everything stays, with readings and example words, until you continue.
- **After a miss** the game shows the kanji with its readings, two example words and the kanji you mixed it up with. That stays longer, and if your time ran out it waits for you. At the end of a run you get a list of everything you missed.
- **Background music:** eight songs, one for each N1 boss. The boss waiting at the end of your run decides which one you hear from the first duel on, and it grows with every level: more instruments, more drums, a faster tempo. It is played live from recordings of real instruments. The ♪ button below the enemy's bar mutes everything and is remembered.
- **The bars:** the enemy's has one segment per hit it takes. From two right answers in a row a flame counts your streak; it burns hotter at 5 and 9.

## How it chooses kanji

- **Which kanji:** mostly new ones and ones you missed last time, now and then one you know. A missed kanji can come back later in the same run; others are not repeated.
- **Known** means right twice in a row. A miss sets a kanji back to the start.
- **Wrong answers** come from the same level and never mean the same as the right one (思 and 考 are not offered together). From N4 on one of them is a look-alike — a kanji sharing a component — and from N2 on both, where there are any.

Progress, best streak and the mute setting are stored in your browser only.

## The combatants

Fighters and places are drawn procedurally on the canvas; there are no image files. The light changes with every hit you land.

You are a samurai in blue armour, with a crescent on the helmet and a long red scarf. A run is a night's journey through five places; in each waits one of eight enemies, never the same as in the run before.

| Level | Place | Who may be waiting |
|-------|-------|--------------------|
| N5 | mountain pass at sunset | 鬼 Oni · 河童 Kappa · 狸 Tanuki · 唐傘 Karakasa · 達磨 Daruma · 提灯 Chōchin-obake · 小僧 Hitotsume-kozō · 山姥 Yamauba |
| N4 | bridge in the midnight rain | 牢人 Rōnin · 妖狐 Yōko · 忍者 Ninja · 僧兵 Sōhei · 力士 Rikishi · 濡女 Nure-onna · 雷獣 Raijū · 橋姫 Hashihime |
| N3 | moonlit bamboo grove | 天狗 Tengu · 雪女 Yuki-onna · 化猫 Bakeneko · 蜘蛛 Kumo · 送狼 Okuri-ōkami · 木霊 Kodama · 猩々 Shōjō · 百目 Hyakume |
| N2 | burning castle | 般若 Hannya · 骸骨 Gaikotsu · 鎌鼬 Kamaitachi · 蝦蟇 Gama · 入道 Wanyūdō · 牛鬼 Ushi-oni · 百足 Ōmukade · 武者 Ochimusha |
| N1 | summit at sunrise | 龍王 Ryū-Ō · 雷神 Raijin · 閻魔 Enma · 死神 Shinigami · 風神 Fūjin · 玉藻 Tamamo-no-Mae · 酒呑 Shuten-dōji · 鳳凰 Hōō |

| Level | Kanji | Hits to defeat | Timer | Damage | Look-alike answers |
|-------|-------|----------------|-------|--------|--------------------|
| N5 | 80 | 3 | 9.0 s | 15 | 0 |
| N4 | 180 | 3 | 8.5 s | 18 | 1 |
| N3 | 360 | 4 | 8.0 s | 21 | 1 |
| N2 | 435 | 4 | 7.5 s | 24 | 2 |
| N1 | 1684 | 5 | 7.0 s | 28 | 2 |

Quick enemies leave one second less and hit 3 softer; heavy ones leave one second more and hit 4 harder.

You start with 100 vigor and recover +25 between victories.

## Files

- `index.html` — markup, and the styling of the bars, the kanji and the answers. Raise the `?v=` number of the scripts and of `screens.css` with every release.
- `kanji.js` — the kanji data. Generated, do not edit.
- `learn.js` — progress, the choice of kanji and of wrong answers.
- `screens.css`, `ink.js` — the title, enemy, victory and defeat screens; `ink.js` draws their brushed edges.
- `world.js` — the five places behind the duel, and their weather.
- `fighter.js` — how fighters move and are drawn, the samurai, and the numbers of the five levels.
- `foes/` — the forty enemies: the first three in `classics.js`, the others in two files per level (`n5.js`, `n5b.js` …).
- `music/` — `engine.js` plays the songs and explains how they are written; `songs/` holds one song per N1 boss; `bank/` the recorded instruments, packed as scripts so that they also load when the game is opened from a folder. Only the instruments of the current song are loaded.
- `game.js` — sound effects, controls and game flow.
- `tools/build-kanji.js` — builds `kanji.js` from [Nihongo Explorer](https://github.com/totuemmers-cyber/Nihongo-Explorer)'s data; the short meanings, the choice of readings and the kanji too close in meaning are kept in `tools/kanji/`. Expects that project next to this one: `node tools/build-kanji.js`.
- `test_harness.js` — tests of the rules, the learning logic and the game flow on a simulated clock: `node test_harness.js` (about 10 seconds).
- `tools/browser-check.js` — checks layout on ten screen sizes, contrast, clicks and keys in Chrome or Edge: `node tools/browser-check.js` (under half a minute, nothing to install).
- `tools/music-check.js` — reads, measures and draws the songs, or exports them as WAV: `node tools/music-check.js raijin all --out folder --wav`.
- `tools/listen.html` — open it in a browser to hear every song at every level.
- `tools/build-samples.js` — builds `music/bank/` from the two sound libraries named under Data. Only needed for new instruments.
- `tools/foe-sheet.js` — pictures of enemies in every pose, for drawing new ones: `node tools/foe-sheet.js sheet.png --level n3`.
- `render_preview.js` — renders the player + one enemy per level to `preview_fighters.png` (`npm i canvas && node render_preview.js`). Dev-only.

## Extending

Add an enemy with `defineFoe({ … })` in `foes/`: level, temper, texts, colours, crest, poses and its own drawing. It joins the draw for its level by itself; an N1 enemy also wants its own song in `music/songs/` (without one it borrows another boss's). Add kanji or change a meaning in `tools/kanji/`, then run `node tools/build-kanji.js`.

## Data

Levels, readings, example words and components come from Nihongo Explorer, whose `CONTENT-SOURCES.md` names its sources, among them KANJIDIC2 and JMdict (EDRDG, CC BY-SA 4.0) and KanjiVG (Ulrich Apel, CC BY-SA 3.0). JLPT publishes no official kanji lists; the levels are the usual approximation. 14 kanji often listed above N4 (耳, 県, 軽 …) are part of the N4 pool. N1 holds the remaining common-use (Jōyō) kanji and about 590 others that everyday words, signs and books use (噂, 鞄, 鰻 …; `n1d.js` and `n1e.js` in `tools/kanji/`). Characters used only in names, and very rare ones, are left out.

The instruments are recordings from the [Versilian Community Sample Library](https://github.com/sgossner/VCSL) and [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) by Versilian Studios, both CC0 (public domain). A Vietnamese đàn tranh stands in for the koto, a strumstick for the shamisen, a concert flute for the shakuhachi, a piccolo for the shinobue, an agogo bell for the kane, and concert, tom and large ethnic drums for the taiko. The songs were written for this game.
