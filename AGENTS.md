# Notes for AI coding tools

Browser game, plain JavaScript modules, no build step, no framework. `public/` is served as is. The owner is a beginner: explain changes in plain words and give exact steps.

## Layout
- `public/sim.js`: all rules and state. No DOM or three.js here. State is plain JSON in `sim.s`, and the UI listens through `sim.on(kind, value)`.
- `public/balance.json`: every number. Change numbers here, not in code.
- `public/world.js`: three.js scene, camera, clicking, path finding, people. `OFFICES` holds room layouts.
- `public/town.js`: the street. `THEME`, `PLACES` and `PEOPLE` are data meant to be swapped for another town.
- `public/main.js`: connects the two; panels, goals, saving, main loop.
- `public/props.js`, `public/props-basic.js`, `public/art/art.js`: furniture and people, built in code.
- `public/vendor/`: three.js 0.180.0 and the font. Do not edit.

## Rules
- To add an action: add it to `ACTIONS` in `sim.js`, its numbers to `careActions` in `balance.json`, and a pose in `POSE` in `main.js`.
- 1 unit = 1 metre. The office lot is x 0 to 14, z 0 to 9. The street is in front, at larger z.
- Saves live in localStorage under `garage-to-glory-save` (the old game name, kept on purpose: renaming it would lose players' saves). Old saves must keep loading: give new fields a default in the `Sim` constructor.
- Target machine: 8 GB RAM and 128 MB graphics memory. Join static shapes into one mesh, and avoid large textures.
- Escape anything the player typed before putting it in HTML (`esc`).
- Multiplayer comes later. Keep rules in `sim.js` free of screen code so that a server can run them.

## Check
`npm test` plays whole games without a screen. `npm start` serves the game locally.
