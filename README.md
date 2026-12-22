# The Moonlit Conservatory at Bramblewick Hall

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/indra260/salt-bell-escape-20261221/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/indra260/salt-bell-escape-20261221/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

One glass-domed room, three locks, fifteen minutes of moonlight. A complete
escape-room game that plays offline in a desktop browser from static files:
34 clickable hotspots in a single frame, a keypad cabinet whose code hides on
four plant labels, a brass orrery that opens the skylight so the moonbeam
itself reveals the lever order on the mosaic floor, and a seed vault holding
the glass door key. Inventory of 12 finds, a 16-clue log, tiered hints, a
countdown timer, synthesized sound, and four endings — leave alone, with the
night orchid, with the conservatory cat, or as Bramblewick's new keeper.

## Play

Open `game/index.html` in Chrome, or run `node serve.ts` and visit the local
address it prints. Click anything in the room; `H` asks for a hint, `R`
restarts.

## Layout

- `game/index.html` — the room, HUD, inventory, clue log and lock dialogs
- `game/src/logic.js` — deterministic rules: locks, chain, endings, hints
- `game/src/game.js` — renderer, input, sound, timer, screenshot states
- `main.ts` — hand-in program: copies game + screenshots, writes the dossier
- `screenshots/` — four real renders of the game at fixed story points

MIT licensed. An original room, cast and set of puzzles.
