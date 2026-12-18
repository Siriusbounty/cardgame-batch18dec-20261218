# Potion Pantry

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Siriusbounty/cardgame-batch18dec-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Siriusbounty/cardgame-batch18dec-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A browser card duel against **Chef Grumbletum**, the goblin who guards the
last jam tart. Pick 2–3 ingredient cards — Fire ▲, Water ●, Leaf ◆, Star ★,
each with a printed energy cost and power — and brew them into one potion.
Same-shape pairs hit hardest (Ember Bomb, Healing Draught, Barkskin Shield,
Starlight Fizz); mixed pairs do tricks (Steam Scald weakens his telegraphed
attack, Pepperfire burns, Lucky Clover banks energy); three of a kind is a
grand potion, and three different families make a Pantry Surprise.

The goblin always shows his next move in the intent banner, in a readable
rhythm that speeds up when he is hurt — so every turn is a choice: shield
the slam, weaken it with steam, heal through it, or race him. Energy
refills each turn, hands refill to five, and the first cook to drop the
other to 0 life wins the tart.

## Play it

Open `game/index.html` in any desktop browser — it is plain static files,
no build step, no network. Or serve the folder:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

Mouse, or keyboard: `1`–`5` pick cards, `B` brew, `E` end turn,
`Enter` start / play again, `R` restart.

Screenshot presets (real game states): `index.html?screen=title`,
`?screen=table`, `?screen=win`, `?screen=loss`.

## Hand it in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`
with the vendored make.fun library in `vendor/makefun-game.ts`.

## Layout

- `game/index.html` — title, table, and ending screens
- `game/src/ingredient-deck.js` — the four ingredient families and the deck
- `game/src/potion-recipes.js` — what every combination brews (pure, testable)
- `game/src/goblin-chef-ai.js` — the telegraphed intent rhythm
- `game/src/duel-state.js` — turn flow, energy, damage, win/loss
- `game/src/render-table.js` — plates, hands, cauldron preview, splash
- `game/src/input-controls.js` — keyboard controls
- `game/src/sound-effects.js` — synthesised WebAudio kitchen noises
- `game/src/main.js` — screen flow and wiring
- `screenshots/` — title, table, win, and loss, rendered from the game itself
