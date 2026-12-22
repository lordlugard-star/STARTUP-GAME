# Notes for AI coding tools

Browser game, plain JavaScript modules, no build step, no framework. `public/` is served as is. The owner is a beginner: explain changes in plain words and give exact steps.

## Layout
- `public/sim.js`: all rules and state. No DOM or three.js here. State is plain JSON in `sim.s`, and the UI listens through `sim.on(kind, value)`.
- `public/balance.json`: every number. Change numbers here, not in code.
- `public/story.js`: every line people say, the ideas you can build, the customers and how they like to be talked to. Words and small settings only.
- `public/moments.js`: who you can start as (`PATHS`), the surprise decisions (`MOMENTS`) and the class questions (`QUIZ`). Words and small settings only.
- `public/games.js`: the three small games. `public/phone.js`: the phone's screens. `public/audio.js`: music and sounds, made in code.
- `public/interiors.js`: the inside of each building, its furniture, and the people with a job there. `world.enter(id)` and `world.leave()` swap the room.
- `public/world.js`: three.js scene, camera, clicking, path finding, people. `OFFICES` holds room layouts.
- `public/town.js`: the street. `THEME`, `PLACES` and `PEOPLE` are data meant to be swapped for another town.
- `public/main.js`: connects the two; panels, goals, saving, main loop.
- `public/props.js`, `public/props-basic.js`, `public/art/art.js`: furniture and people, built in code.
- `public/vendor/`: three.js 0.180.0 and the font. Do not edit.

## Rules
- To add an action: add it to `ACTIONS` in `sim.js`, its numbers to `careActions` in `balance.json`, and a pose in `POSE` in `main.js`.
- 1 unit = 1 metre. The office lot is x 0 to 14, z 0 to 9. The street is in front, at larger z.
- Saves live in localStorage under `garage-to-glory-save` (the old game name, kept on purpose: renaming it would lose players' saves). Old saves must keep loading: give new fields a default in `storyFields` or `upgrade` in `sim.js`. `tests/old-save.json` is a real save from before the student story; those players have `school: null`.
- Target machine: 8 GB RAM and 128 MB graphics memory. Join static shapes into one mesh, and avoid large textures.
- Escape anything the player typed before putting it in HTML (`esc`).
- Multiplayer comes later. Keep rules in `sim.js` free of screen code so that a server can run them.

## Story rules
- Money is in FCFA. Day 1 is a Monday.
- Lines marked PLACEHOLDER in `story.js` wait for real ones from the owner.
- To add an idea, add it to `IDEAS` with an `unlock` action and at least one customer with `fit: 2`. The tests check that it can be sold.

- The phone reads `s.log` (messages, through `sim.tell`), `s.feed` (social app) and `s.people` (the first 100, in `CIRCLES`).
- Users only grow by themselves after `circles.spreadAt` people; until then every user comes from a circle, through `sim.join`.

- To add a surprise, add it to `MOMENTS`. A `risk` with `later` tells its result the next morning. The tests try every choice.
- Small games give a bonus once a day and can always be skipped. Their rewards are under `games` in `balance.json`.

## Check
`npm test` plays whole games without a screen. `npm start` serves the game locally.
