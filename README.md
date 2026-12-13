# Glassgarden — Deck of the Drowned Moon

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Vins1206/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Vins1206/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder in a flooded glasshouse, built for the
[make.fun best roguelike deckbuilder bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

You are the Moth-Keeper. Climb eight floors of branching rooms — battles,
elites, rest clearings, a pollen market, mysteries and sunken caches — and
kill **Vesper, the Drowned Moon**, in the dome.

## How it plays

- **Map of rooms:** every floor is a choice of paths; every path ends the run at the boss.
- **Intent-driven combat:** each enemy telegraphs its next move (attack, defend, buff, hex, charge) with exact numbers, so every turn is a plan: block the big hit, weaken the swarm, kill what is charging.
- **Energy and hand:** 3 energy a turn, draw 5, cycle draw → hand → discard → reshuffle. Click a card, click its target — or use keys 1–5, arrows to aim, Enter to play, E to end the turn.
- **Draft and build:** 34 cards (attacks, skills, powers) with poison, vulnerable, weak, thorns, strength, dexterity and regen combos; choose 1 of 3 after every fight, upgrade at rest, prune at the shop.
- **Relics and potions:** 10 relics that bend the rules, 3 potion slots (Z/X/C), gold, events with real choices, and a seeded run you can replay with `?seed=`.

Everything is procedural canvas art and WebAudio — no image or sound files,
no network requests, no build step.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html`.

Hand in the entry (copies `game/` + `screenshots/` to `/output` and writes
`dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page; `game/src/` — one job per file:
  `config` (palette/tuning), `random` (seeded RNG), `cards` (card pool,
  relics, potions, bestiary), `map` (branching rooms), `state` (run, shop,
  rest, events), `combat` (energy, intents, statuses), `sprites` (painted
  creatures), `cardview` (card faces and icons), `render` (every screen),
  `input` (mouse + keyboard), `audio` (procedural sound), `shots`
  (screenshot scenes), `main` (boot and loop).
- `screenshots/` — four real renders of the game (cover fight, map, elite
  draft, boss), staged by `game/src/shots.js` via `?shot=`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

MIT licensed — see `LICENSE`.
