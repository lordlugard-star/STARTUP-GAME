# Architecture

The game is a set of plain JavaScript modules in `public/`, served without a build step. It has four layers:

| Layer | Where | What it does |
|---|---|---|
| Rules | `sim.js`, `rules/` | Time, money, school, the company. No DOM, no three.js. |
| Content | `balance.json`, `story.js` and the other word files | Numbers, dialogue, events. |
| World | `world.js`, `town.js`, the homes, `art/` | The 3D scene, camera, clicking and path finding. |
| Screens | `ui/` | The phone, its apps and all other windows. |

`main.js` connects them. It runs the main loop, saves the game, tracks the goals and routes every `data-do` button through `CLICKS`.

## Rules

The whole state is plain JSON in `sim.s`. The screens listen through `sim.on(kind, value)`.

Each file in `rules/` covers one subject and exports `fields` (what it saves) and `rules` (methods and getters). `SUBJECTS` in `sim.js` joins them into one `Sim` class, so two rules may not share a name. `this.soon(minutes, 'ruleName', data)` runs a rule later, even if the game was closed in between.

Some places are the single source for a question:

- `planOf(day)` in `rules/courses.js`: what happens at school on a day.
- `agenda(day)` in `rules/calendar.js`: everything known in advance about a day.
- `boost(id)`: how much a university subject helps the startup now.
- `founderLevel` in `rules/network.js`: who answers you and who can be hired.
- `compute` in `rules/machines.js`: how strong your desk and your machines are together. `plugged` says which machines have a socket.
- `book(n, id, name)` in `rules/book.js`: the only way to change `s.cash`. It also writes the line that the player reads every morning. A new reason needs an entry in `BOOK` (`money-book.js`). Money that moved without it shows as "Other".
- `schoolOpen` in `rules/school.js`: if you can go into the school now.
- `teamWork` in `rules/team.js`: staff work, added on every tick. `p.done` holds what a person did today, and pay, messages and reports all read it.

- `here` in `rules/team-life.js`: who is in the office at this moment. `atWork` in `rules/team.js` is everybody who works today.

Users come from known people first, through `sim.join` and the circles in `CIRCLES`. Strangers come through `sim.arrive`. Growth by itself starts after `circles.spreadAt` people.

### Where people come from

`rules/traffic.js` keeps who came from where in `s.traffic`, `traffic.js` has the words.

- Every rule that brings people names a source from `SOURCES`: `join(circle, n, source)` or `arrive(n, source)`. A new way to get users needs an entry there.
- `aboutN(n)` turns "about n people" into a number that surprises: often nobody, now and then a crowd. Mentions, posts and hype use it.
- `luckOf(p)` in `rules/team.js` is the same for the day of a promoter.
- `FLOODS` are the days when many come at once (spoilers). `trafficMorning` decides, `floodTick` lets them in, `floodKnown` tells where they came from. To add one, add an entry to `FLOODS`.

### Ads

`rules/ads.js` runs the ads in `s.ads`, `ads.js` has the audiences and the ready words, `ui/ads.js` the app. `adTick` spends the money with the clock and turns it into people who saw it, tapped and stayed. `adTaste` says which words work for whom, mixed once for each game. How much a group needs the idea comes from `fit` in `story.js`. An ad is also a post in `s.feed` with `ad` set. A new idea needs some lines in `LINES` for every angle.

`adForecast` says before you pay what an ad may bring, and `advisedAd` picks the best one. They use only what the player can know: `adKnown` is how words did on a group in the ads before, and it is `null` when nobody tried them. When `adTick` changes, change `adForecast` too.

### Notifications

Every tap goes to `sawPage`, which marks the notifications of that page as read, whichever way the player got there.

`this.alert({ kind, title, text, go, need })` adds a notification, and `this.tell(who, text, need)` does it for a message. Only those with `need` come up on the screen. One with `once` comes up soon, takes the place of an older one about the same page, and never comes back. Nothing that can wait should open a window or interrupt play. In `main.js`, things that appear by themselves go through `calm()` and `comes()`.

## Content

| File | Holds |
|---|---|
| `balance.json` | Every number |
| `story.js` | Product ideas, customers, contacts and their lines |
| `opening.js` | The opening scene |
| `chapters.js` | The five-chapter story |
| `frontier.js` | The frontier story: AI news, what AI cannot do, and its scenes |
| `machines.js` | Vidya, what it sells, and what can break |
| `laptop.js` | What is on the laptop screen: questions about your app, code, small AI models |
| `live.js` | The people you record live: looks, places and words |
| `progress.js` | The big moments that you can tell people about, the ready posts and the answers |
| `offers.js` | Showing your AI, the letters of the labs with their small print, and every ending of that story. Spoilers |
| `night.js` | The training nights: what goes wrong, the fixes, what builders say, and how a good or a failed AI answers |
| `ads.js`, `traffic.js` | Ads: who sees them and what they say. Where people come from, and what a promoter tells you. Spoilers |
| `programs.js` | Your programs in Python: the sentences that write them, what people answer, the messages that come in |
| `training.js` | Training your own AI: where examples come from, what can be wrong with a recording, and its sounds |
| `founder-posts.js` | What builders and investors from `builders.js` post on Social |
| `world-stories.js` | The stories that run on Social by themselves, and what people write when something happens |
| `world-people.js` | Names, jobs, towns, apps and comments that the game mixes into people |
| `moments.js` | Starting characters, surprises, class questions |
| `lessons.js`, `schools.js` | Courses, subjects, lecturers, universities, classmates |
| `classroom.js`, `subject-tasks.js` | What happens during a class, in general and for each subject |
| `apps.js`, `projects.js` | Dashboard text, product features, big projects |
| `teamwork.js`, `team-life.js` | Team chat: problems that wait for you, and the day of the team: work, being stuck, help, talk |
| `ways.js`, `family.js` | Working alone or in a team, money from home |
| `finance.js` | Ferdinand, the finance manager: what he understands, and his words |
| `computers.js` | How your computer feels: the old laptop that hangs, the first start of a new one |
| `desk-asks.js` | What your team shows you in the office, your answers and what comes of them |
| `backers.js` | Investors after the deal: promises, questions, what they say |
| `secretary.js` | Colette, the secretary: her duties, the orders that she understands, and her words |
| `orders.js` | What you can tell Naya to do, how she understands it, and what she says |
| `manager.js` | Naya, the social media manager: her attributes, skills, posts and answers |
| `money-book.js` | The name and the reason of every line in the money list |
| `jobs.js`, `social.js`, `calls.js` | Jobs, the social app, phone calls |
| `reports.js` | What is revenue, the groups of spending, and what investors look at |
| `letters.js` | The lines of the letters that investors write about a month |
| `raising.js` | Companies that raise money for you, the funds and their questions. Spoilers |
| `pitch.js`, `builders.js`, `tech-events.js` | Pitch Night, investors and builders, events at the hub |
| `play.js` | Opponents at the game house, and the words for fouls |
| `tracks.js` | Songs and where each one plays |

Money is in FCFA, and day 1 is a Monday.

In `chapters.js`, a scene is a surprise with `day`, `when`, `mark` and `echo`. `mark` is what people remember, and later scenes read it as `m`. The scenes in `frontier.js` have the same shape. `rollFrontier` in `rules/frontier.js` decides once for each game which of them give you your ideas, and in which order.

### The world on Social

`rules/world.js` runs its own clock, `worldTurns`, through `soon`. It keeps some stories from `TALES` going at once. Each story has steps, and `taleStep` writes the post of a step, does what it changes, and plans the next one.

- `happened(what)` tells everybody that something took place. Stories with it in `on` jump to a step, stories with it in `after` begin, and people write a line from `ECHO`.
- What the player does arrives there too. `WATCH` counts some numbers, and when one goes up, it happened. No other file has to call it.
- To add a story, add an entry to `TALES`. The top of `world-stories.js` explains the fields, and `tests/world.test.js` finds a step that cannot be reached or a name that does not exist.

### The laptop and the Shop

- `ui/laptop.js` draws the laptop screen, and `rules/laptop.js` decides what a click gives: `laptopClick` helps the work that goes on now, `startRun` and `trainTick` train a small model.
- `ui/shop.js` lists what Vidya sells, and `ui/machines.js` shows one machine from close by. `machines.js` has their words, `shop` in `balance.json` their prices.

### Your programs in Python

`python.js` reads and runs a small Python: `for`, `if`, `elif`, `else`, sums, texts, f-texts and calls. It knows nothing of the game. `parse` makes a tree, `run` walks through it with only the names that you give it, and `explain` says each line in plain words. What the player types never runs as JavaScript, and a program that does not stop is stopped (`MOST_STEPS`).

- `PROGRAMS` in `programs.js` has the programs. `code` makes the Python from the choices of the sentence. To add one, add an entry there and its sentence in `ui/programs.js`.
- `runProgram(id, { dry, auto })` in `rules/programs.js` runs one on the people of `codePeople`, some of your users by name. `codeWeight` says for how many one name stands. `dry` only looks and changes nothing.
- `codeSend`, `codeReply` and `codeCall` decide what a message does to one person. `codeTone` reads how a text is written. A new function for the player goes into `names` in `runProgram`, `SAY_IT` and `CAN_USE`.
- `s.python.away` counts who went quiet, so nobody comes back who did not leave. `pays` and `helped` are what the programs do for the money (`easyPayShare`) and for the users who stay (`codeKeeps`). Both fade when a program does not run.
- `payBites` in `rules/pay-button.js` stops the payments on a day with many bugs, and `payPart` takes it off the income.

### The day of the team

`rules/team.js` has hiring, pay, output and the chat itself. `rules/team-life.js` has the day around it, and `ui/teamchat.js` draws the chat, the list and the page of a person.

- `planArrivals` decides in the morning when each one comes, `signIns` writes them in. `restDays` in `balance.json` are the free days.
- `p.task` is a piece of work. `taskWork` moves it on with the same work that gives points. `workKind` says which kind there is to do.
- `getStuck` starts a problem. `mateHelps`, `solved` and `findsOut` run later through `soon`, and `stillStuck` stops them when it was solved in the meantime.
- `handsNeeded` says which job is missing. The entry with `hands` in `ISSUES` asks for it.
- `unused(key, list)` picks a line that was not said yet, and `fill` puts the real names and numbers in. To add talk, add a line to `team-life.js`; `LIVE_TALK` has a `when`.
- The clock runs while the chat is open, as on the laptop. `ui/livepage.js` lists the phone pages that do this, and draws only what changed.

### The social media manager

Naya is a member of the team with the role `social`. `manager.js` has her words, attributes and skills, `rules/manager.js` what she does, `ui/manager.js` her page in Social, and `manager` in `balance.json` her numbers.

- `managerTick` does one thing at a time while she is at work. It goes through `SKILLS` in order, and calls `does_<skill>`, which returns true when it did something. To add a skill, add an entry to `SKILLS` and a rule with that name.
- `managerDoes(skill)` says if something is hers. What makes a notification or a number on an app asks it first, see `newForYou` and `unreadForYou`.
- `leftForYou` lists what only the player can decide. `isHers` says whose messages she may read.
- She uses the same rules as the player (`answerComment`, `remark`, `post`, `writeInvestor`), with a last argument that says it was her. Then the needs of the player do not change.

### Orders for Naya

You write to her as to Colette, and `ui/secretary.js` draws both chats (`WHO`). Her chat and jobs are in `s.orders`.

- `understands(t, text)` in `rules/orders.js` turns your words into jobs, more than one at a time. `JOBS` in `orders.js` has how she hears each one. To teach her one, add an entry there, a rule `order_for_<name>`, and a line in `tests/orders.test.js`.
- `ordersTick` does the jobs one step at a time, before her normal work. A step returns true when it did something, and false ends the job.
- Answers come later through `soon` (`orderAnswer`, `linkAnswer`). `jobHears` counts them, and `jobEnds` tells you when the last one came.
- Private investors are only an offer in `s.orders.offers`. `whyAngel` says when the next one would talk to you.

### Words that do not repeat

`vary(key, list, more)` in `rules/words.js` takes the next line from a list of a word file. You read every line that fits before one comes back, and then the oldest come first. `s.heard` remembers it for each `key`.

- A line is a text, or `{ text, when }` when it only fits sometimes: `when: S => S.s.bugs >= 5`.
- `{words}` are filled with what is true now, see `trueWords`. `more` has the ones that only this line knows.
- `varyParts` puts one line of each list together, so a few lines make many texts. `addMore` is for something extra: when you read all of it, there is a pause.
- To add variety, add lines at the end of a list. No rule has to change. `tests/words.test.js` finds a word that is not known.

### Several products

One startup can run more than one product. The team, the chat, the money, the office and your part of the company are shared. The rest belongs to a product: the list is `OWN` in `rules/products.js`.

- The product in front is spread over `s` (`s.users`, `s.level`, ...), so most rules do not know that there are more. The others wait in `s.parked` with the same fields.
- `inside(id, fn)` puts another one in front for a moment. `each(fn)` does it for all, `total(fn)` adds up. Use `each` for whatever happens by the clock.
- A new field of a product goes into `OWN`. What is done once a day in a product goes into `s.daily`, not `s.today`.
- A rule for later (`soon`) that is about one product goes into `LATER`. Then it remembers for which one it is.
- Notifications about a page of one product get `in:<id>,` in front of their button. `alert` does that by itself, see `PAGES`.
- `p.on` on a person has the products they work on, `p.task.in` the one of now. `forTask(p, fn)` runs a rule for that one.
- `productBar` in `ui/products.js` is the row of buttons to change. Put it on every page that shows one product.

### Companies that raise money

`raising.js` has the companies (`RAISERS`), the funds (`FUNDS`) and what they ask, `rules/raising.js` the rules, `ui/raising.js` the Funding app and its windows, and `raising` in `balance.json` the numbers. `s.raise` is the search that runs, `s.rounds` the money that was raised.

- Each fund in `s.raise.leads` goes from one state to the next: `todo`, `wrote`, `meet`, `thinks`, `offer`, `checks`, and `no` or `out` at any point. Every step is a rule that `soon` calls with the number of the search and the fund. `leadOf` returns nothing when the search is over or the fund is in another state, so an old step can never do something.
- `raiseSoon` waits for the hours in which offices are open.
- `raiseStrength` is the one place that says how good your startup is for a round, and what is weakest. The reason of a no comes from it (`NO`).
- A visit uses `writeQuestion` of Pitch Night. The investor is a visitor in the world, with `look` from `FUNDS`.
- To add a fund, add an entry to `FUNDS`. To add a company, add it to `RAISERS` and to `raising.firms`.

### Revenue reports

`rules/reports.js` keeps one entry for each month in `s.reports.months`. Nothing is counted a second time: every morning `reportsMorning` adds the list of `book` from the day before.

- `periods(kind)` gives the months, quarters or years, with today in the last one. Quarters and years are months added up.
- `REVENUE` and `SPENT` in `reports.js` say what a line of the money book is. A new entry in `BOOK` belongs in one of them, or it shows as "Other".
- `checksOf` is the one place that says what investors think of a period, and `booksCheck` makes one mood of it. `raiseStrength` uses it, and so does `monthEnds`, which writes the letter of an investor.
- `letters.js` has the lines of those letters, and `reportLetter` puts one together. To add variety, write a line in one of its lists.

### The price

`s.price` is what one user pays a month, in FCFA. 0 is free, and `null` means that the player never chose, so it follows the usual price of the level.

- `rules/price.js` has everything about it. `priceInfo` reads the curve in `balance.json`: how many pay, come and leave at so many times the usual price.
- `priceForecast(n)` uses the same formulas as the night (`leavingPart`, `joining`). `advisedPrice` tries prices and takes the one that earns the most in 30 days.
- `waysToEarn` lists what would bring more money, with how much.
- What a user brings is `incomePerUserPerDay` of the level. If you change it, scale the prices in older saves, as `upgradePrice` does with `before48`.

### Calm

`rules/calm.js` has two things. `musts` lists what you must not miss now, the most important first; `mustNow` is the one that `#must` shows, and the clock waits for it. `COMES` says when each app comes to the phone. To add something that nobody may miss, add it to `musts` and to `mustsAhead`, and Colette reminds you by herself. The goals are in `ui/goals.js`.

### Your team in the office

`rules/desk-asks.js`: `deskMorning` picks who waits for you, `startDeskAsk` opens a scene, `answerDesk` puts `deskNews` on the list of `soon`. To add a scene, add it to the end of `ASKS`: the tests try every answer. In `main.js`, `mateArrives` walks the person to you.

### Investors after the deal

- Every deal calls `newBacker` in `rules/backers.js`. Never change `s.own` for an investor without it.
- `s.promise` is `{ kind, size, want, day }`. `promiseNow(kind)` reads the real number. To add a kind, add it to `PROMISES`, `promiseNow` and `promiseOf`.
- The week: `backersMorning` adds up the money book, `startReview` takes their part and asks, `weekEnds` decides what the promise brings.
- `whyBackers(cost, yours)` must stand in every rule that spends big money, and `whyNewMoney` in every rule that raises some.

### The finance manager

`rules/finance.js` keeps the last seven days of the money book in `s.fin.days`. `finOrder(text)` works like `secOrder`: the first entry of `ORDERS` (`finance.js`) that fits, then `money_<name>`.

### The secretary

Colette is a member of the team with the role `secretary`. Everything is in `s.sec`.

- `secOrder(text)` reads what you typed. The first entry of `ORDERS` (`secretary.js`) that fits wins, and `order_<name>` returns her answer. To teach her something, add an entry and a rule with that name, and a line in `tests/secretary.test.js`.
- `KINDS` in `rules/secretary.js` has every question that she can ask: when, the words, the choices, and what she takes when she may decide. She has one open question at a time, `s.sec.q`, and it goes away when `still` is false.
- `secTick` looks around while she is at work. `secHandles(duty)` says if something is hers, and then it is not a notification.
- `canSpend` keeps money for some days, whatever she may decide.
- `ui/secretary.js` draws over the game and not in a window, so it also works at the pool table. `playTick` in `rules/play.js` lets the time of the game go by there.

### Pool

Four files, and only the last one knows the screen:

- `pool-physics.js` moves the balls. Each has a speed, a roll (`rx`, `ry`) and a side spin. `cloth` turns sliding into rolling, `rail` and `kiss` are the two kinds of contact. The cushions and pockets are data (`CUSHIONS`, `POCKETS`), and the table on the screen is built from the same data.
- `pool.js` has the rules of 8-ball. `settle` is the only place that decides who plays next and who wins. The steps of `run` do not depend on the speed of the computer, so `attempt` and `preview` show exactly what a shot will do.
- `pool-rival.js` is how the others think. `think` tries shots with `attempt` and stops after each one, so the screen never waits. `miss`, `tries`, `spin` and `plans` in `RIVALS` (`play.js`) make somebody better or worse.
- `ui/pool.js` is the screen and your hands, `ui/pool-table.js` the shapes, `ui/pool-app.js` the app on the phone.

A small game that throws an error is closed by `frame` in `main.js`, and `poolBroke` gives the money back.

### Home and office

`s.office` is the home you live in (an old name that saves need), `s.workplace` the office you rent for the team, or `''`.

- `rules/workplace.js` has the rent, the desks and what happens when you cannot pay. `workplaces.js` has the words, `office-rooms.js` the rooms, `workplaces` in `balance.json` the numbers.
- `desks`, `noDesk` and `placeSpeed` are the only places that say how many people fit, why nobody more can come, and how fast a team works there.
- `syncStaff` in `main.js` puts the team where it works: in the home, or in the office while you are in it. These people have `mate` set.
- In the office you use what stands there (`placeOf` in `main.js`): a `desk` or a `coffee` in the room works as at home.
- To add an office, add it to `floors`, `WORKPLACES` and `OFFICE_ROOMS`, with a 640 by 400 picture at `public/offices/<id>.webp`.

### Telling people about your progress

Each entry in `PROGRESS` (`progress.js`) has a `when`. `progressTick` (`rules/progress.js`) looks at it with the clock, and the first time it is true a card waits in `s.progress.wait`. To add a moment, add an entry there. The posts are normal posts in `s.feed` with `big` set, and those are never dropped when the feed is full. What the player types is only shown, always through `esc`.

### Training an AI

`rules/training.js` keeps everything in `s.study`, `ui/training.js` draws the pages inside the laptop screen, and `SOURCES` in `training.js` says what can be collected for each crack. A crack without an entry there cannot be trained yet.

- A recording is only a seed. `hitsOf` turns it into sounds, always the same ones. `playTake` in `ui/audio.js` plays them, and the canvas shows them.
- `scoreFor(plan)` is the one place that says how good a model gets. `forecast` adds how unsure that is, and `adviceFor` tries what would raise it the most.
- A kind of example with an entry in `BANDS` (`live.js`) is recorded live: the action starts `s.live` (`rules/live.js`), and `ui/live.js` puts the people in the street, plays them bar by bar and moves their hands. `nextBar` decides what goes wrong, always one bar after its sign. The people exist only while you walk there or stand there. Everything else is recorded with a normal timed action.
- The nights are in `s.study.night`. `rules/night.js` moves them on with the clock (`nightTick`), `night.js` has every problem in `TROUBLES`, where the first fix is the right one, and `ui/night.js` draws the line, the answers from the internet and the test. `evening` is the day a night began, so midnight changes nothing. A finished AI waits in `s.study.ready` until you test it.
- `ui/guide.js` has the bubbles for each page in `GUIDES`: a name, what it points at, the words. `s.study.told` keeps the ones you saw.
- `placeFor` in `sim.js` says where an action happens. For `record` that depends on what you record.

### The letters of the labs, and the endings

`offers.js` has the words, `rules/offers.js` the rules, `ui/offers.js` the windows, `offers` in `balance.json` the numbers. Everything is in `s.offers`.

- `showWorld` starts it, and after that every step is a rule that `soon` calls: `goesWild`, `offerComes`, `offerEnds` and the events between them. Each one stops when `s.offers.end` is set.
- A letter has three papers (`PAPERS`), and each paper has lines from `CLAUSES` (`ON_PAPER`). A line that you leave in costs you something later. `moneyOf` is the one place that works out what a paper pays. To add a line, add it to `CLAUSES` and `ON_PAPER`.
- `chooseRoad` ends it once, for five roads. `endingOf` writes the end from what the player did: the marks of the story, the people, the lines that stayed in.
- Then `s.offers.after` is set, and `main.js` opens the last evening, also after a reload. The end stays in the app My story, and the game goes on.
- `tests/offers.test.js` tries every road, and plays three games from the first morning to the end with the normal rules.

## World

One unit is one metre. The home lot is x 0 to 14 and z 0 to 9, with the street in front at larger z.

`OFFICES` in `world.js` holds the plan of each home. Every home has its own file (`student-room.js`, `flat.js`, `studio.js`, `loft.js`, `villa.js`) with:

- `LAYOUT`, its entry in `OFFICES`
- `makeShell`, which builds walls, floor and windows
- `addItems`, which adds its furniture to the art set

Layout options:

| Option | Meaning |
|---|---|
| `shell` | The home builds its own walls |
| `sunAt` | Sun through the windows |
| `bulbs` | Lights at night: x, y, z, strength, reach |
| `models` | Replacements for standard furniture |
| `desksWhenHired` | Staff desks appear only after hiring |
| `estate` | The plot brings its own low walls |
| `z0` | How far the plot goes behind z = 0 |
| `view` | Centre and size for the camera |
| `blocks` | Walls that people cannot walk through |
| `up` | The upper floor: height, `route` up the stairs, `area`, `items` |

The front wall of a home is blocked in the walking map, except at the door. `world.sendOut` makes people walk out of a public building.

The walking map is flat. `climb` adds the stairs, and upstairs people walk straight to their target, so the way there must be clear.

Item names are shared by the whole game, so the furniture of a home starts with the name of that home.

Other files:

- `town.js`: what the game knows about the street: `PLACES`, `PEOPLE`, and `BLOCKS`, which you walk around. The shapes are not in the code, so when something in the file moves, move it here too.
- `desk.js`: shows a piece of the town that is a file, `public/places/desk-<area>.bin`, one for each area. The light of the day and of the night is in its colors, so there are no lamps and the buildings throw no shadow; `World.shade` catches the shadows of the people. `chunks` in the file are the blocks that are left out when you do not look at them. What stands between the camera and you gets holes (`NEAR`). `setCampus` gives the school its name and three colors. `lightDesk` sets the hour for everything. In low graphics the surfaces are plain and no paper planes fly.
- `interiors.js`: the inside of the public buildings. `world.enter(id)` and `world.leave()` swap the room.
- `baked-room.js`: rooms that are a file, `public/places/<name>.bin` (gzip). Until it is there, `shell.userData.wait()` says what `#wait` shows. The light of the day and of the night is already in their colors, and `dark` mixes the two. An entry in `INTERIORS` uses one with `baked` (the file), `air` (the color around it by day and by night) and `solids` (what you walk around, and what you can click). In a solid, 1 after the height makes it a thing of this building to click, and a name such as `'desk'` makes it that thing. A last 1 means that you can walk on it, `rise` is the height of a stage, and `chairs` and `desks` are seats that the file already shows. In an office, the seat called `desk` is yours. `roomOf` in `world.js` gives the café another room in the evening and at the weekend. `doorX` moves the door, and `world.expect(id)` gets the file early.
- `baked-homes.js`: homes that are a file. The same fields as above, and `items`, `desks` and `machines` say where your own things stand, because you buy and change them. `ghosts` are things that the file already shows, `deskWall` is how far the wall is behind your desk, `art` is where a painting hangs, and `z0` is the back of the plot. A home with `tower` is high up: `World.lift` shows the home and the city around it while you are in, and the street with the tower while you are out.
- `tower.js`: that tower, seen from the street. It is a file for `desk.js` too.
- The school: its name and colours come from `schools.js`. The inside, The Circle, is a baked room in `interiors.js`, the same for every university. Its rows of seats and round walls come from `curve.js`, which the round homes use too.
- `office-things.js`: the clock and the fan of the small office.
- `machine-models.js`: graphics cards, the open rig and servers. Each home says where they stand with `machines` in its `LAYOUT`: first the rig, then the servers. The machine room (`machine-room.js`, clicks in `ui/machines.js`) shows the same models through `world.setShow`.
- `setup.js` and `setup-*.js`: computer, screens, desk and chair. Each home's desk returns `desk: { w, d, y }`, and the setup is placed from that. `world.equip(own)` updates it without rebuilding the room.
- `surface.js`: painted floors and walls joined into one mesh.
- `pool-physics.js`, `pool.js`, `pool-rival.js`: the pool game without drawing, see below.
- `art/art.js`, `props.js`, `props-basic.js`: people and furniture.

## Screens

`ui/state.js` holds what the screens share (`g`), `ui/windows.js` lists the windows and `ui/parts.js` has the common pieces. Each phone app has its own file. `ui/pool.js` and `ui/rush.js` bring their own 3D scene through `world.setShow`.

`g.trail` in `main.js` remembers the pages of the phone and how far each was scrolled. Its Back button is `goback:<page>`, and the page is only used when the trail is empty. `open` closes a window that throws an error, so a broken window cannot block the game.

`ui/tips.js` shows the first entry of `TIPS` that is true. `ui/todo.js` lists what can be done now: `when` says if it is possible and `go` does it.

Text typed by the player must go through `esc` before it is put into HTML.

## Saves

Saves are in local storage under `garage-to-glory-save`. That is the game's first name, kept so that existing saves still open. A save that cannot be opened is moved to `garage-to-glory-save-broken`.

Old saves must keep loading:

- Give new fields a default in `storyFields` or `upgrade` in `sim.js`.
- When something is removed from a content file, `dropGone` in `sim.js` must remove it from saves too.
- `tests/old-save.json` is a save from before the school story. It has `school: null`.

### The online save

Only the owner has it. The game works without it, also when the server does not answer.

- `server/online.js` answers `/api/login`, `/api/logout` and `/api/save`, and knows nothing of Cloudflare, so `tests/online.test.js` runs it. `server/worker.js` joins it to a Durable Object, a small database that Cloudflare makes by itself. All other files are served without the Worker.
- The password is the secret `SAVE_PASSWORD` in the Cloudflare dashboard, never in this repository. A device keeps a cookie made from it, which scripts cannot read. A new password logs out every device. Ten wrong ones close the door for an hour, for that address.
- Test versions of a branch get their own empty storage and the public password in `previews` in `wrangler.jsonc`.
- Every save has a number, `rev`. A device sends the one that it knows, and when another device saved after that, the server changes nothing and sends the newer game back (409). Then `meet` in `ui/online.js` goes on with that game, or asks which one to keep when both went on by themselves.
- `npm run start:online` runs the game with the server on your computer.

## Performance

The target is a laptop with 8 GB of RAM and 128 MB of graphics memory. Join static shapes into one mesh and avoid large textures.

## Adding things

| To add | Do this |
|---|---|
| A subject of rules | A file in `rules/`, a line in `SUBJECTS`, numbers in `balance.json`, words in a content file, a test |
| A window | An entry in `WINDOWS`, its buttons in `CLICKS` |
| An action | `ACTIONS` in `sim.js`, `careActions` in `balance.json`, a pose in `POSE` in `main.js` |
| A shop item | `shop` in `balance.json` with its `group`, `SHOP_TEXT` in `ui/parts.js`, `DRAW` in `ui/homes.js` |
| Something for the desk | `shop` with `group: "tech"` and a `slot`, its shape in `setup.js`, words and drawing in `ui/tech.js` |
| A home | Its own file as above, or an entry in `baked-homes.js` with a file in `public/places`. Numbers under `offices` and `machines.room` in `balance.json`, what a parent says in `rules/homes.js`, and a 640 by 400 picture at `public/homes/<id>.webp` |
| A product idea | `IDEAS` in `story.js` with an `unlock` action, and at least one customer with `fit: 2` |
| A surprise | `MOMENTS`. A `risk` with `later` tells its result the next morning |
| A story scene | `chapters.js`. One answer must cost no money |
| A class card | The content file. A new kind also needs an entry under `classroom.odds` in `balance.json` |
| A Pitch Night question | `PITCH_QUESTIONS` in `pitch.js`, with one answer worth 2. `when` decides who gets it |
| A song | `tools/music.py`, then its loop length in `tracks.js`. Keep `public/music/LICENSE.txt` with the files |

## Tests

`npm test` checks the content and plays whole games without a screen. `tests/story.test.js` plays 250 stories and fails if an answer can never happen. `tests/sim.test.js` plays with and without going to class, because both must be able to win.

`npm run test:browser` runs `tests/browser/smoke.mjs`, which opens the real game in laptop and phone size. CI runs both, and the linter, on every pull request.
