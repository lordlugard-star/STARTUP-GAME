# Working on this repository

Read [docs/architecture.md](docs/architecture.md) first. It has the layout, the conventions and the recipes for adding things.

- Rules in `public/sim.js` and `public/rules/` must not use the DOM or three.js.
- Numbers go in `public/balance.json`, words in the content files.
- Old saves must keep loading.
- Do not edit `public/vendor/`.
- Update `CHANGELOG.md` with every change, and `docs/features.md` when a feature is added or changes.
- Before pushing: `npm test`, `npm run lint`, `npm run format` and, if a window changed, `npm run test:browser`.
- Pushing to `main` deploys the live game.
