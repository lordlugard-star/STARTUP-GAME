# Changelog

Newest version first. A version goes live when it is merged into `main`.

## 0.60.0, 27 December 2026: a new computer that you feel
What you see
- Your old laptop hangs while you work. You wait, or you hit it on the side.
- When you buy a better computer, you switch it on for the first time and see your app open on the old one and on the new one.
- A better computer never hangs, and the next question comes much sooner. A PC looks like a PC when you sit in front of it.
- Your team notices what you bought. The Shop says what you will notice, not "8% faster".

For developers
- Words in `computers.js`, rules under "how it feels" in `rules/laptop.js`, numbers under `laptop` in `balance.json`.

## 0.59.0, 27 December 2026: your team waits for you in the office
What you see
- When you rent an office, one person of your team writes to you in the morning that they want to show you something. It is at the top of your things to do.
- When you walk in, they get up, come to you and show you their work or a problem. You choose one of three answers.
- One to three days later you hear what came of it: users, money, bugs, building points or the mood of your team.
- Once a day at most, never on the day when your investors come, and nothing bad happens if you do not go.

For developers
- `desk-asks.js` has the 18 scenes, `rules/desk-asks.js` the rules, `ui/desk-asks.js` the window.

## 0.58.0, 27 December 2026: Ferdinand, your finance manager, and Colette by herself
What you see
- You can hire Ferdinand, a finance manager. Every Monday he says if you gain or lose, without the money of investors, how long the money lasts, and one advice.
- Ask him in your own words: “Are we gaining?”, “Where does the money go?”, “Can I afford 500000?”. You agree with him on a budget for your own life.
- He collects what customers owe you, prepares you before investors come, and sits next to you in the meeting.
- Colette reminds you by herself, the evening before and an hour before everything that you must not miss. When she goes home she says what she did, and her page counts it.

What changed in the code
- New: `finance.js`, `rules/finance.js`, `tests/finance.test.js`, `finance` in `balance.json`, `people/ferdinand.webp`. `ui/secretary.js` draws his chat and page too.

Saves that you already have still work.

## 0.57.0, 27 December 2026: investors that you feel
What you see
- Whoever gives you money comes to see you every Thursday, in your office or at home. They look at what you promised, ask one hard question about something that is true, and you promise something for the next week.
- In the middle of the week one of them writes how it looks.
- Their part of the profit goes to them every week.
- The more you give away, the more they decide. From 20% they want to be asked before you buy big things for yourself. When you own less than half, they can outvote you, and without trust they hold the money until you keep a promise.
- Nobody gives you more money before you kept one promise. Every offer says what it will cost you.
- With trust they bring you people. Without it they say so on Social. You can buy their part back.
- The Funding app shows who owns your company, and the promise stands on the main screen.

What changed in the code
- New: `backers.js`, `rules/backers.js`, `ui/backers.js`, `tests/backers.test.js`, `backers` in `balance.json`. Every deal goes through `newBacker`.

Saves that you already have still work. Investors from before remember you.

## 0.56.0, 27 December 2026: calmer
What you see
- One goal on the screen, with a button that takes you there. Everything else waits under “More to do”.
- What you must not miss (Pitch Night, an exam, an investor at your door, an event you said yes to) stops the clock and asks you. A small white note is only good to know.
- Less at once: more time between two things that come by themselves.
- Apps come to your phone one after the other as your startup grows. What you had before stays.
- Every chapter also waits for a number of users, so the story goes with your startup.
- The morning list says which day the team was paid for.

What changed in the code
- New: `rules/calm.js`, `ui/goals.js` (out of `main.js`), `tests/calm.test.js`.

Saves that you already have still work.

## 0.55.0, 26 December 2026: save your game online
What you see
- “Your saves” is new, on the title screen and in Settings.
- The owner of the game logs in there with one password. From then on the game saves online every minute, and goes on from the same place on another phone or laptop.
- When two devices have different games, it asks which one to keep. Without internet the game still saves in the browser, and goes online later.
- Everybody can download their game as a file and load it on another device. It asks before it replaces a game.
- Nobody else needs a login. Their game stays in the browser, as before.

What changed in the code
- New: `server/worker.js`, `server/online.js`, `ui/online.js`, `tests/online.test.js`. `wrangler.jsonc` now has a Worker with its own storage.
- The password is the secret `SAVE_PASSWORD` in Cloudflare. Until it is there, the online save says that it is not ready, and everything else works.

Saves that you already have still work.

## 0.54.0, 26 December 2026: your code in Python runs your startup
What you see
- A new program on your laptop, Python. You write a few lines, press Run, and your own users answer, one after the other.
- Three programs: bring back people who went quiet, get the money that people owe you, and answer their messages. You choose in a sentence and the game writes the Python with the meaning of every line, or you type it yourself.
- “See who gets it” shows who your code would write to, before you send anything.
- Mistakes have consequences. Without the `if`, everybody gets the message: people who paid are angry, some take the free week, some leave, and somebody writes about it on Social.
- When you like it, it runs every morning. The same people get tired of the same message, so look at it again after some days.
- A mistake in the code says the line, what Python calls it, and what is wrong in plain words.
- The game where you built a Pay button is gone. If you had one, it keeps earning what it did.
- Many bugs can still stop your payments. Now you repair that by fixing 3 bugs, or a tester does it.

What changed in the code
- New: `python.js` (a small, safe Python), `programs.js`, `rules/programs.js`, `ui/programs.js`, `tests/python.test.js`, `tests/programs.test.js` and `programs` in `balance.json`.
- Gone: `pay-button.js` and `ui/pay-button.js`. `rules/pay-button.js` only has what old saves need and the days without payments.

Saves that you already have still work.

## 0.53.1, 26 December 2026: bugs that the code review found
What you see
- A saved game that cannot be opened is never lost, also when the browser has no space left. If a newer version of the game can open it again, and you did not begin another game, it comes back by itself.
- When you close your product and build another idea in its place, the new one starts with the normal price. Before, it kept the price of the old product, so hardly anybody paid. Strangers also wait until you made the first sale, as with your first idea.
- “Early backer” and “Growth fund” can no longer push your part of the company below zero.
- Naya no longer waits forever for an answer about a product that you closed, and nobody says no to an idea that they never saw.

What changed in the code
- `move` and `takeBack` in `ui/state.js`, `chooseIdea` in `rules/selling.js`, and one line each in `sim.js`, `rules/manager.js` and `rules/social.js`. The tests are in `tests/review.test.js`.

Saves that you already have still work.

## 0.53.0, 26 December 2026: investors ask something new each time
What you see
- 35 new questions from investors who visit you, so 45 in all. Fifteen of the new ones only come when they are true for you: your bugs, your school, your price, your team, your money.
- Sometimes the last question is a sum to do in your head. The numbers are others each time. A wrong answer costs you the point, but it does not count as a lie.
- They ask for your real numbers in other words each time, also at Pitch Night.
- Every “no”, every message of the company that looks for money, the posts, your team and Mum have many more lines.

What changed in the code
- `SUMS` in `raising.js` and `writeSum` in `rules/raising.js`. A question in `pitch.js` can have a list as `ask`.

Saves that you already have still work.

## 0.52.0, 26 December 2026: Naya, ads and prices do not repeat themselves
What you see
- Naya has 60 posts to choose from, before 14, and her answers to messages are put together from 80 combinations.
- What she says to you, also to “hello” and “thank you”, changes each time.
- The posts of founders and private investors about you are put together from parts, so you hardly ever see the same one.
- Every idea has four ready texts for each way of saying it in an ad, 120 in all. A new button, “Other words”, gives you the next one.
- 40 comments under your posts, before 12, and more than one reaction to each of your answers.
- What the game says about your price and your ads is not always the same sentence.

What changed in the code
- The lists in `manager.js`, `orders.js`, `ads.js` and `social.js` go through `vary`. `LINES` in `ads.js` has a list for each way.

Saves that you already have still work.

## 0.51.0, 26 December 2026: Colette and your team do not repeat themselves
What you see
- Colette has about 350 lines, before about 40. They fit the day, the hour, your money, your bugs and the people who are there. You read every line that fits before one comes back.
- Now and then she adds something of her own, for example about somebody in your team.
- With two products, the team has 10 ways to say “another app?” and 10 to say “two jobs, one pay”. What they answer to you is not always the same either.
- Six new problems that only a startup with two products has, and nine new things that the team says about it.
- When your team is big, everybody who looks for work still has a name.

What changed in the code
- New: `rules/words.js` with `vary`, and `tests/words.test.js`, which looks for holes and for lines that stand in a list twice.
- In `teamwork.js`, a problem can have a list of texts, and `when` it can come.

Saves that you already have still work.

## 0.50.0, 26 December 2026: revenue by month, quarter and year
What you see
- A new app on your phone, Revenue. It shows what your customers paid you in a month, a quarter or a year. The main screen has a button for it, under your price.
- You see if you earn more than the time before, and where this month ends if every day is like today.
- Below that: which product and which kind of sale brought it, what the company spent it on, and how much went into your own life. Money from investors is not revenue, so it stands apart.
- At the end of a month you get a message with the result. A month has 30 days, a quarter 90 and a year 360.
- Investors read your reports. They look at three things: does it grow, does it pay for itself, and whose life does it pay for. The same three marks are in the app.
- When somebody owns a part of your company, they write to you about each month. Each letter is put together from 170 lines, with your real numbers in it, and lines that you did not read yet come first. Often they also do something: they tell friends, find bugs, or call you at six in the morning.
- Funds read your last month before they say yes or no. At Pitch Night and in a visit they may ask for your revenue of last month.

What changed in the code
- New: `reports.js`, `letters.js`, `rules/reports.js`, `ui/reports.js`, `tests/reports.test.js` and `reports` in `balance.json`.
- `book` also keeps which product brought the revenue of the day.
- `wrangler.jsonc` has a `previews` block, so that Cloudflare can build branches.

Saves that you already have still work. They count from the day you open the new version, because the game did not keep older days.

## 0.49.0, 26 December 2026: orders for Naya
What you see
- You write to Naya and tell her what to do, in your own words: “Go and look for founders and investors, message them and pitch them”. She does it before her normal work, and tells you who said yes.
- She writes to the investors that you know, and finds private investors that you do not know. When one says yes, the offer comes up on the screen with two buttons. Only you can sign. After one of them, the next wants to see that you grew.
- She writes to other founders. Some try your app and write about you on Social, and that brings people.
- She sends your link to new people, answers your comments and messages, comments under other posts, and posts for you, also your own words: “Post: we are live!”
- Name somebody, and she writes to that person: “Write to Amina”. Say “every day”, and she does it each morning. Say “stop”, and she stops.
- “What did you do today?” gives you the list, with who still has to answer.
- Naya and Colette share the round button on the screen. When both work for you, you change between them at the top of the chat. Colette also passes things on: “Tell Naya to find investors”.
- She never spends your money, and she says so when you ask her for an ad.

What changed in the code
- New: `orders.js`, `rules/orders.js`, `tests/orders.test.js` and `orders` in `balance.json`.
- `ui/secretary.js` now draws the chat of both. `WHO` says whose it is.

Saves that you already have still work. If Naya works for you already, she tells you once that you can give her orders.

## 0.48.0, 26 December 2026: hard work and ads pay
What you see
- Each user brings more money: 2.5 times as much at level 1, 1.75 times at level 5. A normal price for a first version is 3,750 FCFA a month, before it was 1,500.
- Bugs still send people away and stop them paying, but there is a limit. Before, a team could build for a year and lose people as fast as they came.
- Now and then you hear how many people the bugs sent away in a night.
- Ads bring many more people, most of all in the group that needs your idea. An ad for the first idea, the chat app, brings somebody too.
- Before you pay for an ad you see how many people to expect, what they will pay you in 30 days, and if the ad brings its money back. If not, you see why.
- One tap takes the advice: which group, which words, how much a day. When no ad is worth it, the game says so.
- Words that you tried on a group make the numbers more exact, and the advice learns from them.
- Under an ad you see what its people pay you a day.

What changed in the code
- `adForecast`, `advisedAd`, `adKnown` and `adStay` in `rules/ads.js`, `leavingWith` and `bugsNight` in `sim.js`. The numbers are under `ads`, `product` and `price` in `balance.json`.
- How well an idea spreads by itself (`growth`) no longer changes what an ad brings.

Saves that you already have still work. A price that you chose goes up once, as much as the normal price, so just as many people pay it. The game tells you.

## 0.47.0, 26 December 2026: companies that raise money for you
What you see
- A new app on your phone, Funding, with three companies that look for investors for startups. They differ in price, in how well they are known, and in how honest they are. You can ask a founder who worked with them before you sign.
- You pay a fee to start, and they keep a part of the money that arrives.
- You choose how the letter to the investors begins. Then you watch the list: who got a letter, who said no and why, who wants to meet you.
- Investors who are interested come to see you. They ask about your real numbers and about your plans, and then they think about it.
- The best ones make an offer. You can compare offers, let the company ask for more, say yes or say no. Some funds pay half now and half when you have grown.
- After your yes they check everything first. When the money arrives, the fund writes about you on Social, your team hears it, and so does Mum.
- Three rounds: about 25 million, 280 million and 1.7 billion FCFA. The last one is about 3 million dollars.

What changed in the code
- New: `raising.js`, `rules/raising.js`, `ui/raising.js`, `tests/raising.test.js` and `raising` in `balance.json`.

Saves that you already have still work.

## 0.46.0, 26 December 2026: your own price
What you see
- Choose any price a month for each product, and raise or lower it whenever you want. It is under Price in My startup, and one tap from the main screen.
- Before you say yes, you see now and after next to each other: how many pay, the money of a day, and your users and money in 30 days.
- The game says if a price is too low, good or high, and has an advice. It is the price that earns the most in 30 days, so it changes with your product and your users.
- Below that is what would bring you more money, with the amount: more users, a Pay button, fewer bugs or the next level.
- The main screen shows your price and how many pay. The money list of every morning and the Money app have a button to change it.
- When you choose what to build, the game explains how you earn with it.
- When your product gets better and your price is too low for it, you get a message.

What changed in the code
- New: `rules/price.js`, `ui/price.js`, `tests/price.test.js` and `price` in `balance.json`. The four fixed prices are gone, and with them the limit of one change a day.
- The formulas for who comes and who leaves at night are now `joining` and `leavingPart`, so the forecast uses the same ones.
- With a high price, people also pay less often when you ask them for a bill.

Saves that you already have still work. The four old prices become the same amounts: nobody earns less or more until you change it.

## 0.45.0, 26 December 2026: two products in one startup
What you see
- A new product does not make the old one disappear any more. Pick another idea at your desk, give it a name, and both run and earn at the same time. Two at once is the most for now.
- Tap their names to change between them: on the main screen, in My startup, Ads, New people, First 100 and the Team app. Each has its own users, price, features, bugs, customers and ads.
- You have one team and one group chat for both. In the Team app you choose for each person: this product, the other one, or both. The old team stays on the old product until you move them.
- Somebody on both gives each product about 60% of a day. They get unhappy faster, say so in the chat, and after two days they ask for 30% more pay. You pay, let them do only one, or let them wait.
- The team hears about the new product in the chat and asks who works on what.
- On the day a new product begins, people who already built that kind of app look for work. They are 25% faster on it.
- The morning list shows what each product earned. Notifications say which product they are about and open the right one.
- Naya works for both in turn. Colette says which product a customer writes about, knows the numbers of both, and looks for people for the one that you name.
- If an older version threw a product of yours away, the game offers to bring it back with its users and the old team. The names of its customers and its features were not saved, so its level is a guess and you choose the features again.
- You can still close a product for good. The game asks first.

What changed in the code
- New: `rules/products.js`, `ui/products.js`, `tests/products.test.js` and `products` in `balance.json`.
- The product in front is spread over the save as before, the others wait in `s.parked`. `inside(id, fn)` runs any rule for one of them, `each(fn)` for all.
- `dailyCosts` is for the whole startup, `dailyIncome` for the product in front and `allIncome` for all.
- When every desk is taken, the interview window shows the reason again, not a piece of code.

Saves that you already have still work.

## 0.44.0, 26 December 2026: Colette, your secretary
What you see
- You can hire Colette. Her round button stays on the screen, also while you walk around town or play pool. Tap it and write to her at any time.
- You write with your own words: find people, food for you or the team, reminders, your day, your money, a message to the team, contracts, an office. She understands orders, not every sentence. When she does not get it, she says so.
- When the team asks for a developer, a tester or a promoter, she talks to everybody who looks for work and brings you the best one or two. One tap hires them.
- She also brings you what the team chat, customers and contracts wait for, and sends a teammate to help somebody who is stuck.
- On her page you choose for each job: leave it, ask me, or you decide. At the start she always asks before she spends.
- Every morning she tells you what is on today.
- With her, time goes by while you play pool, so she can reach you. A game takes as long as before.
- She needs no desk, also works when you build alone, and costs about 4,500 FCFA a day.

What changed in the code
- New: `secretary.js`, `rules/secretary.js`, `ui/secretary.js` and `secretary` in `balance.json`.
- `asksCandidate` in `rules/team.js` is one question to somebody who looks for work, for you and for her.

Saves that you already have still work.

## 0.43.0, 26 December 2026: Naya, your social media manager
What you see
- You can hire Naya. She answers the comments under your posts, reads your messages, sends your link to people, goes to the pages of builders and investors, comments under other posts, and posts for you when you did not.
- Find her at the top of Social ("Too many messages?") or in the Team app. When a lot is unread, she writes to you once.
- Her page shows how good she is, with the real number behind each attribute. You switch each of her six skills on or off.
- While she works for you, new posts, comments and messages that are hers do not disturb you any more, and the numbers on the apps only count what is for you.
- Her page lists everything she did, who joined because of it, and what waits for you.
- Your family, school and jobs always stay with you. She never spends your money and never signs with an investor.
- She needs no desk, and you can also hire her when you build alone. She costs about 4,000 FCFA a day.
- One of her posts in twelve goes too far: you lose some followers, and more people talk about you.

What changed in the code
- New: `manager.js`, `rules/manager.js`, `ui/manager.js` and `manager` in `balance.json`.
- A role in `balance.json` can have `noDesk` (works without a desk) and `byName` (is not in the list of the day).
- When there are too many messages, the oldest one that you read goes away first, not one that you did not read.

Saves that you already have still work.

## 0.42.0, 26 December 2026: The Desk
What you see
- The whole town outside is new: you live on a giant desk, in front of a laptop as high as a skyscraper.
- Every building is now a thing that you find on a desk. The café is a mug, the school is a pile of books with a graduation cap, the investors sit in a calculator, the gear shop is a computer case, the Founders hub is a pencil cup, the chantier is made of toy bricks, the offices are a cabinet with drawers, the game house is a game console, the house agent has a toy house with a key, and the Sky Tower is a phone.
- The street is a ruler and black tape, the cars are toys that you wind up, the park is a cutting mat, and the pond is a phone.
- The desk grows with you: another one in the quartier, in the centre and in the GRA, with other wood, walls and houses behind yours.
- At night the desk lamps come on, there is light behind the windows, and the code on the laptop shines over the town.
- In the street the camera is lower and looks up at the buildings, and you can turn it to both sides. It goes back when you go in.
- Every place is where it was, and what you do there and how it looks inside is the same.

What changed in the code
- The town is a file for each area, `places/desk-<area>.bin`, with the light already in its colors. `desk.js` shows it. `town.js` now only says where the places are and where you can walk.
- `campus.js` is gone: the school is part of that file, and takes the name and the colors of your university.

Saves that you already have still work.

## 0.41.0, 25 December 2026: The Circle
What you see
- The school is new inside: a round lecture hall with three rows of seats that go up, a stage for the lecturer and a ring of screens above it. Next to it are a library, a round sofa under a tree, and the desk where you pay your fees.
- You sit at the end of the first row. Today's lesson is on the screen next to the stage.
- All six universities have this hall. From the street they keep their own colours.

What changed in the code
- `lecture-hall.js` is gone. The clock and the fan of the small office are in `office-things.js`.

Saves that you already have still work.

## 0.40.0, 25 December 2026: Sky penthouse
What you see
- A new home in the centre, in the Homes app: Sky penthouse, two floors on top of a tower. A fire in the living room, the bedroom upstairs, a pool and a red car on the roof, and the city around you, with lights at night.
- From the street you see the tower. You go up when you walk in at its door.
- You need 6,000 users. It costs 25,000,000 FCFA, or 150,000 FCFA a day in rent. Your own work goes 50% faster there.
- The goal "Move to the GRA" also counts when you live in the penthouse.

Saves that you already have still work.

## 0.39.0, 25 December 2026: Dune villa
What you see
- A new home in the GRA, in the Homes app: Dune villa. A round house of sand plaster with an olive tree in the living room, a pool, a round bedroom, and your desk under the sky.
- You need 3,000 users. It costs 12,000,000 FCFA, or 75,000 FCFA a day in rent. Your own work goes 40% faster there.
- The goal "Move to the GRA" now counts for every home in the GRA.

Saves that you already have still work.

## 0.38.0, 25 December 2026: Founders floor
What you see
- The biggest office, with 14 desks, is now Founders floor: walnut and green marble, your own corner behind a wall of glass, a long table for meetings, and a bit of golf.
- The rent is the same, 600,000 FCFA a month. If you already rent this office, you are in the new one.

Saves that you already have still work.

## 0.37.0, 25 December 2026: Launch hall
What you see
- The middle office, with 8 desks, is now Launch hall: wide wooden steps, a giant screen with the name of your startup, a round glass meeting room, phone booths, and an orange slide. Your team and you have your own desks there.
- The rent is the same, 240,000 FCFA a month. If you already rent this office, you are in the new one.

Saves that you already have still work.

## 0.36.0, 25 December 2026: the weekend café
What you see
- On Saturdays and Sundays the café is Glasshouse by day: a greenhouse full of plants, with a green tiled bar in the middle and tables in the sun. In the evening it is Night Shift, like every day.
- The guests have other things to say at the weekend.

Saves that you already have still work.

## 0.35.0, 25 December 2026: a café for the day and one for the night
What you see
- The café has a new inside, Rib café: wooden ribs along the wall, a stone bar that glows, a long bench that waves and a round corner with soft chairs.
- From 19:00 to 6:00 the same café is Night Shift: neon, a bar with a pink light, records on the wall, a mirror ball and booths. Come in after 19:00 to see it.
- Paulette still brings your order, and Tonton Marcel still runs the place. In the evening Kiki plays the records.

For developers
- `roomOf` in `world.js` says which room a building has at which hour. The fourth number of a seat in `chairs` is its height.

Saves that you already have still work.

## 0.34.0, 25 December 2026: Sunrise hub
What you see
- The founders hub has a new inside: Sunrise hub. A stage with a big sun and red curtains, rows of seats, four phone booths, a long table where founders work, a coffee bar, bean bags and ping pong behind a wall of red windows.
- You stand on the stage on Pitch Night, and the three investors sit in the red chairs in front of you. The words on the wall behind you still change.
- Everything that you could do there still works, and the same people are there.

For developers
- A room can have a stage (`rise` in `interiors.js`), and a baked room can have seats: `chairs` says where they are in the file.

Saves that you already have still work.

## 0.33.0, 25 December 2026: Arcade planet
What you see
- The game house has a new inside: Arcade planet. Two bowling lanes under a tunnel of light, seven arcade machines, two pool tables on striped circles, a dartboard, table football, a big screen and a round bar.
- It has its own light for the day and for the night.
- Everything that you could do there still works: pool, darts and Okada Rush. The same people are there. The bowling lanes are only to look at for now.

For developers
- The room is a file with its light already in the colors (`public/places/arcade.bin`, shown by `baked-room.js`), so it needs no lamps and no shadows of its own. With low graphics it also leaves out the mirror image in the floor and the fine patterns.

Saves that you already have still work.

## 0.32.0, 25 December 2026: real pool
What you see
- The pool table plays 8-ball: fifteen balls with numbers, solids and stripes, a break, and the 8 at the end in the pocket that you choose.
- You decide where to hit the white ball. High makes it follow, low brings it back, left and right give it English. Tap the white ball in the corner.
- The balls slide, roll and spin like real ones. A cushion sends them back at the right angle, and English changes that angle.
- Three lines help you aim: where the white ball goes, where the ball that you hit goes, and in blue where the white ball goes after that. They get longer when you play more. The button Lines at the table, or Pool lines in Settings, makes them short or turns them off.
- The real fouls: the wrong ball first, no ball that reaches a cushion, or the white ball in a pocket. Then the other one has the white ball in hand and puts it where they want.
- Bobo, Mama Joe and Old Sam play by the same rules. Bobo sees little, Old Sam thinks about his next shot.
- 8 Ball is an app on your phone: play them for fun, without money, or practise alone and play the same shot again as often as you like.

Changed
- A full game with seven balls each is what you get first. The short one with three is still there.
- The buttons do not lie over the table any more, and a slow finger aims more finely.

Fixed
- A message about your class could stay in front of the pool table and the okada ride.
- If a small game breaks, it closes, and you get your money back.

Saves that you already have still work.

## 0.31.0, 25 December 2026: getting users
Ads
- A new app on your phone: Ads. You choose who sees it, what it says, the color, how much a day and for how long. You can write your own words, and you see the ad as others will see it.
- It takes your money hour by hour, and the clock goes on while you look at the numbers: how many saw it, tapped and stayed, and what one new person cost you. Stop it whenever you like.
- Every group likes other words, and that is different in every game, so you have to try. People who do not need your idea cost much more. Not every ad is allowed.
- People write comments under your ad, and you can win them there.

People come from what you do
- When you mention your app under somebody's post, the people who read that post may come too: often nobody, sometimes a few, now and then many. Under your comment you see how many it brought.
- Your own posts bring people as well, more when more people follow you.
- When somebody comments on your post, you know it soon. One tap opens the post at that comment. Comments that come together are one notification, and it does not come back.
- A promoter has good days and bad days: nobody, a few, or a crowd. They tell you when it was one of those. They go on bringing people after your first 50.
- My startup shows where new people came from in the last 7 days. "See all of it" shows them hour by hour.
- Something can happen that you did not plan.

Changed
- It was easy to get stuck before 50 users, because nobody came by themselves and hype did nothing. Now hype brings one or two people a night, and everything above helps too.
- After 50 users strangers come more slowly at first, and faster the more people you have. Winning takes about as many days as before.

Saves that you already have still work.

## 0.30.0, 25 December 2026: an office for your team
What you see
- Your team works in your room only at the start, and two people fit there. When you have some money, you rent an office in town: one room, a whole floor, or the top floor, for 4, 8 or 14 people. It is in the Homes app under Team office.
- The office is a building in the street, and you can go in. Your team sits there and works, comes in the morning and leaves at five. Tap somebody to say hello, or to see how the work goes.
- You have your own desk there, and coffee. While you are there, the team works a little faster.
- You pay for a month at once. Monsieur Paul writes to you before it is time, and the Calendar shows the day. If you cannot pay, you get three days. Then everybody is back in your home and shares the desks, until you find the money.
- Homes are only for living now. A bigger home has no more desks for the team.

Changed
- The House agent moved to the end of the street, behind the Game house. The offices are where it was.
- In a saved game with more than two people in the team, they get an office, with the first month paid.

Fixed
- When the game changed to low graphics while you were inside a building, you stood in your room again.

## 0.29.0, 25 December 2026: a team chat that is alive
What you see
- Every morning each person signs in, in the team chat, and says what they work on. Tap the list at the top to see who is here, who is late, and how far everybody is. Tap a name to see their days, what they finished, and to ask how it goes.
- The clock goes on while you read the chat. You see who is writing, and the messages come one by one.
- They work on real pieces of your idea. When one is finished, they say it and take the next one. It is the same work that gives you points.
- Somebody gets stuck now and then, and works slowly until it is solved. A teammate helps, and somebody who is still learning can give bad help. You can solve it together, send a colleague, or tell them to leave it.
- When the work is too much, they ask for the job that is missing, with the real numbers. If you say that you will hire somebody, they remember it.
- They talk about what really happens: your bugs, your users, your money, your exam. Lines do not come back until the others were used.

What changed
- Sunday is free. Nobody works, nobody is paid, and nobody answers. The same after 17:00, so you cannot order food for an empty room any more.
- Some people come late, mostly careless or unhappy ones. You pay only the hours they are there.
- Fewer notifications from the team: only when somebody waits for you. The number on the app shows the rest.

Fixed
- On a phone, zooming with two fingers could make the whole page bigger, so a part of the screen was cut off and you could not go there. Now only the room zooms, and it zooms to the place where your fingers are.

Saves that you already have still work.

## 0.28.0, 25 December 2026: build it with your own hands
The first feature that you build yourself: the Pay button. It is one piece, to feel how building can be.
- When your app has its first customer, your laptop lets you build a Pay button. Your code is on one side, your real app on the other.
- Drag the button to its place, choose its color and its words. The code changes while you move it.
- You decide what happens when somebody taps it, and in which order. Then you tap it yourself, and something is wrong. Every line says in plain words what it does: find the bad one.
- Ship it at once, or test it first. What you did not test can come back later.
- Then you see your first customer pay with it, and what it changed: how many people pay, and the money a day.

Bugs that you feel
- When you skipped a test, or your app has more than 8 bugs, your Pay button can break. A customer posts it on Social with a picture, nobody can pay, and you see what it costs until you find the line. A tester in your team finds it after some hours.

Points that say what they are for
- Next to your building points you read what the next level brings, for example "each user brings 25% more money". When you reach it, the game says what changed.

Saves that you already have still work, and can build the button too. "I can code" hides the plain words here as well.

## 0.27.0, 25 December 2026: what broke the feeling
Money
- Every morning you see how much you have, how much you had yesterday morning, and one line for everything that came in or went out, with the reason. What you bought, food, fees, a collapse and the electricity of your machines are all in it.
- The Money app shows the same list for today so far, and for the day before.

Fixed
- The laptop opens while you build. Before, it could stop with an error, and then the phone did not open either.
- If a window ever has an error, it closes and the game goes on.
- You could get stuck when you were already standing where you had to go. That is gone.
- In the student room, people walked through the front wall. Now they use the door.
- A notification that you already looked at does not come back, and one customer does not ask the same thing again and again.

Changed
- Social: you write to people right under their comment, one after the other, and you stay in the comments.
- Back on the phone goes one step back, to the same place on the page. This works in every app.
- When you change your idea, the new one starts with 0 users. Before, you kept half of them. Your money, your team and your followers stay.
- When class ends, everybody leaves the hall, and you too. The school closes at 18:00 and at the weekend. You can still pay your fees at any hour.
- New button: Go home. It shows when you are out in town.

Saves that you already have still work. If you changed your idea before and have not built the new one yet, its users go to 0 once.

## 0.26.0, 24 December 2026: the big labs come to you
The last piece of the AI story. No spoilers: there are surprises in it, and this list does not tell them.
- When your AI works, you can show it to the world. You make one video: you tap, it answers, and you write what stands under it.
- The big AI labs write to you. Offers come back every few days, change, and have a date.
- Every letter has three papers: sell it, rent it out, or join them. Read the small print. You can ask them to change it, ask for more money, wait, or say no.
- You can also give it to everybody for free, or build your own lab.
- Every road has its own ending. What you signed, and how you treated people from the first day, changes it. It stays in the app My story, and you can keep playing.
- Saves that you already have can reach it too. If your AI already works, you can show it right away.

## 0.25.0, 24 December 2026: tell people about it
- When something big happens in your startup, a card asks: Tell people? You choose one of three posts, or write your own.
- The three say it in a different way: like it is, showing off, or asking for help. Each one brings you something else.
- People answer to what happened to you. Your own words are shown as you wrote them, but the game does not understand them.
- These posts stay on your page on Social, with the day. Scroll down and you see your whole way.
- In a game that you already play, it asks only about what comes from now on.

## 0.24.0, 24 December 2026: teach an AI, the training night
No spoilers here: what can go wrong, and what people answer, you find out yourself.
- Your plan has a button now: Start the training. You pay, and your AI learns every night from 20:00 until the morning.
- A line on your laptop shows how good it is, next to the best AI today. "Hear it now" plays what it can do at this moment.
- Things go wrong at night. Stay up with it and save it, or sleep and hope. The clock waits while you decide.
- No idea what to do? Ask the internet. Builders answer you with a small piece of code, and you choose which one to use. Not all of them are right.
- When it is ready, you test it: tap a rhythm and listen to its answer, then talk to it.
- It can fail. Then you learn why and what to do better, and your next AI starts a little stronger.
- The small guide helps with the new screens too.
- Not there yet: showing your AI to the world. That is the next piece.

## 0.23.0, 24 December 2026: teach an AI, first piece
- The AI training program on your laptop has new pages: Examples, Listen and Plan. The small models are still there. It looks like a tool now, black on white, with one colour for each kind of example.
- The aim: an AI that understands people. Today it hears the words. You teach it the rhythm, the tone, the pauses and what somebody feels.
- Choose what to teach. The rhythm comes first.
- Drummers in the park, live. You hear them before you see them. Listen, say hello, go closer, and record when they play well. A longer recording is worth more, but something can go wrong: watch for the signs and stop in time. They remember you.
- A choir, market sellers and people talking are there to record too, for now without a scene of their own. Three trips a day at the most. People who work with you bring recordings too.
- A small guide: one bubble at a time shows the button that you need now. A tap or doing it makes it go away, and the ? in the corner brings it back.
- Listen to each recording and keep it or throw it away. You really hear it. Some are bad, and an AI learns the mistakes too.
- Some kinds teach an AI much more than others, and it is different in every game. A test tells you which.
- Plan the training: which examples, which machines, how many nights. You see the price, how good your model may get, the chance to beat the best AI, and what would help the most.
- Not there yet: the training itself. That is the next piece.

## 0.22.0, 24 December 2026: the frontier, part 1
This is the first part of a bigger story about your startup life. It has surprises, so this list does not tell them.
- One evening in your first days, a new story begins. It joins the story you already play, with school, family and friends.
- No two games are the same. The game decides by itself what happens to you, with whom, and when. Some of it depends on what you did before.
- A new app, Frontier: the news about AI, what it still cannot do, and the ideas that you find in your own life. You can try each idea on the best AI there is.
- Some news changes your world for a few days, such as the price of machines.
- A new app, Shop. A company, Vidya, sells compute there: laptops, a workstation, graphics cards and servers, each with a picture, its strength, its price and its need for electricity. Chairs, desks and screens stay in the Homes app.
- The machines look like real ones: cards with fans, an open rig, server racks with trays, disks and cables.
- Your machines stand in your home, with their lights on. Tap them to go to the machine room: walk up to one, take a card out, wake it up or let it sleep. Quiet, Normal or Turbo.
- Machines get dusty and hot, and parts can fail. You look for the problem and repair it with your own hands.
- Machines earn money at night, when other people rent them, and they cost electricity. A small room has few sockets, a bigger home has more.
- Your laptop is a real screen now. While you work, open it: build your app, squash bugs, look at what you made, or train a small AI and watch it learn. What you click helps your work.
- You do not need to know code. The laptop asks in plain words what your app should do, writes the code for your answer and tells you what it means. A small picture of your app grows with each good answer. If you can code, tap "I can code" and fill the gaps yourself.
- The apps on your phone are in groups with a name: Social, Startup, Tech, School and Life.
- Social is one feed, like the big apps. The AI companies post what they release, builders show what they made and who gave them money, and investors post too. The separate Builders page is gone: tap a name to see that person and write to them.
- The world on Social goes on by itself, day and night, also while you sleep. People start things, fall out, copy, fail and come back, and one story sets off the next. A post shows what it answers to, and a tap on a name shows what that person wrote before.
- They notice what you do, and in some stories you can do something too. What happens there can change your prices, your light, your users, or who writes to you.
- A new computer for your desk: the Blade laptop.
- Not there yet: training a big AI of your own. That is part 2.

## 0.21.0, 23 December 2026: the startup world
- A Calendar on your phone: class, exams, work, Pitch Night and tech events for the next two weeks. Tap "Remind me" and you hear about it on the day. The others stay quiet.
- Tech events at the Founders hub: Builders evenings, workshops, a tech fair and hackathons. They come back every four weeks.
- A hackathon takes a whole Sunday and has three parts: what you build, what goes wrong, and the demo. The safe way or the brave way. What you learned at school or at your desk helps. The best three get 60,000, 30,000 or 15,000 FCFA, and the town knows your name.
- Social has a new page, Builders. Five people who already built something give advice, and may show your product to everybody. If they do not like it yet, they say why.
- Three investors live there too. Each one likes another kind of message: numbers, one customer, or the product itself. They answer some hours later. If it is a yes, you choose: the money for a part of your company, or not. After a no you wait a week.
- You have a level as a founder: Beginner, Known in town, Respected founder. Users, prizes and investors bring you up. It decides who answers you and who wants to work for you.
- Hiring has three kinds of people: low level, amateur and highly skilled. Low level is cheap, slow and makes more mistakes. Highly skilled costs about four times as much, does almost three times the work with few mistakes, and only comes to a respected founder.

## 0.20.0, 23 December 2026: a calmer game
- Notifications wait for you. Everything goes into the new Notifications app on your phone, and only what is important comes up on the screen: home, school, your job, a customer or a teammate who waits for your answer.
- One at a time, with a pause in between. "Open" takes you there, "Mark as read" ends it. An important one that you did not read comes back later, for two days. The rest never comes up.
- Likes, comments, small talk, receipts and what your team did today wait quietly in the list. The number on the phone button counts only what is important.
- Nothing comes up by itself while you are in class, at work or asleep. Surprises, calls and news leave you at least 15 seconds to play in between.
- In class, "Work on my startup" now means it. No questions, no friends, no lecturer behind you. Before, things from class still popped up. What it costs: you do not learn the lesson, and the register may pass you. Then Clarisse tells you after class.
- You can close everything that pops up in class without an answer, also the register.
- If you listen, one or two things happen in a class, not three to five.
- The days are slower: about five minutes for a full day, it was three and a half. A class takes about half a minute, it was 13 seconds. 3x and 8x still make it go faster.
- Short messages on the screen come one at a time, and the small numbers above your head come together.

## 0.19.0, 23 December 2026: class comes alive, a real register, and always something to do
- Class is not the same three questions any more. Three to five things pop up, at moments that you cannot know, and nothing of a kind comes back before you have seen all of it.
- Each of the 17 subjects has its own: the lecturer of marketing makes you sell a pen, in physics you swing a bucket of water, in ethical hacking you must get into the staff room. You also put steps in order, find the wrong line, and work out sums that are new every time.
- Things that happen in any class: the light goes, a goat walks in, Steve sleeps, somebody asks for your pen. And your friends whisper to you.
- You choose what you do in class, and you can change at any time: listen, work on your startup on your laptop, or chat with friends. The laptop builds your product at about half speed, but the lecturer may catch you, and you do not learn the lesson. With friends you have fun and get to know them.
- If you come when the chairs are gone, you stand at the door. Class still goes on, but you need the notes.
- A real register. Clarisse, the class head, passes the list around and you sign your name. If you sleep, chat or work, it can pass you. At 18:00 she gives it to the school, and then nobody can change it.
- Not in class? Ask Clarisse to write your name, in the School app under "The register of today". She says yes, no, or asks for money. It depends on how often you signed and how often you asked. Or ask a friend, who says yes more easily.
- It can go wrong: the lecturer reads the names out loud, and both of you are crossed out. That friend does not help you again this semester. Somebody can sign for you, but nobody can learn for you, and you still miss a surprise CA.
- Friends ask you too: "Mark me, please!" If you do it, they owe you one.
- When it is time for your job, a card pops up and the clock waits: "Go to work" or "Not today".
- "Things to do" at the side of the screen: four things that you can do now, one tap each. What cannot wait is at the top, the rest changes by chance. You can fold it away, and you can still move the camera.

## 0.18.0, 23 December 2026: a new start, and small tips
- The game opens in your own room at night. The light goes, only your laptop is still on, and the name of the game appears.
- No more forms. Your family writes in the group chat, because you are at university, and your answers make the game: your name, your photo (skin, hair, shirt), who you were as a child (Builder, Hustler or Bright One), your university, your course and the name of your startup.
- Dad asks if your startup is serious. No answer convinces him, because he wants proof. He remembers what you said when he calls.
- Two private messages after that. Kevin gave your name to Ma Solange, so she is in your contacts from the first day. And Dad asks if you have eaten.
- The torch of your phone shows your desk, your bed and the door, and what each is for. Then the light comes back, the whole quarter shouts, and Monday starts.
- Dad does not bring the school fees to your room any more. You start with your own money. He sends the 50,000 FCFA on the first morning and calls you. If you do not answer, you can call him back.
- The first minutes have a quiet screen. The map, the speed and the school panel come after Dad's call, and the startup panel comes when you have an idea.
- Small tips, one at a time, and only when you sit still. The clock waits while you read. "Show me" opens the right thing. Each tip comes twice at the most. You can turn them off in Settings.
- You choose your course in the family chat, so before your first class you only add the extra subjects.
- Old saved games go on as before.

## 0.17.0, 22 December 2026: university, and your own way
- You choose your university at the start: three public and three private ones, all invented. Each is good for something and hard in another way. If you cannot decide, the game picks one. With a private school Dad pays much more, so he trusts you less at first and sends less money.
- You choose one course: Cybersecurity, Software engineering, Computer science, Data analysis, Business management, Marketing and communication, Accounting and finance, or Electronics. Each has three subjects of its own, and you add one or two that match it. Subjects that do not match are not offered. With one, you have a free weekday.
- 17 subjects, each with its own lecturer, four lessons and eight questions.
- You get good at subjects, from 0 to 10, and that helps your startup for good. A subject helps twice as much when it fits what you build. The page where you choose what to build says which ones.
- Two ways to win. Go to school, or skip class and just build. Without class you work 25% faster at your desk that day, and you learn eight of the subjects by doing the work: building, fixing bugs, making hype, selling and so on. What you pay for it is your marks, Dad's trust and your room. Losing your place at school does not end the game.
- Build alone or with a team, in the Team app. Alone you get faster and people believe you more, up to 36% after 20 days, but you cannot hire and classmates cannot join. A team does more the longer it stays together, also up to 36%, and sending somebody away costs you some of that. You can change, and then it starts from zero.
- A semester is three weeks: two with classes, then five days of exams, one subject a day. After it you choose again, the same course or another.
- Every subject has 100 marks. The CA is 30: 10 for being on the register, and 20 for a paper. The exam is 70. You need 50 on average.
- A lecturer gives the CA on any day they like. Nobody tells you, but sometimes Junior has heard something. If you are not there, you get 0. If you are never there, you cannot sit the exam.
- New in the School app: your marks for each subject with the register, what you are good at, and a page for the people you know.
- School points: you get them in class, from a good CA and when you pass a subject. You spend them on favours. Every lecturer and every school can do one thing for your startup in a semester.
- Classmates as a team: Steve tells everybody, Eric collects the money, Larissa tests and designs, Nadine builds. Get to know them in class and say hello. They work in the evening, get a part of your company instead of pay, and stop during exams.
- The big story has two new scenes with your classmates. What you answer can decide who stands in for you on the last day.
- A new school building. From the street: a gate with the name of your university, a courtyard with a mango tree, two floors with open galleries, a clock tower and a round lecture hall, in the colours of your school. Inside: a lecture hall with long benches, walls of pierced blocks with the sun coming through, a painted band, a long board and a fees window with iron bars.
- Every school day a small card asks you: go to class, or not today. One tap takes you there and stops what you were doing. If you say no, you work faster at your desk that day. Until 14:00 you can still change your mind.
- Your timetable is in the School app: which subject on which day, with whom, and when the exams are.
- Dad sends money every Sunday, and sometimes a surprise on another day. How proud he is decides how much (from nothing to 24,000 FCFA a week) and how often he surprises you. The School app shows both. At a private school it is less.
- The Friday tests are gone. Old saved games go on: you choose a school and a course, and your first semester starts on the next Monday.

## 0.16.0, 22 December 2026: lo-fi music
- Five new lo-fi songs, written for this game. They change with where you are: a makossa-style guitar when you walk around town, a gentle one at home, a steady beat when you work, in class and in most places, a sleepy one late at night, and a heavy beat at Pitch Night, the investor house and the game house.
- One song fades into the next, and each goes on from where it stopped. If you only pass by, the song does not change.
- New app on your phone: Music. Let the songs follow you, or choose one that plays everywhere. The first tune of the game is still there. You can also turn the music off.
- A song is only downloaded when it is needed, a bit less than 1 MB each.
- New document with every feature in the game, and what each one does to it. It is now `docs/features.md`.

## 0.15.0, 22 December 2026: make your setup your own
- The Tech setup page has two parts now: Get new things, and Make it yours. On the second one your desk stays on the screen while you choose, and every tap shows at once.
- Five desks (solid wood, gaming, one that goes up, glass, and a boss desk) and four chairs (round, office, gaming, boss). They come with you to all five homes.
- You choose the colour of the top and the legs of the desk, of the chair and its stripes or frame, and of the computer and keys, from 14 colours.
- Stacked screens: your laptop below, a big screen above it, and one on each side, with a gap between them.
- A tablet on a stand and a phone dock for the corner of your desk. They show a part of what your screens show.
- 24 stickers for your desk, your chair and your computer.
- "Surprise me" mixes colours and stickers for you. "Back to how it was made" takes them all off.
- Every chair you buy makes you tired a little slower, as the gaming chair did. Two chairs do not count twice.

## 0.14.1, 22 December 2026: replace what is on your desk
- When you buy a computer or a screen and there is already one on your desk, the game asks if you want to replace it. You see the old one and the new one next to each other.
- The old one goes into storage. It says so in the shop, and you can put it back on your desk with one press.

## 0.14.0, 22 December 2026: tech setups for your desk
- The Homes app has a new tab, Tech setup. At the top you see your own desk, live, and it changes the moment you buy something.
- Computers: a fast laptop, a gaming PC with a glass side and turning fans, and a white workstation with coloured water pipes.
- Screens: a big one, a curved one, and six trading screens with moving charts.
- Light and comfort: honeycomb lamps with a glow on the wall, a lit keyboard with a headset, and a gaming chair.
- When you sit down to work at your setup, the camera comes to your desk. It looks over your shoulder, then from the side, then at the whole corner. The room gets softer so your screens and lights glow. Drag to look around, and one button takes you back to the whole room.
- You choose the colour of the light (or all colours, one after the other) and what your screens show: code, the real numbers of your startup, charts, a small game, or a city at night.
- The setup stands on your desk in all five homes and moves with you.
- Big projects: every idea has three new ones, on the new Projects page of your dashboard. A stronger computer opens a bigger one, for example an AI tutor that talks. Some need a better screen too. You work on them at your desk, and your screens show how far you are.
- A finished big project brings many people at once, and helps your product for good.
- Old saved games go on as before. Nothing you already have is locked.
- The trading courses are not in this version. The trading screens are made for them.

## 0.13.0, 22 December 2026: every home has its own feel
- The three homes between your student room and the villa are new. Before, they were one big room with tables and laptops. Now each one has real rooms and its own style.
- Two-bedroom flat: a bedroom, an office, a kitchen, a bathroom, a sitting room and a veranda with a yard. Brick with a zigzag pattern, a wall of pierced blocks that lets the sun in, painted floor tiles and wax print.
- City studio: white brick and one dark green wall with a neon rocket. The bedroom is behind glass, the kitchen has a bar, there is a work corner with a view of the city, and a terrace with string lights.
- City loft: an old printing works with high red brick walls and arched windows. You climb steel stairs to your bed and a copper bath. Below are the kitchen, the sofa, your team and a glass meeting room.
- What you buy looks different in every home. The games, for example, become a big television in the flat, a pinball machine in the studio and a pool table in the loft. So "Arcade cabinet" is now called "Better games".
- The student room and the villa are the same as before.
- The Homes app on your phone now has two tabs: Houses, and For your home.
- Houses: the five homes, from your student room up to the villa. Each one has a big picture, the rent, the price, and a sign that says if you live there, if it is yours, or what you still miss.
- For your home: equipment (bed, desk, coffee machine, arcade), decoration (sofa, pictures and plants), and the motorbike under Getting around. Each thing has its own small drawing.
- The Shop app is gone from the phone, because Homes sells the same things. The Gear shop in town opens the same tab.
- Prices and what each thing does are the same as before.

## 0.12.0, 22 December 2026: a villa worth working for
- The villa in the GRA is a new house with two floors, a garden and a drive. Before, it was one big hall with rows of desks.
- Upstairs: your bedroom with a king size bed, a bathroom with a glass shower, and a terrace with two armchairs behind a glass rail. You walk up the stairs to sleep.
- Downstairs: a television wall with a corner sofa, a dining table for six, a dark kitchen with an island and a steel fridge, a coffee bar, and your own desk with two screens.
- Outside: a lawn with stepping stones, a garden table under an umbrella, hedges with flowers, a water tank, and your own car on the drive. The car is only to look at for now.
- In the evening the lamps come on in the house and the garden.
- Your team has its own wing, with eight desks ready for the people you hire.
- Rent, price and rules are the same as before. The other homes are not changed.

## 0.11.0, 22 December 2026: a student room with a life in it
- Your first room is new. One wall is bare brick, one is deep blue oil paint that comes off in places, and the floor is old cement. It is a little smaller, so it feels like one room.
- The sun comes in through the window with its iron bars and throws long shadows on the floor. The light moves through the day and turns gold in the evening. At night a bulb lights the room.
- Your things: a mattress on pallets with a wax print cloth, a plastic chair, a gas cooker, an old fridge with a radio, a kettle on fruit crates, an old television with a console, a fan, jerrycans of water, clothes on a rail, school books, a woven mat, and a family photo.
- Above your desk hang your school timetable and your plans for the startup.
- Desks for your team only appear in this room when you hire somebody.
- What you buy in the shop still takes the place of the old thing.
- Low graphics shows the light of the window too.
- The other homes are the same as before.

## 0.10.0, 22 December 2026: a story with consequences
- The game now has a story in five chapters: The fees, The first believers, The copy, What you owe, and The day you cannot split.
- People remember what you do. When you see "Kevin will remember this", it comes back later: who stays with you, what Dad says, what Jordan can use against you.
- On the last day three places need you at the same hour. The people you treated well stand in for you. How it ends depends on that.
- New app on the phone: My story. It shows your chapter, what you chose, and what must happen before the next chapter.
- A new chapter waits until your startup is ready for it, for example your first sale or 40 users.
- At most one story scene a day. On the other days you still get the old surprises, and the same one waits 14 days before it comes back (before: 9).
- Three old surprises (Dad visits, Kevin wants 10%, Jordan copies you) are now part of the story.
- Fixed: if a surprise or a chat brought you past 50 users, strangers did not start to come. Now they do.
- If you already have a game with school in it, the story starts at chapter 1 on your current day.

## 0.9.1, 22 December 2026: your team's work counts
- Your team's work now goes into the startup little by little from 9:00 to 17:00, so you see the bars move. Before, it was all added at midnight, and nothing told you.
- New people start right away. Before, they sat at the desk on their first day and were paid, but their work was not counted.
- You only pay the hours somebody worked. A day off is not paid. If you let somebody go, you pay what they worked that day.
- A one day contract is now one day of work. Before, you paid two days.
- At 17:00 a message says what the team did. The Team app shows it for each person, with the reason when somebody is slow. The morning report has it too.
- A promoter now brings about two people a day before you have 50 users, once you made your first sale. Before, their work did nothing until 50 users.
- A tester with no bugs left helps to build.
- "Push hard today" helps from the moment you say it, so say it in the morning.

## 0.9.0, 22 December 2026: Pitch Night
- Every Saturday from 16:00 to 19:00 you can go on stage at the Founders hub and pitch to three investors: Madame Eyenga, Mr Oumarou and his accountant Chantal. You need a product and 10 users.
- They ask five questions that you do not know before, and you have 30 seconds for each. The questions fit your real life in the game: your users, who pays, your debts, your bugs, your team, your marks, even the game house.
- Some questions ask for your real numbers. If you make them bigger, you lose points.
- You see a score out of 100. Up to 35 points come from your startup, 10 from how you start and 55 from your answers. From 50 points somebody makes an offer. From 70 and from 85 the offer is better.
- You can take the offer, ask to give away less, or say no. At the end you see the better answers.
- There are three rounds: from 10, 300 and 1,500 users. Each one pays more.
- Nadia writes to you on Saturday morning, and Map shows when the next Pitch Night is.
- The screen above the stage at the hub shows its words now. They were hidden behind it before.
- Money on your phone shows how much of the company is still yours.

## 0.8.2, 22 December 2026: safer and lighter
- Walking in and out of buildings no longer fills up the graphics memory. Before, a long game could become slow on a small laptop.
- If your saved game cannot be opened, the game still starts, tells you, and keeps a copy. Before, it could stay on "Opening your room" or let a new game write over it.
- If something breaks while you play, a message tells you to reload. Before, the game just stood still.
- Changing the graphics and then turning the phone no longer causes a hidden error.
- For developers: CI now also opens the real game in laptop and phone size and looks at every app. This check finds the mistake that broke the phone in 0.8.0.

## 0.8.1, 22 December 2026
- Fixed the home screen of the phone, which 0.8.0 had broken.

## 0.8.0, 22 December 2026: better homes, and the game house
- A game house at the end of the street. Play pool against Bobo, Mama Joe or Old Sam, for fun or for money. You turn the stick, pull it back and let go.
- Darts, and Okada Rush: three lanes, potholes, goats and taxis.
- Your life changes your games. Tired means a shaking hand. The more you play, the further you see where the ball goes. In class time, somebody may tell Dad.
- Your games change your life. The first win against each person brings something, and Old Sam puts your app in his shops.
- Ride okada for real money, once a day, from the Jobs app.
- Homes: rent or buy a flat, a studio, a loft or a villa in the GRA. If you buy, you pay no more rent. You can sell again.
- The streets around you look different in the quartier, in the centre and in the GRA.
- Better homes tire you less. In the GRA, investors listen better.
- Every building has its own floor, walls, signs, lamps and people. At the hub somebody practises a pitch while others play ping-pong.
- New in the shop: a sofa, pictures and plants, and a motorbike that makes you faster in town.

## 0.7.0, 22 December 2026: school, jobs and people talk back
- School is real now. Each class teaches one lesson. There is a test every Friday and an exam every second Friday.
- If you miss a class, that question in the test is hidden and you can only guess. Get the notes from Junior and study, or ask Mr Ndi.
- Four missed classes and you cannot sit the exam. Two bad exams and you lose your place: classmates leave your app and Dad stops paying the room. You can register again.
- A School app: pay the fees, see your week, missed lessons, homework, results, and ask for a free day.
- A Jobs app: fixed jobs and small jobs for clients. A strip shows how a job sits next to your class. Good work gives you stars and better jobs. Some ads are traps.
- Social: people comment on your posts and you answer. You can comment on theirs, see who commented and send them a private message. Some become users.
- Call Mum or Dad and choose what you say. They know what happens in your life. If you lie and the school writes to them, they find out.
- Mum calls you when you are silent for some days.
- If you fail at school, a study app is harder to sell.

## 0.6.0, 22 December 2026: your startup is a real business
- A dashboard for your product, on your desk and on your phone. It is different for each of the six ideas.
- You see your customers by name, who paid and who owes you. You can remind them, call them, give them time or stop their access.
- Customers write to you with a problem, and your answer has a result.
- You choose the price: free, low, fair or high. Only a part of your users pay, so the price matters.
- Each product level lets you add one feature.
- You hire for a day, a week or a month. Longer is cheaper, but costs money to end early.
- A team chat. People complain about each other, ask for more pay or a free day, and you decide. If you ignore them, they leave.
- Your first room now has space for two people.
- For developers: the code is split into small files, and CI tests every change.

## 0.5.0, 22 December 2026: opening choice, surprises and a phone
- An opening screen, then a choice: The Builder, The Hustler or The Bright One.
- 11 surprises with real risk, like Fabrice and his 25,000 FCFA.
- Three small games: lifting blocks at the chantier, questions in class, and bugs while you build.
- A real phone with a home screen and apps. The social app is called Social.
- Music, numbers that pop up, a big title for each new day, and only two main buttons: Map and Phone.

## 0.4.0, 22 December 2026
- Hunger and tiredness are slower.
- The school writes to your parents when your marks are low.
- Your first 100 users come from friends, class, neighbours, the market, the chantier and family.
- Interviews before you hire, and six buildings you can walk into.

## 0.3.0, 22 December 2026
- The student story: Dad, the school fees, class, marks out of 20 and the chantier.
- Six ideas to build, and a talk where you choose your words to sell.
- Money is in FCFA.

## 0.2.0, 21 December 2026
- The game is called Issa Startup. It saves by itself and has Continue and New game.
- A town street with six places. Needs and costs are calmer.

## 0.1.0, 21 December 2026
- The first version: one room, one founder, one product.
