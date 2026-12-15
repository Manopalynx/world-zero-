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

## Commission 006 · v0.8.0

**Interstellar Sovereignty** opens through Planetary Automation, orbital science/infrastructure and a manually authorised departure. A seeded 16-system neighbourhood contains real fleet journeys, surveys, discoveries, colonies, local Fabrication Materials, physical cargo and bounded recurring routes. Eight delegated programme templates reuse existing authority, budgets, Compute and receipts; regional relays/nodes extend administration.

Three developing civilisations introduce first contact, separate diplomatic conditions and explicit peaceful/scientific/trade commitments. Four founding identities, nineteen research projects, ten discoveries, optional personal spacecraft/retreats and new Mara conversations expand the civilisation while preserving its homeworld. The Stellar Sovereignty Project provides the end-of-era objective. Later eras and ascension stay disabled.

[Commission report, balance, limits and verification](docs/commission-006.md)

```sh
npm run test:interstellar
node scripts/simulate-interstellar.js
```

Schema 8 preserves v0.7 history/statistics, active programmes and paid research, adding neutral interstellar records. Offline travel and approved work share the eight-hour credited cap. No diplomatic or discovery choice is selected automatically.

## Commission 005 · v0.7.0

A persistent, inspectable resource bar follows the chairman through every department. Construction gains remembered categories, search, filters, sorting and reserve-safe ×1/×10/Max purchasing. The Corporate executive desk consolidates real work, budgets, blockers and decisions; Intelligence adds Mara's briefing and direct programme controls.

Visit the residence to arrange optional decorations, choose bathing environments and display earned historical objects. Eight authored conversation topics, additional contextual dialogue and three domestic story events develop the character. Bounded statistics chart the shift from manual gathering to advanced infrastructure, with honest historical coverage for existing saves. Optional local procedural sound has separate ambience/effects controls and starts only after a player gesture.

[Commission report, design decisions and verification](docs/commission-005.md) · [Content authoring](docs/architecture.md)

```sh
npm run test:executive
node scripts/simulate-executive.js
```

Schema 7 preserves existing progress, active/completed programmes and their budgets. Earlier historical attribution remains unknown. The eight-hour offline cap, five eras, GitHub Pages hosting and local save/export model remain in place. Interstellar and ascension are disabled.

## Commission 004 · v0.6.0

The fifth era introduces a named local intelligence, strategic programmes with reserved budgets, reversible authority, reusable Compute, safe authorised offline execution and the Planetary Automation Project. Eight buildings and fourteen projects extend the existing civilisation. Interstellar and ascension remain disabled.

[Commission report, balancing and verification](docs/commission-004.md)

```sh
npm run test:intelligence
node scripts/simulate-intelligence.js --write
```

## Commission 003 · v0.5.0

Five research disciplines and 24 new discoveries, manually funded laboratory projects, optional breakthroughs, four era palettes, inspectable infrastructure, an evolving chairman, pure Comfort cosmetics, two reasoning activities and an exportable civilisation chronicle. Existing corporate progress migrates to schema 5. Intelligence and ascension remain disabled.

[Commission report, balancing and verification](docs/commission-003.md) · [Content authoring](docs/architecture.md)

```sh
npm run test:discovery
npm run test:corporate
npm run test:upgrade
node scripts/simulate-discovery.js --write
```

## Commission 002 · v0.4.0

**Chalk Industries** is the fourth playable era, unlocked at 1 million lifetime resources. Five corporate buildings, independent laboratory knowledge, three developable departments, active/capability autonomy, spending reserves, research priorities, targeted construction, a founding philosophy, strategic investment proposals, residence upgrades and executive return briefings extend the published game.

The existing five departments, forest/copper palette, iPhone PWA and earlier game progression are preserved. Save schema 4 migrates all previous releases with neutral corporate defaults. Offline production remains capped at eight hours; offline spending and decisions stay disabled. Later eras and ascension remain disabled.

**[Commission 002 report](docs/commission-002.md)** documents mechanics, costs, simulations, verification and scope boundaries. **[Architecture guide](docs/architecture.md)** explains the foundational content registries and extension points.

```sh
npm run test:corporate
npm run test:upgrade
npm run simulate
```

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
