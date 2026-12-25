# 漢字決闘 · Kanji Duel

A browser-based 2D turn-based dueling game, inspired by classics like *International Karate +* and *Barbarian*, in the look of old woodblock prints. You face **three increasingly powerful warriors**. Each one "attacks" by hurling a **kanji** — choose the correct meaning from three options to land your blow. Answer wrong, or run out of time, and the blade falls on you.

260 kanji from **JLPT N5 & N4**. The game remembers what you know and brings back what you miss.

**Play it:** https://totuemmers-cyber.github.io/KanjiDuel/ — or just open `index.html` in a browser. No build step, no dependencies.

## Playing

- Made for **Safari on iPad in landscape**; phones, upright screens, iPad Split View and computers work too.
- Tap an answer to strike, or press **1–3**. **Enter** or **Space** goes on, **P** pauses. A fuse burning around the kanji is your timer.
- **After every answer** the options and the solution stay for a moment, with a **Pause** button whose fuse burns down. Leave it and the duel goes on by itself; press it and everything stays, with readings and example words, until you continue.
- **After a miss** the game shows the kanji with its readings, two example words and the kanji you mixed it up with. That stays longer, and if your time ran out it waits for you. At the end of a run you get a list of everything you missed.
- **Background music** (a looping hirajoshi-scale koto line over a taiko pulse) is synthesised live in the browser — no audio files — and intensifies with each enemy. The ♪ button below the enemy's bar mutes everything and is remembered.
- **The bars:** the enemy's has one segment per hit it takes. From two right answers in a row a flame counts your streak; it burns hotter at 5 and 9.

## How it chooses kanji

- **Which kanji:** mostly new ones and ones you missed last time, now and then one you know. A missed kanji can come back later in the same run; others are not repeated.
- **Known** means right twice in a row. A miss sets a kanji back to the start.
- **Wrong answers** come from the enemy's own levels and never mean the same as the right one (思 and 考 are not offered together). The Rōnin uses one look-alike — a kanji sharing a component — and the Dragon Lord two.

Progress, best streak and the mute setting are stored in your browser only.

## The combatants

Fighters and places are drawn procedurally on the canvas; there are no image files. The light changes with every hit you land.

- **You** — a samurai in blue armour, with a crescent on the helmet and a long red scarf.
- **鬼 Oni** — a red-skinned, horned ogre with wild hair and fangs, swinging a studded iron *kanabō* club. You meet him under the great gate of an autumn pass at sunset.
- **牢人 Rōnin** — a masterless swordsman under a conical straw hat, in a tattered indigo cape, his sword still in its sheath. He waits on a bridge in the midnight rain.
- **龍王 Dragon Lord** — black-and-gold lamellar armour, a dragon-horned helm with glowing eyes, a flowing cape and a glowing katana. He stands on a summit above the clouds as the sun rises.

| # | Enemy | Pool | Hits to defeat | Timer | Damage | Look-alike answers |
|---|-------|------|----------------|-------|--------|--------------------|
| 1 | 鬼 Oni — the Ogre | N5 | 3 | 9.0s | 18 | 0 |
| 2 | 牢人 Rōnin — the Wanderer | N5 + N4 | 4 | 7.5s | 24 | 1 |
| 3 | 龍王 Ryū-Ō — the Dragon Lord | N4 | 5 | 6.0s | 32 | 2 |

You start with 100 vigor and recover +20 between victories.

## Files

- `index.html` — markup, and the styling of the bars, the kanji and the answers. Raise the `?v=` number of the scripts and of `screens.css` with every release.
- `kanji.js` — the kanji data. Generated, do not edit.
- `learn.js` — progress, the choice of kanji and of wrong answers.
- `screens.css`, `ink.js` — the title, enemy, victory and defeat screens; `ink.js` draws their brushed edges.
- `world.js` — the three places behind the duel, and their weather.
- `game.js` — the fighters, audio, controls and game flow.
- `tools/build-kanji.js` — builds `kanji.js` from [Nihongo Explorer](https://github.com/totuemmers-cyber/Nihongo-Explorer)'s data; the short meanings and the choice of readings are kept in it. Expects that project next to this one: `node tools/build-kanji.js`.
- `test_harness.js` — tests of the rules, the learning logic and the game flow on a simulated clock: `node test_harness.js` (about 3 seconds).
- `tools/browser-check.js` — checks layout on ten screen sizes, contrast, clicks and keys in Chrome or Edge: `node tools/browser-check.js` (under half a minute, nothing to install).
- `render_preview.js` — renders the player + three enemies to `preview_fighters.png` (`npm i canvas && node render_preview.js`). Dev-only.

## Extending

Add enemies to the `ENEMIES` array in `game.js`, a place for each to `PLACES` in `world.js`, a crest to `index.html` and their colours to `index.html` (`#hud[data-foe]`) and `screens.css` (`#msgScreen[data-foe]`). Add kanji or change a meaning in `tools/build-kanji.js`, then run it.

## Data

Levels, readings, example words and components come from Nihongo Explorer, whose `CONTENT-SOURCES.md` names its sources, among them KANJIDIC2 and JMdict (EDRDG, CC BY-SA 4.0) and KanjiVG (Ulrich Apel, CC BY-SA 3.0). JLPT publishes no official kanji lists; the levels are the usual approximation. 14 kanji often listed above N4 (耳, 県, 軽 …) are part of the N4 pool.
