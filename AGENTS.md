# Notes for AI coding tools

Browser game, plain JavaScript modules, no build step, no framework. `public/` is served as is. The owner is a beginner: explain changes in plain words and give exact steps.

## Layout
- `public/sim.js`: the core rules: time, needs, actions, night and morning. No DOM or three.js here. State is plain JSON in `sim.s`, and the UI listens through `sim.on(kind, value)`.
- `public/rules/`: one file per subject (opening, school, courses, classroom, register, campus, alerts, people, selling, surprises, team, way, family, customers, social, calls, jobs, homes, play, pitch, story, tech, calendar, network). Each exports `fields` (what it saves) and `rules` (methods and getters). `SUBJECTS` in `sim.js` joins them into `Sim`; two rules may not share a name. `soon.js` runs a rule later: `this.soon(minutes, 'ruleName', data)`.
- `public/balance.json`: every number. Change numbers here, not in code.
- `public/story.js`: every line people say, the ideas you can build, the customers and how they like to be talked to. Words and small settings only.
- `public/moments.js`: who you can start as (`PATHS`), the surprise decisions (`MOMENTS`) and the class questions (`QUIZ`). Words and small settings only.
- `public/classroom.js` and `public/subject-tasks.js`: what pops up in class, for every subject and for one. `rules/classroom.js` picks the cards (`newCard`), `rules/register.js` has the list with the names, `ui/classroom.js` shows them. To add one, add it to the words file; the tests check it. A new kind of card also needs an entry in `odds` under `classroom` in `balance.json`.
- `public/tech-events.js`: the events at the hub and on which day of a cycle of 28 days (`EVENT_DAYS`), rules in `rules/calendar.js`. `agenda(day)` is the one place that says what is known about a day: put new dated things there. `public/builders.js`: builders, investors and the levels of a founder, rules in `rules/network.js`. `founderLevel` decides who answers and who can be hired (`staff.tiers` in `balance.json`). Screens: `ui/calendar.js`, `ui/network.js`.
- Notifications: `this.alert({ kind, title, text, go, need })` in `rules/alerts.js` puts one in the list; `need` lets it come up on the screen. `this.tell(who, text, need)` does it for messages. Never open a window or a pop-up for something that can wait: the owner wants few interruptions. In `main.js`, things that come by themselves go through `calm()` and `comes()`.
- `public/ui/todo.js`: the things to do now. An entry in `THINGS` has `when` (can you do it?) and `go` (do it).
- `public/apps.js`: what each product shows on your dashboard: features, customer messages, activity. `public/teamwork.js`: the team chat. `ways.js` (alone or with a team), `family.js` (money from Dad), `lessons.js` (`COURSES`, the `SUBJECTS` in them, and what each does for a startup), `schools.js` (the universities and classmates), `jobs.js`, `social.js`, `calls.js` and `pitch.js`: the words for school, work, the social app, phone calls and Pitch Night.
- `public/ui/`: the windows. `state.js` holds what they share (`g`), `windows.js` is the list of windows, `parts.js` has the small pieces, and `phone.js` and each app (`dashboard.js`, `teamchat.js`, `school.js`, `enrol.js` (choosing a school, a course and its subjects), `jobs.js`, `social.js`, `call.js`) have their own files with their own buttons. `games.js` is the small games at work, and the papers at school, `gamehouse.js` the windows of the game house, `pool.js` and `rush.js` two games with their own 3D scene (`world.setShow`), `audio.js` the sound, `music.js` the Music app.
- `public/opening.js`: the words of the opening (family chat, torch, Dad's first call). `public/ui/opening.js` runs it: `talk` is the whole conversation from top to bottom, `stage` sets the camera and the light for each opening window. `world.setPower` makes the light go or come back, `world.shine` is the torch, `world.setFrame` a fixed picture. A mesh called `plugged` shines only with electricity. `rules/opening.js` keeps your answers and sends the fees.
- `public/ui/tips.js`: the small tips. `TIPS` is in order: the first one that is true is shown.
- `public/tracks.js`: the songs and which one plays where (`SCENES`, `sceneOf`). `tools/music.py` holds the notes and makes the files in `public/music/`; it needs Python, not the game. Keep `public/music/LICENSE.txt` with them.
- `public/pool.js`: the rules and physics of pool, without drawing. `public/play.js`: the people you play against.
- `public/interiors.js`: the inside of each building, its furniture, and the people with a job there. `world.enter(id)` and `world.leave()` swap the room.
- `public/world.js`: three.js scene, camera, clicking, path finding, people. `OFFICES` holds room layouts.
- `public/campus.js` and `public/lecture-hall.js`: your university from the street, and the walls, floor and things inside. The plan of the hall (seats, people) is `school` in `interiors.js`. Its name and colours come from `look` in `schools.js` through `world.setCampus`.
- `public/student-room.js`: the first home. `LAYOUT` is its entry in `OFFICES`, `makeShell` builds its walls, floor and window, and `addItems` adds its things to the art set. In `world.js` a layout with `shell` skips `plainShell`, `sunAt` makes the sun come through the window, `bulbs` are the lights at night (x, y, z, strength, reach), `models` swaps furniture, and `desksWhenHired` waits with the desks of the team. Give the next home its own file in the same way.
- `public/villa.js`: the villa, built the same way. `estate` means it brings its own low walls, `z0` lets it go further back than z = 0, `view` is the middle and size for the camera, `blocks` are walls you cannot walk through. `up` is the upper floor: its height, the `route` up the stairs, its `area` and its `items`. The walking map is flat; `climb` in `world.js` adds the stairs, and upstairs people walk straight to the thing, so keep the way free.
- `public/flat.js`, `public/studio.js`, `public/loft.js`: the homes in between, one file each, built like the villa. Names of things are shared by the whole game, so they start with the name of the home. `models` also takes `oldSofa` (stands in the `sofa` place until you buy one) and `chair2` (goes with the better desk).
- `public/setup.js`: the setup on your desk (computer, screens, light, keyboard, chair), placed from the `desk: { w, d, y }` that each home's desk returns. What normally lies on a desk goes in `onTop(G)`, so the setup can take its place. `setup-screens.js` paints what the screens show, on one small canvas. `world.live(dt, data)` moves it all, `world.showDesk()` goes close to it for the picture in the Homes app, and `world.showDesk({ live: true })` puts the camera at the desk while you work there (angles in `SHOTS` in `world.js`, started by `goToDesk` in `main.js`). The rules are in `rules/tech.js`, the page in `ui/tech.js`. `setup-furniture.js` has the desks and chairs and the list of colours, `stickers.js` the drawings of the stickers, `setup-stickers.js` prints them on things, and `ui/customize.js` is the page where you choose. `world.equip(own)` shows a new setup without building the room again.
- `public/projects.js`: the words of the big projects, three for each idea. `power` is the computer it needs. Hours and rewards are under `projects` in `balance.json`.
- `public/surface.js`: painted floors and walls joined into one mesh, `bricks` for brick walls and `glows` for painted lamp light. Every home uses it.
- `public/town.js`: the street. `THEME`, `PLACES` and `PEOPLE` are data meant to be swapped for another town.
- `public/main.js`: connects the rules, the world and the windows; goals, saving, main loop. `CLICKS` holds what every `data-do` button does.
- `public/props.js`, `public/props-basic.js`, `public/art/art.js`: furniture and people, built in code.
- `public/vendor/`: three.js 0.180.0 and the font. Do not edit.

## Rules
- To add a subject: a new file in `rules/`, a line in `SUBJECTS`, its numbers in `balance.json`, its words in a words file, a test. To add a window: an entry in `WINDOWS` and its buttons in `CLICKS`.
- Write every change in `CHANGELOG.md`, in plain words, for the owner. The owner also wants `FEATURES.md` kept up to date: every new feature gets a line with its impact on the game, and a line is corrected when a change makes it untrue.
- To add a thing to buy: an entry under `shop` in `balance.json` with its `group` (`equipment`, `decoration` or `travel`), its words in `SHOP_TEXT` (`ui/parts.js`) and its drawing in `DRAW` (`ui/homes.js`). A home needs a picture `public/homes/<id>.webp`, 640 by 400.
- To add something to the desk: an entry under `shop` with `group: "tech"` and its `slot`, its shape in `setup.js`, its words and drawing in `ui/tech.js`. For later: trading needs `sim.has('tradeScreens')`.
- To add an action: add it to `ACTIONS` in `sim.js`, its numbers to `careActions` in `balance.json`, and a pose in `POSE` in `main.js`.
- 1 unit = 1 metre. The office lot is x 0 to 14, z 0 to 9. The street is in front, at larger z.
- School: `rules/courses.js` has the semester, the register, the CA and the exam; `rules/campus.js` has the university, school points, favours and classmates. `planOf(day)` is the one place that says what happens at school on a day. `boost(id)` is how much a subject helps now; the rule that it helps asks for it. Both ways to play must be able to win: `tests/sim.test.js` plays with and without class.
- Saves live in localStorage under `garage-to-glory-save` (the old game name, kept on purpose: renaming it would lose players' saves). Old saves must keep loading: give new fields a default in `storyFields` or `upgrade` in `sim.js`. `tests/old-save.json` is a real save from before the student story; those players have `school: null`. If you take something out of a words file, `dropGone` in `sim.js` takes it out of old saves; add new kinds of things there. A save that cannot be opened is moved to `garage-to-glory-save-broken`.
- Target machine: 8 GB RAM and 128 MB graphics memory. Join static shapes into one mesh, and avoid large textures.
- Escape anything the player typed before putting it in HTML (`esc`).
- Multiplayer comes later. Keep rules in `sim.js` free of screen code so that a server can run them.

## Story rules
- Money is in FCFA. Day 1 is a Monday.
- Lines marked PLACEHOLDER in `story.js` wait for real ones from the owner.
- To add an idea, add it to `IDEAS` with an `unlock` action and at least one customer with `fit: 2`. The tests check that it can be sold.

- The phone reads `s.log` (messages, through `sim.tell`), `s.feed` (social app) and `s.people` (the first 100, in `CIRCLES`).
- Users only grow by themselves after `circles.spreadAt` people; until then every user comes from a circle, through `sim.join`.

- The story is in `chapters.js` (words) and `rules/story.js`. A scene is a surprise with `day`, `when`, `mark` and `echo`; `mark` is what people remember, and later scenes read it as `m`. Every scene needs one answer that costs no money. `tests/story.test.js` plays 250 whole stories and fails if an answer can never happen.
- To add a surprise, add it to `MOMENTS`. A `risk` with `later` tells its result the next morning. The tests try every choice.
- To add a Pitch Night question, add it to `PITCH_QUESTIONS` in `pitch.js`, with one answer worth 2. `when` decides who gets it, from the facts in `pitchFacts`. The points are under `pitchNight` in `balance.json`.
- The team works in `teamWork` (`rules/team.js`), a little on every tick between `staff.fromHour` and `staff.toHour`. `p.done` holds what a person really changed today; pay, the 17:00 message and the report all read it.
- Small games give a bonus once a day and can always be skipped. Their rewards are under `games` in `balance.json`.

## Check
`npm test` plays whole games without a screen. `npm run test:browser` opens the real game in laptop and phone size and looks at every window (it needs Playwright, see the top of `tests/browser/smoke.mjs`). `npm run lint` finds misspelt names. `npm run format` tidies the layout of the code. `npm start` serves the game locally. GitHub runs both tests and the lint on every change.
