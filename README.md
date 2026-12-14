# Mammal Clicker · World Zero

From primordial soup to unlimited power. A civilisation game about a mammal who automates his way toward a more comfortable bath.

This rebuild replaces the original prototype. It is a static, modular web app with no runtime dependencies or build step. Serve the repository root to play.

## Run and verify

Requires Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the server on port 3000. The server binds to `0.0.0.0` for Cloud previews.

```sh
npm run check
npm test
# On a machine without Chromium:
npx playwright install --with-deps chromium webkit
PLAYWRIGHT_BUNDLED=1 npm run test:browser
npm run test:safari
# On the Cloud computer with /usr/bin/chromium:
npm run test:browser
```

The Safari/WebKit suite checks touch gameplay, saves, navigation, form sizing, dialogs and icons on iPhone SE, iPhone 13 and iPhone landscape profiles. These are automated engine tests, not physical-device tests.

The browser suite checks the play loop, local persistence, research dependencies, a story decision, automation, frenzy rewards, export, the proposal handoff, responsive navigation down to 320px, prototype migration and offline reload. Screenshots go in `test-results/`.

## Commission 001 · v0.3.0

This release preserves the published forest/copper interface, iPhone PWA, illustrations and existing economic values, and reorganises navigation into **World, Build, Research, Story and Empire**. Empire contains automation, achievements, proposals and future ascension.

The economy, eras, research, events, challenges, achievements, automation and ascension now have independent systems and data registries. Existing content remains three playable eras, eight buildings, six discoveries, one soup decision, frenzy and ten achievements. Later creative content and major balancing remain the design team's responsibility.

Version 3 saves migrate the original prototype and live version 2 progress. Unreadable/newer saves are preserved and block autosave until the player confirms recovery or a restart. Imports and exports use the same validated schema. Offline earnings stay capped at eight hours. There are no runtime dependencies or paid hosting requirements.

**[Read the content authoring and architecture guide](docs/architecture.md)** for exact examples, extension boundaries, save contracts, testing and unresolved items. **[Design direction](docs/design.md)** records the longer civilisation arc. Ascension is implemented and tested behind a disabled content switch; no prestige economy or public reset action is enabled yet.

## GitHub Pages

The repository already has a GitHub Pages site configured to publish the root of `main`. This release retains that working configuration. The included Actions workflow runs engine and browser checks on pull requests and pushes. Review those checks before merging.

Pages uses **Deploy from a branch → main → / (root)** under **Settings → Pages**. Merging the rebuild into `main` deploys to https://manopalynx.github.io/world-zero-/. Assets, the manifest, and the service worker use relative paths, so project subpaths are supported. No custom domain is assumed.

The `_config.yml` excludes development tooling, tests and documentation from the Pages site. No local build step or paid hosting is required. The connected integration can read Pages settings but cannot change them; no settings changes are needed for this configuration.

## Source map

- `src/data/`: independently editable content registries.
- `src/systems/`: DOM-free game rules and calculations.
- `src/persistence/`: schema, migrations and protected storage.
- `src/engine.js`: default engine and injectable catalog facade.
- `src/app.js`: the five departments and browser interaction.
- `src/world.js`: ownership-driven artwork and reusable sprites.
- `src/catalog.js`: content validation.

The stable save key is `world-zero-mammal`; legacy `world-zero-mammal-v2` and `world-zero-mammal-v1` are read for migration and remain untouched. Saves are local to the browser, with portable JSON backups rather than account sync.

When adding cached modules, update `sw.js` and bump its cache version. Content edits within existing modules need no engine changes. GitHub Actions runs syntax/content checks, engine/save/PWA tests, iPhone WebKit profiles and Chromium browser flows before review.
