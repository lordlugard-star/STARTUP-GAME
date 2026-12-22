# Issa Startup

A 3D game where you live as a startup founder. It runs in a web browser. Everything it needs is in this folder, and it does not depend on Claude or any other service.

To change the name, edit it in `public/index.html`, `public/main.js` and this file.

## Play it on your laptop

1. Install **Node.js** (the LTS version) from https://nodejs.org. You only do this once.
2. Open a terminal in this folder. On Windows, open the folder, click the address bar, type `cmd` and press Enter.
3. Type `npm start` and press Enter.
4. Open the address it shows, usually http://localhost:3000.

Double-clicking `index.html` will not work, because browsers block games loaded that way.

## Put it online for free with Cloudflare

1. Put this folder in a GitHub repository, so that `README.md` and `wrangler.jsonc` are at the top level.
2. Make a free account at https://dash.cloudflare.com and open **Workers & Pages**.
3. Choose **Create application**, then **GitHub**, and pick your repository.
4. Name the project `issastartup`. It must match `name` in `wrangler.jsonc`.
5. Leave the build command empty. Keep the deploy command as `npx wrangler deploy`.
6. Choose **Save and Deploy**. You get a public link ending in `workers.dev`.

After that, every change you push to GitHub goes online by itself. Cloudflare does not charge for serving files like these.

## Change the game

Open this folder in OpenCode, VS Code or any editor. Good first changes:

| I want to change | Open |
|---|---|
| Hunger, tiredness, prices, pay, rent, school fees, the goal | `public/balance.json` |
| What people say, the ideas, the customers | `public/story.js` |
| Who you can start as, the surprises, the class questions | `public/moments.js` |
| The five chapters of the story and how it ends | `public/chapters.js` |
| Your dashboard: customers' messages, features | `public/apps.js` |
| What your team writes in the chat | `public/teamwork.js` |
| Courses, subjects, lecturers, lessons and questions | `public/lessons.js` |
| Money from Dad: the words | `public/family.js` |
| Alone or with a team: the words | `public/ways.js` |
| Universities and classmates: names, words and colours | `public/schools.js` |
| Jobs, their hours and pay | `public/jobs.js` |
| Posts, comments and private messages | `public/social.js` |
| Calls with Mum and Dad | `public/calls.js` |
| What the investors ask on Pitch Night, and the answers | `public/pitch.js` |
| Homes and their prices, prices at the game house | `public/balance.json` |
| The people you play pool against | `public/play.js` |
| The phone, the dashboard and the other windows | `public/ui/` |
| Inside the buildings: furniture, workers and what they say | `public/interiors.js` |
| Town colours, building names, the people in the street | the top of `public/town.js` |
| Size of each home and furniture places | the top of `public/world.js` |
| Goals and buttons | `public/main.js` |
| Colours and layout of the panels | `public/style.css` |
| The rules themselves | `public/sim.js` and `public/rules/` |
| How people and furniture look | `public/art/art.js` |

Save the file and reload the page. Run `npm test` to check that the rules still work.

## What is in the game

`FEATURES.md` lists every feature and what it does to the game. `CHANGELOG.md` lists what changed, version by version.

## Good to know

- The game saves by itself every few seconds in the browser you play in. Another browser, device or web address starts fresh. Clearing browsing data erases the save, and private windows do not keep it.
- Playing with other people is not built yet. That needs a small server part, which can be added to the same Cloudflare project later.
- `public/vendor` holds three.js 0.180.0 (MIT) and the Rubik font (Open Font License).
