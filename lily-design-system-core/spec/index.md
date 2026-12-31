# Core: specification

The decision and its measurements: [spec/headless-improvements](../../spec/headless-improvements/index.md).

- No dependencies, no user-facing text, no framework.
- Each module is its own entry; there is no root entry, so an import names what it uses.
- The published files load in Node without a bundler.
- `dev-warning` reads `process.env.NODE_ENV`, so warnings follow the application's own build.
- `core.test.js` checks each of these; the behaviour of the modules is tested in `shared/`.
