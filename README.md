# 漢字決闘 · Kanji Duel

A browser-based 2D turn-based dueling game, inspired by classics like *International Karate +* and *Barbarian*, in a Japanese sunset aesthetic. You face **three increasingly powerful warriors**. Each one "attacks" by hurling a **kanji** — choose the correct meaning from three options to land your blow. Answer wrong, or run out of time, and the blade falls on you.

Kanji are drawn from **JLPT N5 & N4**.

## Play

Just open `index.html` in a browser. No build step, no dependencies.

- Optimised for **Safari on iPad in landscape**. (A gentle "please rotate" prompt appears in portrait.)
- Tap an answer to strike. A timer ring around the kanji adds pressure.
- **Background music** (a looping hirajoshi-scale koto line over a taiko pulse) is synthesised live in the browser — no audio files — and intensifies with each enemy. Tap the ♪ button (bottom-right) to mute everything.

## The combatants

Each fighter is drawn procedurally on the canvas, so they match their descriptions:

- **You** — a blue-clad samurai in a horned kabuto with a crescent crest.
- **鬼 Oni** — a red-skinned, horned ogre with wild hair and fangs, swinging a studded iron *kanabō* club.
- **牢人 Rōnin** — a masterless swordsman under a conical straw hat, in a tattered indigo kimono.
- **龍王 Dragon Lord** — black-and-gold lamellar armour, a dragon-horned helm with glowing eyes, a flowing cape and a glowing katana.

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
- `render_preview.js` — renders the player + three enemies to `preview_fighters.png` using the real `Fighter` draw code (`npm i canvas && node render_preview.js`). Dev-only; `canvas` is not a runtime dependency.

## Extending

Add more enemies by appending to the `ENEMIES` array in `game.js`, or add kanji to `kanji.js`. Distractor answers are generated automatically from the other kanji meanings.
