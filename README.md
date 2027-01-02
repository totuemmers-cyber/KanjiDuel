# 漢字決闘 · Kanji Duel

A browser-based 2D turn-based dueling game, inspired by classics like *International Karate +* and *Barbarian*, in the look of old woodblock prints. You face **five enemies**, drawn at random from 120 for every run. Each one "attacks" by hurling a **kanji** — choose the right answer from three to land your blow. Answer wrong, or run out of time, and the blade falls on you.

**2,813 kanji from JLPT N5 to N1.** Choose how high to climb, from N5 alone up to N1. The game asks for meanings, readings and the kanji themselves, brings each back after days, and works without a connection.

**Play it:** https://totuemmers-cyber.github.io/KanjiDuel/ — or just open `index.html` in a browser. No build step, no dependencies.

## Playing

- Made for **Safari on iPad in landscape**; phones, upright screens, iPad Split View and computers work too.
- **Choose how high to climb** on the title screen: N3 means N5, N4 and N3. The first enemy throws N5 kanji, every next one a level more, and from your level on they stay there; up to N1 that is one level per enemy. Levels you know by now share the first enemy, so that more of the run is left for the others, unless 30 or more of their kanji are waiting. Each step fills up twice, pale with the kanji you have met (the percentage) and strong with those you know.
- **A day's goal:** a red seal on the chosen step counts down the kanji still to go today. 15 kanji got right make a day, whichever they are, or fewer when fewer are waiting; that is about one run. A kanji got right still counts if you miss it later that day. Then the seal turns green (済, *done*), and every further run is a bonus. How many more are waiting is not shown as a number anywhere.
- Tap an answer to strike, or press **1–3**. **Enter** or **Space** goes on, **P** pauses. A fuse burning around the slip is your timer.
- **Pause** (the ⏸ diamond, or P) also works in the middle of a question: the kanji is covered and the fuse stands still. From there you can leave for the title screen; what you learned is kept. The game pauses by itself when you switch away, and the fuse of an answer stands still until you are back.
- **Settings and help:** the **?** diamond, on the title and in a break, opens the volumes of music and effects, the fuse (usual, twice as long or none), and a short guide to everything below. Only runs with the usual fuse from start to end count for the high scores; the others have no echoes, which change nothing but the time.
- **After every answer** the options stay for a moment with the right one marked, and a **Pause** button whose fuse burns down. Leave it and the duel goes on by itself, or tap to go on at once; press Pause and the kanji comes up with its readings and example words, until you continue. Nothing else is written over the fight.
- **After a miss** the game shows the kanji with its readings, two example words and the kanji you mixed it up with. That stays longer, and if your time ran out it waits for you. At the end of a run you get a list of everything you missed.
- **Title theme:** 門前, *Before the Gate*, a calm piece of three minutes for flute, koto, cello, horn and strings. Browsers allow no sound before the first tap or key press: until then the ♪ button glows, and any tap starts the music from its first note.
- **Background music:** twenty-four songs, one for each N1 boss. The boss waiting at the end of your run decides which one you hear from the first duel on, and it grows with every level: more notes, a faster tempo, and at first more instruments and drums too. It is played live from recordings of real instruments. The ♪ button below the enemy's bar mutes everything and is remembered.
- **The bars:** the enemy's has one segment per hit it takes. From two right answers in a row a flame counts your streak; it burns hotter at 5 and 9, and carries on from run to run.
- **Progress** (帳) opens your practice book: every level, your high scores, every kanji still to put right, saving, **Reset all progress**, which asks once more before it erases every kanji, the streak and the high scores and returns the climb to N5, and at the very end the sources.
- **The collection:** tap a level or a number in the progress book to see its kanji, each on a square of practice paper. A full band at the foot means known, half a band learning, a hatched one missed; pale squares are still to be met, and a red corner means next up: up to 15 kanji of the level that the next runs ask for first. Tap one for its readings, words, when it comes back and how often you had it right.
- **Echoes** (残心, *zanshin*, the alertness after the strike): beside some questions a small night-blue slip shows a word and two kanji you got right earlier in this run (beside a question whose answers are kanji, one kanji and two words). Tap the match, or press **←** or **→**, while the question is open: right takes 3 seconds off your time, wrong adds 3, ignoring it costs nothing. There are up to five in a run, from the second enemy on, and never beside a new kanji or one you are putting right. They change nothing but the time, and disappear when the fuse runs short.
- **High scores:** a run in which all five enemies fall is ranked, on a list of its own for every level you can climb to, ten runs each. Fewest mistakes come first (time running out is one too), then the shortest time. The clock runs only while a question is open, so reading a lesson or pausing costs nothing; echoes take time off or add some. The victory screen shows your place, the progress book the whole lists.

## How it chooses kanji

- **Three questions.** A kanji first comes as itself: what does it mean? Once you know that, the game asks how one of its words is read (今週 → こんしゅう), and later which kanji belongs to a meaning. Where a kanji has two example words, they take turns; a word you missed is asked until it is right, and once more the next day.
- **Due days.** After a right answer a kanji rests for a day (in a level you knew before the game, four to twelve days at once), then about 3, 7, 16, 35, 90 and 180 days, and at last a year. What is due comes first, then a few new kanji, the common ones before the rare ones. The more is due, the fewer new ones come, from five a run down to one; while 30 or more kanji of a level are due, it brings none. So the queue stays short: in simulations somebody who plays one run a day reaches the day's goal on about nine days of ten.
- **Missed kanji** return a few questions later, in the same form, and again the next day; one not put right comes back in the next run.
- **Known** means right on two different days.
- **Wrong answers:** meanings and kanji come from the same level, readings from words that look alike. None should be right as well (思 and 考 are not offered together). The later the enemy, the more of them look like the right one.

## Keeping your progress

Progress lives in your browser only. **Safari deletes the data of a site after seven days of use without a visit**, unless the game is on the Home Screen (Share → Add to Home Screen). The Home Screen app starts with its own empty progress: save yours in the progress book first, then restore it there. Restoring merges, it never deletes. Where both have the same kanji and one history carries on from the other, the later one is kept; where they went separate ways, the better-learned one wins. The best streak and the high scores are part of the save.

Where the browser keeps nothing, the progress book and the end of every run say so.

After the first visit the game also starts and plays without a connection, music included.

## The combatants

Fighters and places are drawn procedurally on the canvas; there are no image files. The light changes with every hit you land.

You are a samurai in blue armour, with a crescent on the helmet and a long red scarf. A run is a night's journey through five places; in each waits one of twenty-four enemies, never the same as in the run before.

| Level | Place | Who may be waiting |
|-------|-------|--------------------|
| N5 | mountain pass at sunset | 鬼 Oni · 河童 Kappa · 狸 Tanuki · 唐傘 Karakasa · 達磨 Daruma · 提灯 Chōchin-obake · 小僧 Hitotsume-kozō · 山姥 Yamauba · 塗壁 Nurikabe · 槌子 Tsuchinoko · 小豆 Azuki-arai · 地蔵 Jizō · 木綿 Ittan-momen · 草履 Bake-zōri · 猪 Inoshishi · 茸 Kinoko · 招猫 Maneki-neko · 案山 Kakashi · 団子 Dango · 茶釜 Bunbuku · 猿 Saru · 埴輪 Haniwa · 蝸牛 Katatsumuri · 雀 Suzume |
| N4 | bridge in the midnight rain | 牢人 Rōnin · 妖狐 Yōko · 忍者 Ninja · 僧兵 Sōhei · 力士 Rikishi · 濡女 Nure-onna · 雷獣 Raijū · 橋姫 Hashihime · 傀儡 Kugutsu · 海坊 Umibōzu · 川獺 Kawauso · 大鯰 Ōnamazu · 化蟹 Bakegani · 轆轤 Rokurokubi · 虚無 Komusō · 青鷺 Aosagibi · 陰陽 Onmyōji · 大蛸 Ōdako · 雨降 Amefuri · 船幽 Funayūrei · 飛脚 Hikyaku · 蕎麦 Soba · 鮫人 Samebito · 役者 Yakusha |
| N3 | moonlit bamboo grove | 天狗 Tengu · 雪女 Yuki-onna · 化猫 Bakeneko · 蜘蛛 Kumo · 送狼 Okuri-ōkami · 木霊 Kodama · 猩々 Shōjō · 百目 Hyakume · 月兎 Getto · 獏 Baku · 天邪 Amanojaku · 竹虎 Taketora · 輝夜 Kaguya · 釣瓶 Tsurube-otoshi · 蟷螂 Kamakiri · 琵琶 Biwa-bokuboku · 白沢 Hakutaku · 梟 Fukurō · 座敷 Zashiki-warashi · 蝙蝠 Kōmori · 鏡 Ungaikyō · 面霊 Menreiki · 文車 Fuguruma-yōhi · 鹿王 Rokuō |
| N2 | burning castle | 般若 Hannya · 骸骨 Gaikotsu · 鎌鼬 Kamaitachi · 蝦蟇 Gama · 入道 Wanyūdō · 牛鬼 Ushi-oni · 百足 Ōmukade · 武者 Ochimusha · 火蛾 Higa · 鬼瓦 Onigawara · 鉄鼠 Tesso · 鉄砲 Teppō · 金鯱 Shachihoko · 妖刀 Yōtō · 餓鬼 Gaki · 火消 Hikeshi · 朧車 Oboro-guruma · 巴 Tomoe · 一本 Ippon-datara · 盗賊 Goemon · 山嵐 Yamaarashi · 陣太 Jindaiko · 兜虫 Kabuto · 以津 Itsumade |
| N1 | summit at sunrise | 龍王 Ryū-Ō · 雷神 Raijin · 閻魔 Enma · 死神 Shinigami · 風神 Fūjin · 玉藻 Tamamo-no-Mae · 酒呑 Shuten-dōji · 鳳凰 Hōō · 須佐 Susanoo · 鵺 Nue · 天照 Amaterasu · 阿修 Ashura · 大蛇 Orochi · 麒麟 Kirin · 八咫 Yatagarasu · 乙姫 Otohime · 天神 Tenjin · 月読 Tsukuyomi · 黄泉 Izanami · 不動 Fudō · 玄武 Genbu · 獅子 Shishi · 髑髏 Gasha-dokuro · 弁天 Benzaiten |

| Level | Kanji | Hits to defeat | Timer | Damage | Look-alike answers |
|-------|-------|----------------|-------|--------|--------------------|
| N5 | 80 | 3 | 9.0 s | 15 | 0 |
| N4 | 180 | 3 | 8.5 s | 18 | 1 |
| N3 | 360 | 4 | 8.0 s | 21 | 1 |
| N2 | 435 | 4 | 7.5 s | 24 | 2 |
| N1 | 1758 | 5 | 7.0 s | 28 | 2 |

Quick enemies leave one second less and hit 3 softer; heavy ones leave one second more and hit 4 harder.

The kanji numbers are those of the level; hits, timer, damage and look-alikes belong to the place in the run, however high you climb. Reading questions give two seconds more, kanji questions one. Kanji questions always have at least one look-alike where there are enough.

You start with 100 vigor and recover +25 between victories.

## Files

- `index.html` — the markup. Raise every `?v=` number with every release, all to the same number: the offline copy depends on it. The tests fail when a file of the game differs from what is live (`origin/main`) under the same number.
- `kanji.js` — the kanji data. Generated, do not edit.
- `learn.js` — progress, due days, the choice of kanji, question and wrong answers, echoes.
- `settings.js` — the volumes and the fuse, kept in the browser, apart from the progress.
- `help.js` — the ? page: the settings and how it works.
- `title.js` — the five steps, the high scores, the progress book and the collection.
- `duel.css` — the bars, the slip, the answers, the lesson.
- `screens.css`, `ink.js` — the title, book, help, enemy, victory and defeat screens; `ink.js` draws their brushed edges.
- `world.js` — the five places behind the duel, and their weather.
- `fighter.js` — how fighters move and are drawn, the samurai, and the numbers of the five levels.
- `foes/` — the 120 enemies: the first three in `classics.js`, the others in ten files per level (`n5.js`, `n5b.js` … `n5j.js`).
- `music/` — `engine.js` plays the songs and explains how they are written; `songs/` holds one song per N1 boss and the title theme (`title.js`); `bank/` the recorded instruments, packed as scripts so that they also load when the game is opened from a folder. Only the instruments of the current song are loaded, on the title screen also those the coming song begins with. The few recordings the effects use are loaded as well and kept.
- `sound.js` — the sound effects: blow, answer click and gong from recordings (`EFFECTS`), the others synthetic.
- `game.js` — controls and game flow.
- `offline.js`, `sw.js`, `manifest.webmanifest`, `icons/` — offline play and the Home Screen app. The service worker finds its files in `index.html`. The instruments have a number of their own (`BANK` in `music/engine.js`): raise it only when a recording changes. On localhost the worker runs only with `?offline` in the address.
- `tools/build-kanji.js` — builds `kanji.js` from [Nihongo Explorer](https://github.com/totuemmers-cyber/Nihongo-Explorer)'s data; the short meanings, the choice of readings and the kanji too close in meaning are kept in `tools/kanji/`. Example words and components chosen by hand are in `words.js` and `parts.js` there, kanji of different levels too close in meaning in `close.js`; `jmdict.json` is written by the build. Expects that project next to this one: `node tools/build-kanji.js`.
- `test_harness.js`, `tests/` — tests of the rules, the learning logic and the game flow on a simulated clock: `node test_harness.js`, or one part with `node test_harness.js learn`.
- `tools/browser-check.js`, `tools/checks/` — checks layout on many screen sizes, contrast, clicks, keys, sound and offline play in Chrome or Edge: `node tools/browser-check.js --only=duel` (also `echo`, `help`, `title`, `sound`, `offline`; nothing to install). Three or four parts can run side by side, `--part=1/2` splits a long one; more at once slow the clocks and give false alarms.
- `tools/music-check.js` — reads, measures and draws the songs, or exports them as WAV: `node tools/music-check.js raijin all --out folder --wav`.
- `tools/listen.html` — open it in a browser to hear every effect, candidates for the sword blow, and every song at every level.
- `tools/build-samples.js` — builds `music/bank/` from the two sound libraries named under Data. Only needed for new instruments.
- `tools/build-icons.js` — draws the app icons.
- `tools/foe-sheet.js` — pictures of enemies in every pose, for drawing new ones: `node tools/foe-sheet.js sheet.png --level n3`.

## Extending

Add an enemy with `defineFoe({ … })` in `foes/`: level, temper, texts, colours, crest, poses and its own drawing. It joins the draw for its level by itself; an N1 enemy also wants its own song in `music/songs/` (without one it borrows another boss's). Add kanji or change a meaning in `tools/kanji/`, then run `node tools/build-kanji.js`.

## Data

Levels, readings, example words and components come from Nihongo Explorer, whose `CONTENT-SOURCES.md` names its sources, among them KANJIDIC2 and JMdict (EDRDG, CC BY-SA 4.0) and KanjiVG (Ulrich Apel, CC BY-SA 3.0). JLPT publishes no official kanji lists; the levels are the usual approximation. 14 kanji often listed above N4 (耳, 県, 軽 …) are part of the N4 pool. N1 holds the remaining common-use (Jōyō) kanji and about 665 others that everyday words, signs and books use (噂, 鞄, 鰻 …; `n1d.js` and `n1e.js` in `tools/kanji/`). Characters used only in names, and very rare ones, are left out. Other readings and word frequencies come straight from JMdict (EDRDG, CC BY-SA 4.0).

The instruments are recordings from the [Versilian Community Sample Library](https://github.com/sgossner/VCSL) and [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) by Versilian Studios, both CC0 (public domain), among them the pipe organ and the upright piano recorded by Simon Dalzell (Ivy Audio). A Vietnamese đàn tranh stands in for the koto, a strumstick for the shamisen, a concert flute for the shakuhachi, a piccolo for the shinobue, an agogo bell for the kane, and concert, tom and large ethnic drums for the taiko. A small Renaissance organ plays the shō, an oboe the hichiriki, a bowed psaltery the kokyū, sleigh bells the suzu, a harmonica the bandoneon of the bone tango. The songs were written for this game.

## Licence

`kanji.js` and `tools/kanji/jmdict.json` are adapted (selected, shortened, partly rewritten) from [JMdict](https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project) and [KANJIDIC2](https://www.edrdg.org/wiki/index.php/KANJIDIC_Project), © [Electronic Dictionary Research and Development Group](https://www.edrdg.org/edrdg/licence.html), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), and [KanjiVG](https://kanjivg.tagaini.net/), © Ulrich Apel, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Both files are available under CC BY-SA 4.0. The recordings in `music/bank/` are CC0. No licence is given for the code, the drawings and the songs.
