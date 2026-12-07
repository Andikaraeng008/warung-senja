# Warung Senja — The Night the Lanterns Went Out

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Andikaraeng008/warung-senja/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Andikaraeng008/warung-senja/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete three-act point-and-click story set in an Indonesian night-market
warung. Nara must light the paper lantern, persuade Miko the cat to surrender
Grandmother's last recipe page, cook Soto Senja in the correct order, and serve
Pak Darma the ferryman before the market closes.

## Play

Serve `game/` with any static HTTP server and open `index.html` in desktop
Chrome. The game is vanilla JavaScript and Canvas: no libraries, image assets,
fonts, sounds, or network requests.

- Click a hotspot and Nara walks there before acting.
- Click an inventory item, then a target, to use it.
- `Tab` cycles hotspots; `Enter` or `Space` activates or advances dialogue.
- `1`–`8` select inventory items; `H` spends one of three contextual hints.
- Wrong combinations produce story-specific answers, never a dead end.

## Structure

- `game/src/scene-art.js` — dusk market, warung, lantern, stove, and props.
- `game/src/character-art.js` — Nara, Pak Darma, Miko, and crowd silhouettes.
- `game/src/puzzle-rules.js` — hotspots, inventory use, and the three acts.
- `game/src/story-dialogue.js` — dialogue, NPC memory, objectives, and hints.
- `game/src/interface-art.js` — HUD, inventory, dialogue, title, recipe, finale.
- `game/src/main.js` — input wiring, walking, screens, and the render loop.
- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  writes `dossier.json` with the kit's `buildDossier`.

## Verification

- Chromium playthrough with real mouse clicks reached the finale with
  0 hints and a three-star rating; wrong-use, hint, Tab, and inventory-key
  paths were exercised separately.
- Four 1280×720 JPEG screenshots are real renders of this game and are each
  below the 256 KiB limit; the cover recapture was byte-identical.
- `main.ts` was run twice into separate output directories; the outputs and
  `dossier.json` matched byte for byte.
- The local kit check passes competition, snapshot, license, and entrypoint
  checks. Transcript, GitHub repository, and submission checks remain for the
  bundle/repo/submit stage.
