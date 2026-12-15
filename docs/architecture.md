# Commission 001 · Foundation & Architecture

This release builds on the published game, including its forest/copper palette, original illustrations, iPhone support, PWA, GitHub Pages hosting and existing economy. The design team owns new creative content and major balance decisions. Commission 002 subsequently adds the fourth era and corporate systems; see [its report](commission-002.md). Ascension remains disabled.

## Boundaries

| Layer              | Files                                                     | Responsibility                                                                                                     |
| ------------------ | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Content            | `src/data/*.js`, `src/content.js`                         | Plain data; stable IDs, requirements, effects, visuals and existing balance values                                 |
| Catalog validation | `src/catalog.js`                                          | Reject broken references, duplicate IDs, invalid numbers and research cycles at startup/check time                 |
| Systems            | `src/systems/*.js`                                        | Economy, research, progression, story, challenges, achievements, policies and ascension; no DOM, storage or timers |
| Save schema        | `src/persistence/state.js`                                | Defaults, validation, version migrations and normalisation                                                         |
| Browser storage    | `src/persistence/store.js`                                | Read/write boundary, migration discovery and protection of unreadable saves                                        |
| Engine facade      | `src/engine.js`                                           | Default engine plus `createEngine(catalog)` for independent content fixtures and future simulations                |
| Presentation       | `src/app.js`, `src/world.js`, `src/icons.js`, `style.css` | Five departments, input, feedback, animation and world sprite rendering                                            |
| Offline shell      | `sw.js`, `manifest.webmanifest`, `icons/`                 | Installation metadata and versioned static cache                                                                   |

The systems accept state and a catalog explicitly. Mutations return success/failure or a result; callers own scheduling and presentation. Tests can construct an engine with a different catalog without changing the live engine or production content.

## Five departments

- **World:** living settlement, gathering, current challenge, era progress and production overview.
- **Build:** complete construction catalogue, descriptions, ownership, rates, prices and unlocks.
- **Research:** discoveries, dependencies, costs and effects.
- **Story:** an expandable event list, permanent decisions and optional challenges.
- **Empire:** automation, achievements, R&D proposals and the future ascension chapter.

Empire subpanels preserve policy/form focus while background production continues. The portrait interface retains safe areas, touch-friendly interaction, Safari form sizing and an enduring bathtub.

## Conditions and effects

Requirements are plain objects. Supported conditions are:

```js
{ stat: 'total', gte: 1500 }
{ stat: 'buildingCount', gte: 50 }
{ owned: 'fire', gte: 1 }
{ research: 'tools' }
{ event: 'soup', choice: 'share' }  // omit choice to require any resolution
{ challenge: 'frenzy', gte: 1 }    // completed attempts
{ policy: 'build' }
{ all: [/* conditions */] }
{ any: [/* conditions */] }
{ not: { /* condition */ } }
```

Other numeric condition stats: `money`, `science`, `taps`, `played`. `when` adds a general unlock to a building, research definition, event or challenge. Buildings and research also support an `era` index. Story events have an `unlock` condition. Eras use their own `unlock` condition, advance in catalogue order and stop at a `future: true` definition.

Persistent research, event choices and ascension upgrades can contain effects:

```js
{ stat: 'production', multiply: 1.5, buildings: ['farm', 'village'] }
{ stat: 'production', multiply: 1.25 } // all buildings
{ stat: 'click', add: 2 }
{ stat: 'loyalty', add: 20 }
```

For each stat, additions are summed first and multipliers are then applied. Production effects with a `buildings` list affect only those stable IDs. Effects remain derived from saved unlocks/choices, so a reload cannot apply the same multiplier twice. Loyalty is clamped to 0–100 and remains descriptive; population and unrest systems await design.

## Add content without editing the engine

Edit the appropriate file in `src/data/`, run checks, and update content revision rules below when adding persistent records. These are documentation examples, not approved game balance.

### Building

Append to `buildings.js`:

```js
{
  id: 'example_workshop', introduced: 2,
  name: 'Approved name', desc: 'Approved description', icon: 'tool',
  cost: 100, rate: 1, era: 1,
  visuals: [{ kind: 'hut', x: 560, y: 300, scale: 0.8, at: 1 }]
}
```

The shop, economy, ownership defaults, automation and world rendering discover this automatically. `growth` can override the shared cost growth if explicitly designed. Visual instances appear at the specified owned count (`at`, default 1). Reuse existing sprites: `fire`, `forager`, `spring`, `field`, `hut`, `factory`, `grid`, `tent`, `unlitFire`. New artwork belongs in the sprite registry in `src/world.js`; it does not require an economy change. Static landmarks and conditional camp elements live in `data/world.js`.

### Research

Append `{ id, name, icon, desc, cost, era, requires?, when?, effects? }` to `research.js`. `requires` names an earlier discovery. All effects use the shared modifier vocabulary. The UI and automatic research include the definition automatically.

### Era

Append or activate a definition in `eras.js`, with a unique `id`, `unlock`, text, headquarters and `world: { label, status, description, sky }`. Set the preceding era's `goal` for its progress display. Keep unreleased eras marked `future: true`. Era effects should be expressed through the buildings/research/events unlocked there. Existing thresholds remain 1,500 and 25,000 in this release.

### Story event

Append to `events.js`:

```js
{
  id: 'example_event', title: 'Approved title', text: 'Approved text',
  unlock: { all: [{ stat: 'total', gte: 2000 }, { research: 'tools' }] },
  unlockText: 'Describe the unlock clearly.',
  choices: [
    { id: 'cooperate', name: 'Approved choice', desc: 'Explain its effect',
      result: 'Approved consequence', tags: ['cooperative'],
      effects: [{ stat: 'production', multiply: 1.1 }] }
  ]
}
```

The story list, pending-decision indicator, save schema, condition system and policy handling discover the event automatically. Choices are saved by event ID and cannot be changed within that run. `tags` match a priority's `choiceTag` for automatic decisions. When no tag matches, the department leaves the event for the player; it does not choose an arbitrary option.

### Challenge

Append `{ id, introduced, name, description, kind, target, durationSeconds, cooldownSeconds, reward, when? }` to `challenges.js`. The reward has `minimum` and `productionSeconds`; the larger reward applies once on completion. Current player action routes are `gather`, `build`, and `research`. Challenges persist their progress/deadline across reloads, expire without resource loss, and are always optional. A new puzzle mechanic needs a new UI/controller that calls `challengeAction`, rather than pretending it can be expressed as a tapping target.

### Achievement

Append `{ id, name, desc, when }` to `achievements.js`. The generic condition checker and Empire list handle it automatically. Awards remain cosmetic, matching the current economy.

### Automation

Append a policy `{ id, introduced, name, icon, description, requires?, action }` to `automation.js`. Existing actions are `build`, `research`, `events`. Priorities define `construction: 'cheapest' | 'efficient'` and `choiceTag`. Adding a new combination/priority requires no engine edit. A genuinely new policy action needs a system handler and tests. Automation executes once per second while open; offline production does not spend resources automatically.

### Ascension

`data/ascension.js` intentionally contains `enabled: false`, no gain rule and no upgrades. The independent, tested system supports an unlock condition, `gain: { stat, per }`, permanent points, upgrades and a run reset. Upgrades accept `{ id, cost, requires?, effects? }`. An ascension resets run resources, buildings, research, event choices, challenges, achievements and policies while preserving permanent points, purchased ascension upgrades and cumulative ascension statistics. Unlocks and gains must be supplied and approved by design before enabling this system. Public UI does not offer a destructive ascension action yet; add a preview and explicit confirmation when that commission arrives.

## Save contracts and migrations

Current schema: **6**. Stable storage key: **`world-zero-mammal`**. Lookup order is that key, `world-zero-mammal-v2`, then `world-zero-mammal-v1`. A successful migration is subsequently saved under the stable key; original legacy entries remain untouched.

- Original array-based prototype saves map to stable building/research IDs.
- Live version 2 saves preserve balances, production, research, decisions, awards, policy settings, challenge records and timestamps.
- Version 4 adds validated corporate departments, reserves, mandates, residence and proposal state; version 3 receives neutral defaults during migration.
- Version 3 stores independent `events`, `challenges`, `activeChallenge` and `ascension` records.
- `version` describes the schema. `contentVersion` describes catalogue revisions.
- Adding buildings, challenges or policies: increase `CATALOG.revision` and set the new records' `introduced` to that revision. Normalisation fills new records with neutral defaults when loading an older supported save. The engine has a test for this path.
- Keep IDs stable. Removing or renaming an existing ID or changing the state shape needs an explicit migration and fixture. Unknown IDs and newer schema/content versions are rejected rather than silently discarded.
- Invalid/truncated/future saves block automatic writes and show recovery instructions. The stored data is preserved until the player confirms a valid import or a new civilisation; Settings can export the preserved raw file for recovery.
- Imports are validated before confirmation and replacement. Exports use the same versioned JSON state. There is no cross-device account or server.

Offline generation is bounded to eight hours, ignores backward clock elapsed time and updates the collection timestamp. It grants production/knowledge and advances explicitly funded scientific projects, without ordinary automatic spending, unapproved project initiation, decision resolution or activity/challenge completion. Schema 6 permits explicitly budgeted AI programmes and standing mandates to execute offline. Active challenge deadlines use wall time, preventing a reload from restarting a challenge for free.

## Verification and release

```sh
npm ci
npm run check
npm test
npm run test:browser
npm run test:upgrade
# Where WebKit and its OS dependencies are installed:
npm run test:safari
```

`npm test` includes economic invariants, progression gates, dependency validation, all saved-state migrations, corrupt/future-save preservation, content expansion, challenge resumption/expiry, disabled ascension, and test-only ascension fixtures. Fixtures never enable unapproved production content. Browser suites cover the five departments, purchases, policies, stories, import/export, narrow layouts, original save migration, offline reload and recovery mode. WebKit runs iPhone SE, iPhone 13 and landscape profiles in GitHub Actions.

After changing cached files, bump `CACHE` in `sw.js`. New modules must be added to `ASSETS`; an offline asset-coverage test guards this. Editing entries in existing data modules needs no new cache path. The bootstrap activates an updated worker before importing the game, and an upgrade regression tests the previously published v2 game with warm HTTP caches against the new release. The service worker revalidates online assets and falls back to its installed cache offline. GitHub Pages still publishes `main` at the repository root with no application build step.

## Unresolved / deliberately deferred

- New creative content, additional era goals, economic rebalance and prestige rules await design commissions.
- Existing loyalty has economic modifiers but no population/unrest simulation.
- New minigame types, new policy actions and new sprite artwork need their own handlers/renderers and tests; data alone cannot define arbitrary code.
- Automated WebKit tests emulate iPhone profiles; physical iPhone Home Screen installation is a manual device check.
- Browser storage can be cleared/evicted by the OS. Import/export provides portable backups; cloud saves remain out of scope.

## Corporate extension (Commission 002)

`data/corporate.js` owns department definitions, proposal cadence, investment programmes and residence tiers. `systems/organisation.js` derives active/capability autonomy and departmental efficiency; `systems/executive.js` handles proposals, residence investments and honest return reports. `corporate-ui.js` renders the management panels; `corporate-art.js` owns campus sprites. Building definitions support independent `knowledge` output and an optional ownership `limit`. Conditions support `department`, `autonomy`, `departmentCount`, and `residence`. Effects additionally support `knowledge`. Events with `routine: false` are excluded from delegated decisions. See the Commission 002 report for the current exact values and migration contract.

## Discovery extension (Commission 003)

`data/research.js` retains instant research and adds `discipline`, array `prerequisites`, optional `project: {work}` in baseline seconds and `capacity`. Five disciplines and the cosmetic/activity/question registries live in `data/discovery.js`. Both old string `requires` and new array prerequisites are enforced together. Use existing condition rules for laboratory/department/Autonomy gates. Content validation checks the complete prerequisite graph and registry references.

To add a discovery, append a unique stable ID with `name`, `desc`, `cost`, `era`, `discipline`, `icon` and prerequisites. Omit `project` for an immediate discovery; include it for a manually funded investigation. `effects` additionally supports `researchSpeed`; `knowledge` applies only to independent building knowledge. Standard effects, capacity and existing unlock rules need no core engine edit. A genuinely new interaction/outcome requires its own controller/renderer and tests. Do not add automatic timed-project purchases to the existing research policy.

`systems/science.js` handles one-time authorisation, allocation, pause/focus and deterministic rates. `economy.tick` segments at project completions and total-resource era boundaries, so completed effects and chronicle times apply at the actual credited boundary. Funding is separate from advancement. Offline processing calls advancement only, never authorisation or automation. Preserve this separation and the eight-hour cap.

`systems/leisure.js` owns pure Comfort and voluntary activities. Cosmetics are `{id,name,desc,slot,cost,era?,when?,comfort}`; supported slots are robe/accessory/bath/drink. Cosmetic ownership is the personal investment; equipment selects its appearance. New illustrated cosmetics need artwork in `chairman-art.js`. Patterns use authored question/answers/correct/explanation data. The six-lamp puzzle is a different controller and does not pretend to be a timed tapping challenge. Keep rewards capped and completion idempotent.

`systems/history.js` records unique run/kind/subject milestones. New events use credited elapsed seconds; recovered facts have null elapsed time and an explicit migrated flag. Migration seeds the baseline of reached eras and existing Autonomy, avoiding replayed introductions or invented milestones. Existing saves cannot supply missing historical dates or intermediate upgrade events. `ascension.js` preserves prior-run history in its test-only reset path; shipped ascension remains off.

`discovery-ui.js` renders the programme, inspectable SVG tree, activity controls, wardrobe and chronicle. `eras.css` uses semantic palette variables across all five departments; `eras[].world.art` supplies matching terrain colours. `world.js` maps ownership/conditions into accessible scene targets; `chairman-art.js` supplies era outfits, personal investments and bounded environmental activity. Always provide a large-control infrastructure fallback alongside SVG targets. New palette elements must use semantic colours and retain readable disabled/focus states.

Schema 5 adds validated scientific projects/priority/seen eras/migration Autonomy baseline, chairman investments/equipment, persistent activities and chronicle. Schema 4 receives neutral defaults without changing old balances or corporate records. Never silently rename IDs or infer a recovered timestamp. `npm run test:discovery` covers desktop and narrow browser flows; the Safari suite reuses those flows with touch input. `node scripts/simulate-discovery.js --write` produces the current comparison without overwriting the Commission 002 baseline.

## Intelligence extension (Commission 004)

`data/intelligence.js` supplies eight buildings, fourteen research projects, programme templates, authority/purpose definitions, achievements, Project Mammal and authored dialogue. `content.js` merges these into the existing registries without changing old IDs. A fifth era uses the `intelligence` condition, set only by explicit activation after the readiness checklist. Future eras and prestige remain disabled.

`systems/planner.js` produces current-state task targets and quotes; it never spends. `systems/intelligence.js` manages authorisations, exact bounded budget ledgers, authority, compute scheduling, receipts, standing cycles and character memory. `systems/intelligence-state.js` defines neutral state, strict persistence validation and task reservations used by ordinary automation. `systems/simulation.js` is the engine's public tick/offline entry: it advances the unchanged production/research tick and processes authorised AI work on persisted one-second boundaries. Do not call ordinary automation or narrative decision handlers from this executor.

A programme template identifies a stable ID, category, required discovery, department, base Compute and optional standing/one-off flags. Its planner branch creates bounded `build`, `research` or authored `integrate` tasks with absolute targets, coordination work and explicit costs. New templates need planner rules and tests for their valid objectives; descriptions alone are not executable instructions. Standing categories must disclose their purchase scope and use fixed total budgets and bounded cycles. Research objectives use existing laboratory authorisation/progress, not a parallel reward system.

Ledger invariant for each resource: `funded + transferIn = remaining + spent + refunded + transferOut`. Budgets are whole units, capped at 10^15 per resource per programme. Money and Knowledge remain separate. Match every expenditure to a receipt; reject malformed IDs, types, authorities, scheduler phases, unsafe budgets and imbalanced ledgers. Recoverable funds stay on settled records if the wallet is capped. Do not prune those records. Only an actual delegated task counts towards programme/authority milestones; externally satisfied goals must not fabricate work.

The Autonomy calculation accepts enabled AI controllers as alternatives to legacy policy toggles, preserving the old weights. Assistant/Director need matching approved work; Executive/Administrator coordinate departments. Pauses still apply, and credit never enables an ordinary spending policy or bypasses a budget.

The AI character stores bounded aggregate observations, use counts for known authored lines and the last sixteen messages. Conditional dialogue uses existing story facts and purpose. There are no model/network calls. Keep observations independent rather than creating an affection/approval score. `intelligence-ui.js`, `intelligence-art.js` and `intelligence.css` render the character, programme review/controls, fifth-era campus and reduced-motion avatar. World replacements retain older infrastructure in the inspector index.

Schema 5 gains neutral AI defaults; existing history/customisation/scientific state remains untouched. Schemas 1–4 continue through their existing migrations. `npm run test:intelligence` covers full flows; `INTELLIGENCE_SMOKE=1 INTELLIGENCE_WIDTH=390 npm run test:intelligence` selects a development viewport. The Safari suite reuses the new flow with touch input. `node scripts/simulate-intelligence.js --write` benchmarks only the changed management layer with its assumptions recorded.

## Commission 005 extension points

`data/experience.js` owns optional decoration, conversation and domestic-event content; `content.js` registers it and combines the additional dialogue with the Intelligence registry. Decorations use stable IDs, era, price, Comfort and a supported illustrated `kind`. Add artwork in `executive-ui.js` only for a genuinely new kind. Conversations have a stable topic ID and `[choiceId, chairmanText, intelligenceReply]` tuples; choices are once per civilisation and persistent. New dialogue conditions support `{conversation, choice}`, `{observation, gte}` and a small validated set of factual executive signals. Do not attach relationship scores or implicit economic authorisations.

`systems/experience.js` validates and mutates remembered preferences, layout/placement and topic choices. `systems/construction.js` quotes/executes individually rounded bulk purchases, protects reserves and caps pending AI goals. The original single-purchase path remains available to existing explicit engine callers. Browser construction uses the bulk path for every quantity.

`systems/statistics.js` records bounded telemetry independently of the DOM. Record actual income with a source, actual costs with a category/origin, and completion only after its existing idempotence guard. Never count a reservation, transfer or refund as generation/spending. The economy segments time at the next sampling boundary; compaction doubles the interval. Schema 7 adds a truthful migration baseline rather than reconstructing unknown history. Future eras need a deliberate versioned extension of the five production/era-duration buckets.

`executive-ui.js` renders the persistent ledger, exact inspectors, construction, factual dashboard, residence, conversations and statistical chart/export. `executive.css` derives colour from the existing era semantic palettes. `audio.js` owns a gesture-gated procedural Soundscape with independent volumes and background suspension. No audio or model service is required. Add every new runtime module/stylesheet to `sw.js` and bump both cache/bootstrap release versions.

See [Commission 005](commission-005.md) for budget, historical coverage, testing and authorisation details. Run `npm run test:executive` and `node scripts/simulate-executive.js`; the full Safari suite includes the same executive touch flow, and cached-upgrade tests include the published schema 6 shell.

## Commission 006 — physical interstellar systems

`data/interstellar.js` contains projects, orbital buildings, identities, planetary environments, specialisations, vessels, civilisations, discoveries, programmes, achievements and authored dialogue/conversations. Stable IDs are registered through `content.js`. Orbital preparations are era 4; the fifth index is the new Interstellar era. Later eras stay `future`.

`systems/galaxy.js` owns the version-1 seeded local region, fixed identifier pools and connected topology. Preserve that generator forever for saved regions; future sectors need independent seed/version records and an explicit destination-ID migration. `systems/stellar-state.js` provides neutral defaults and bounded validation. Schema 8 appends a sixth statistics bucket rather than recreating the existing ledger.

`systems/interstellar.js` owns command quotes/atomic issue, physical fleet/cargo state, local production and reserves, colony packages, route escrows, NPC turns, discoveries, diplomacy and personal travel. Resources are global finance; materials require custody/location; unlinked scientific output is archived locally. Check requirements before mutation and record only actual completed work. Preserve reserved budget accounting, future travel rights and cargo when cancelling coordination. Never resolve narrative/diplomatic choices from simulation.

Existing AI programme tasks can have `type: 'stellar'` and an explicit authored request. Approval reserves its financial budget and vessel; execution uses the existing funding/receipt path, and completion waits for a stable keyed domain order. Target satisfaction avoids duplicate purchases; standing mandates reassess the same template within their original budget. Local regional capacity is an additional constraint, not another accumulated currency.

`simulation.js` segments environmental advancement at physical/research/statistical boundaries and wakes budget/material-blocked authorisations at real thresholds. Already authorised external missions can continue while their coordinator is suspended, just as already funded laboratory work can. Do not reintroduce unnecessary per-second travel simulation or silently fund another programme.

`stellar-ui.js`/`interstellar.css` provide SVG cartography, an accessible list, port/fleet/diplomacy/personal/objective views and factual return briefings. The first-departure flow is a distinct manual authorisation. All runtime files and CSS belong in the versioned service-worker shell. `tests/interstellar-flow.js` runs in Chromium and WebKit; `scripts/simulate-interstellar.js` exercises representative active/idle-check-in progressions through final sovereignty.
