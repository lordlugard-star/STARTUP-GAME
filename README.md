# Issa Startup

[![Check](https://github.com/lordlugard-star/startup-game/actions/workflows/check.yml/badge.svg)](https://github.com/lordlugard-star/startup-game/actions/workflows/check.yml)

A 3D life simulation that runs in the browser. You are a university student in a Cameroonian town, with 15,000 FCFA, a laptop and an idea for a startup. Get to 5,000 users and turn a profit before the money runs out.

![The city loft, one of five homes in the game](docs/screenshots/loft.jpg)

Your founder has to eat, sleep and see people. School fees are due on the first Friday, lecturers give tests without warning, and Dad wants to know if this computer business is serious. You can go to class or skip it to build. Both can win the game, and both cost you something.

- **Build and sell.** Pick one of six products. Nobody finds it by themselves at first: you win early users one conversation at a time, among friends, classmates and market traders.
- **Run the company.** Set prices, chase customers who owe you, hire people and deal with what they write in the team chat.
- **Raise money.** Pitch to three investors on Saturday nights. They ask about your real numbers and notice when you inflate them.
- **Stay in school, or don't.** Six invented universities, eight courses, an attendance register and exams.
- **Earn a living.** Carry blocks on a building site, ride okada, freelance.
- **Live with your choices.** The story has five chapters, and people remember how you treated them.

| | |
|---|---|
| ![The town, on a giant desk](docs/screenshots/campus.jpg) | ![The Circle, the lecture hall and library](docs/screenshots/lecture-hall.jpg) |
| ![Working at the desk at night](docs/screenshots/desk.jpg) | ![The villa in the evening](docs/screenshots/villa.jpg) |

The full list is in [docs/features.md](docs/features.md).

## Status

Version 0.22, in active development. It is single player. Progress is saved in the browser's local storage, so it stays on one device and is lost if you clear your browsing data. You can download it as a file and load it somewhere else. The owner of the game can also save online with a password. The game switches to low graphics by itself when it runs slowly.

## How it is made

Plain JavaScript modules and [three.js](https://threejs.org), with no framework and no build step. The browser runs the files in `public/` as they are.

- The rules never touch the screen, so the tests play whole games in Node.
- People, furniture and buildings are modelled in code. There are no 3D model files.
- Prices, wages and odds are in one file, `public/balance.json`.
- The music is original. It is written as notes in `tools/music.py` and rendered to MP3.

[docs/architecture.md](docs/architecture.md) explains how the parts fit together.

## Development

Needs Node.js 22 or newer.

```sh
npm start        # serve the game, usually at http://localhost:3000
npm run start:online  # the same with the online save, its password is only-for-testing
npm test         # rules and content
npm run lint
npm run format
```

The browser test opens the game at laptop and phone size and goes through its windows. It needs Playwright:

```sh
npm install --no-save playwright@1.66.1
npx playwright install chromium
npm run test:browser
```

Pushing to `main` deploys to Cloudflare Workers, using the settings in `wrangler.jsonc`. The online save needs a secret with the name `SAVE_PASSWORD` in the Cloudflare dashboard, 12 characters or more. Without it the game works as before.

## License

Copyright © 2026 Lugard. All rights reserved. You are welcome to read the code, but not to copy, modify or reuse it. See [LICENSE](LICENSE).

three.js (MIT), the Rubik font (SIL OFL 1.1) and the FluidR3 GM sound bank (MIT) keep their own licenses, which are included next to the files.
