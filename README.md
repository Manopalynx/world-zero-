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

## This release · v0.2.0

- Three playable eras: Primitive Mammal, Agricultural Revolution, Industrial Mammal. Era thresholds use lifetime production: 1,500 and 25,000 resources.
- Eight buildings that visibly populate the SVG world, six discoveries, ten achievements and an enduring bathtub.
- The Great Soup Dispute, with three permanent economic paths and a visible loyalty score. Loyalty is descriptive in this release; unrest and population simulation are future work.
- Optional frenzy: 20 gathers in 12 seconds, with a 60-second rest between attempts. Failure never removes resources.
- Research-gated automatic construction, research and decisions, with configurable spending priorities. Automation runs while the game is open; offline production is collected without offline spending.
- Automatic browser saves every five seconds and on meaningful actions; JSON import/export, validated backup restoration and prototype save migration. Offline earnings are capped at eight hours.
- Installable manifest and offline service worker. PNG Home Screen icons, iPhone safe-area layouts, and Safari-friendly form controls are included. In Safari, use Share → Add to Home Screen to install. Web fonts are optional, with local fallbacks.
- A proposal form that opens a prefilled GitHub Issue. The player reviews and submits it on GitHub; no account data or suggestions are sent by the game itself.

Later eras are explicitly marked as future chapters. This release does **not** include prestige, multiverse gameplay, additional crises, population dynamics, cloud saves, voting or player accounts. See [the design direction](docs/design.md).

## GitHub Pages

The repository already has a GitHub Pages site configured to publish the root of `main`. This release retains that working configuration. The included Actions workflow runs engine and browser checks on pull requests and pushes. Review those checks before merging.

Pages uses **Deploy from a branch → main → / (root)** under **Settings → Pages**. Merging the rebuild into `main` deploys to https://manopalynx.github.io/world-zero-/. Assets, the manifest, and the service worker use relative paths, so project subpaths are supported. No custom domain is assumed.

The `_config.yml` excludes development tooling, tests and documentation from the Pages site. No local build step or paid hosting is required. The connected integration can read Pages settings but cannot change them; no settings changes are needed for this configuration.

## Modules

| File             | Responsibility                                                           |
| ---------------- | ------------------------------------------------------------------------ |
| `src/content.js` | Eras, buildings, research, decisions, achievements and incidental humour |
| `src/engine.js`  | Economy, progression, policy execution, validation and save migration    |
| `src/world.js`   | Original vector landscape and building illustrations                     |
| `src/app.js`     | Navigation, UI, browser storage, challenge timing and interactions       |
| `src/icons.js`   | Local interface icon library                                             |
| `style.css`      | Responsive presentation and reduced-motion support                       |
| `sw.js`          | Versioned offline cache                                                  |

The current save key is `world-zero-mammal-v2`. The old `world-zero-mammal-v1` is read only when no current save exists, and remains untouched. Export a save before clearing browser storage or changing devices. There is no backend or cross-device sync.

When changing cached assets, update the cache version in `sw.js`. The worker uses the network when available, falling back to the cached app offline.
