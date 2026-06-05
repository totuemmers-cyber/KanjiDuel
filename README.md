# 漢字決闘 · Kanji Duel

A browser-based 2D turn-based dueling game, inspired by classics like *International Karate +* and *Barbarian*, in a Japanese sunset aesthetic. You face **three increasingly powerful warriors**. Each one "attacks" by hurling a **kanji** — choose the correct meaning from three options to land your blow. Answer wrong, or run out of time, and the blade falls on you.

Kanji are drawn from **JLPT N5 & N4**.

## Play

Just open `index.html` in a browser. No build step, no dependencies.

- Optimised for **Safari on iPad in landscape**. (A gentle "please rotate" prompt appears in portrait.)
- Tap an answer to strike. A timer ring around the kanji adds pressure.
- Tap the ♪ button (bottom-right) to mute.

## The three foes

| # | Enemy | Pool | Hits to defeat | Timer | Damage |
|---|-------|------|----------------|-------|--------|
| 1 | 鬼 Oni — the Ogre | N5 | 3 | 9.0s | 18 |
| 2 | 牢人 Rōnin — the Wanderer | N5 + N4 | 4 | 7.5s | 24 |
| 3 | 龍王 Ryū-Ō — the Dragon Lord | N4 | 5 | 6.0s | 32 |

You start with 100 vigor and recover +20 between victories. Your best correct-streak is saved locally.

## Files

- `index.html` — markup, styling, and the HUD/overlays.
- `kanji.js` — the JLPT N5 & N4 kanji dataset (meaning + reading + level).
- `game.js` — canvas rendering (fighters, Mt. Fuji, torii, sakura, rising sun), animation, audio, and game flow.
- `test_harness.js` — a headless Node smoke test that stubs the DOM/canvas and drives the full flow (`node test_harness.js`).

## Extending

Add more enemies by appending to the `ENEMIES` array in `game.js`, or add kanji to `kanji.js`. Distractor answers are generated automatically from the other kanji meanings.
