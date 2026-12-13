# Ember & Ink

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/daivekn/ember-and-ink-makefun/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/daivekn/ember-and-ink-makefun/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

An original roguelike deckbuilder for desktop Chrome, entered in the
[make.fun roguelike deckbuilder bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
You are the last cartographer of a flooded archive. Bind storm, tide and
candlelight into a deck, climb eight rows of drowned rooms on a branching
map — combat, elites, shops, rests and strange events — and take the last
dry page from the Drowned Curator.

## The game

- **36 cards** across three archetypes: Kindle (burning damage over time
  that feeds bonus-damage payoffs), Block engines (armor that converts to
  attack), and draw/energy tempo chains. Every card upgrades.
- **Telegraphed enemies**: 9 original creatures (Paper Moths, Brine Hounds,
  a Lantern Wraith, two elites and the boss) always show their next move —
  attack amount, hex or guard — before you commit a card.
- **A branching room map** that ends at the boss, with guaranteed rest,
  shop and elite rooms; every skipped path is a reward you never see.
- **10 relics, card rewards, a shop with card removal, rest-site upgrades
  and event choices**, all seeded: share a seed, replay the exact run.
- Synthesized sound (no audio files), keyboard + mouse, fully offline.

## Play

Serve the `game/` folder with any static server and open `index.html`:

    node serve.ts
    # then open http://localhost:8080

Or run the entry program, which copies `game/` and `screenshots/` to the
output directory and writes the judge dossier:

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

## Controls

- **Click** cards, enemies and rooms — or **1–9** to play a card, then click
  a glowing enemy to target it
- **E / Enter** — end turn · **D** — view deck · **H** — help · **M** — mute
- **← →** — cycle the selected card · **Esc** — close / deselect

## What is in the screenshots

1. `1-combat.jpg` — mid-fight: hand of five, 3/3 energy orbs, draw pile,
   two enemies showing Attack 9 / Attack 10 intents, Kindle and
   Vulnerable chips, relics in the top bar.
2. `2-map.jpg` — the branching room map halfway up the climb, walked path
   in amber, reachable rooms glowing teal, the Curator at the top.
3. `3-reward.jpg` — elite spoils: gold, a relic, and a draft of three
   rare cards (or skip to stay lean).
4. `4-boss.jpg` — the Drowned Curator telegraphs Attack 18 with a moth
   beside him; a rare-heavy hand and two powers in play.

The staged scenes are deterministic (`?shot=combat|map|reward|boss`, see
`game/src/shots.js` and `shots.json`) so the screenshots are real renders
of the game's own code.

## Layout

- `game/` — the playable game (static files, no build step, no network)
- `screenshots/` — 4 JPEG renders of the game
- `main.ts` — the Node 22 entry program (copies the game + dossier)
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged
- `serve.ts` — a tiny local static server for play-testing

MIT licensed. Original idea, art, sounds and names.
