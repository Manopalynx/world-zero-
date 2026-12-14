# Commission 003 · The Age of Discovery

Mammal Clicker **0.5.0** develops the existing four eras into a scientific programme and an interactive civilisation. It preserves the published corporate economy, stable content IDs, decisions, proposals, policies and residence investment. Intelligence, ascension and later economies remain disabled.

## Scientific programme

There are **33 discoveries: the original nine plus 24 additions**, across Engineering, Biology, Computing, Economics and Fundamental Science. All nine existing prices and investments survive. A scrollable, keyboard-accessible research map shows every prerequisite, including cross-disciplinary links. Cards are ordered by era, filter by discipline, and expose prerequisite dossiers. Completed discoveries can be shown in the ledger; the default concentrates on work still to do.

Practical discoveries remain immediate through industry. Their outcomes include irrigation, delivery activity, field notes, lighting, voluntary reasoning activities, budget presets, clothing, modest production improvements and branches into specialist science. The corporate programme adds eight explicitly funded projects:

| Project ID            | Knowledge paid once | Baseline work | Principal outcome                                               |
| --------------------- | ------------------: | ------------: | --------------------------------------------------------------- |
| `materials_science`   |             120,000 |          180s | Glass laboratory detail; advanced manufacturing +5%             |
| `genomics`            |             150,000 |          240s | Longevity branch and research robe                              |
| `advanced_computing`  |             220,000 |          300s | +1 laboratory capacity; computing foundation                    |
| `operations_research` |             180,000 |          240s | +1 laboratory capacity                                          |
| `scientific_method`   |             160,000 |          180s | Project speed +10%; experimental breakthrough                   |
| `information_theory`  |             260,000 |          360s | Instrumentation breakthrough; learning foundation               |
| `machine_learning`    |             400,000 |          480s | Independent knowledge +10%; statistical tools                   |
| `intelligent_systems` |             650,000 |          720s | Intelligence readiness dossier, **not a first mind or new era** |

Every project requires a laboratory, established R&D and its displayed prerequisites. The final dossier additionally requires R&D level 2 and 60% active Autonomy. Corporate-era gates and legacy practical research do not gain new mandatory prerequisites.

Capacity is laboratories + R&D levels beyond level 1 + discovered/selected capacity bonuses, capped at six. Only assigned capacity is used. Players can fund parallel investigations, increase individual allocations, pause projects and choose a discipline focus. Focus redistributes the existing pool with double weight for its discipline; it does not create capacity. It also guides the existing enabled policy for immediate practical discoveries, without permitting automatic project funding. Active R&D provides 10% speed per level. Pausing R&D pauses all project progress. Research reserves still constrain automatic practical purchases; the interface explicitly explains that manual funding can use reserved knowledge.

Knowledge is charged once on authorisation. A funded project's payment, allocation, pause state and exact progress persist. The scheduler integrates up to the next completion, applies that result once, then recomputes economic and scientific rates. Completion order is stable for simultaneous projects. Split ticks and long intervals agree within numerical tolerance.

Offline time remains capped at eight hours. Only funded, unpaused projects advance. Completion can change subsequent rates during the credited interval. Offline processing never pays more knowledge, initiates another project, spends on construction, resolves a breakthrough or approves an investment. Return briefings name actual completed projects; the credited result is saved immediately.

Two optional breakthroughs follow Scientific Method and Information Theory. Replication trades independent knowledge for project speed; field science trades some laboratory output for community productivity. Instruments trade calibration overhead for capacity; archives improve knowledge without capacity. These are permanent, explicit Story choices, excluded from automatic routine decisions. No future AI governance policy has been selected.

## Four visual identities and a living world

The whole interface follows one semantic era palette: earthy timber/firelight; golden countryside; iron/copper; then dark glass/champagne gold. Panels, navigation, controls, forms, accents, icons and the environment change together. Terrain, trees, river and routes retain the established illustrated style. Typography becomes more mechanical in industry. Corporate infrastructure remains tied to ownership rather than being granted by the palette.

Owned buildings are focusable and inspectable in the scene. Inspectors show ownership and output; laboratories open Research, Headquarters opens management, and the chairman/residence opens personal affairs. Botanical field notes reflect actual agricultural discoveries. A compact infrastructure index provides larger phone controls and access to less prominent structures. Farms and early factories move into distinct scene positions when corporate facilities occupy their former sites.

Foragers, fire/smoke, crops, deliveries, industrial lights, corporate transport and laboratory details reflect the relevant ownership/discovery conditions. Detail is bounded by authored instances. Normal economy ticks update numbers and project bars without rebuilding the scene. Reduced motion suppresses ambient animation. Four palette checks cover representative text/control contrast at 4.5:1 or better; disabled discovery buttons use legible muted styling rather than translucent text.

New eras receive a short narrative title card, palette transformation and gentle camera reveal. The card is non-modal, dismissible and expires after ten seconds. Reduced motion removes reveal/palette animation. Migrated saves mark reached eras as seen, so existing players do not replay old transitions. Sound is deliberately deferred; this release does not introduce autoplay audio or a new sound preference.

## The chairman, activities and history

The persistent bathing mammal evolves through primitive, chieftain, industrial and corporate outfits. Eight optional cosmetics include robes, a notebook, monocle, bath headrest, executive coconut and champagne-gold towel. Equipped items appear in the world. The coconut and bathtub remain present throughout.

**Comfort** is independent of resources, Knowledge and Autonomy. Existing residence levels contribute 0/25/60, plus the Comfort of owned cosmetic investments. Unequipping changes appearance, not the investment already made. Cosmetics give no production, knowledge, capacity or Autonomy bonus. There is no new residence tier or forced economic purchase.

Two new voluntary activities complement the existing frenzy/build/research challenges:

- **Pattern Observatory:** three reasoning questions per investigation, with explanations and unlimited correction. Nine authored questions rotate across investigations. Reward is 10 Knowledge or five seconds of independent laboratory output, whichever is greater, capped at 20,000.
- **Circuit Workshop:** a solvable six-lamp neighbour-switch puzzle. There is no tapping timer or real production outage. Reward is 100 resources or ten seconds of production, whichever is greater, capped at 50,000.

Both preserve unfinished state, have a 180-second civilisation-time cooldown, and can be left with no penalty. They never become unattended maintenance. Larger expeditions, departmental negotiation games and additional puzzle families are deferred to a later content commission; the two new mechanics are complete rather than placeholder buttons.

The **Civilisation Chronicle**, reachable from Story or Empire, records real discoveries/project authorisations, era boundaries, decisions/breakthroughs, department development, new Autonomy milestones, approved strategic investments, residence upgrades, cosmetic acquisitions and first activity completions. Entries use credited civilisation elapsed time and run identity. They can be exported as text or copied, with download fallback if clipboard access fails.

Migration recovers facts available in the save without inventing their dates or order. Those facts appear separately under “Before the chronicle”, marked time unknown. Existing Autonomy is a baseline, not a fabricated newly achieved milestone. Previously unrecorded department/residence intermediate upgrade dates cannot be recovered. The structure supports future run histories; ascension stays disabled.

## Balancing and evaluation

No existing building/research prices, production values, era thresholds, department costs, reserve rules, proposal outcomes or eight-hour cap were changed. Optional new discoveries provide small targeted benefits. The 24 additions cost knowledge and do not become mandatory gates on the existing four eras.

Reproduce the comparison and scientific schedules with:

```sh
node scripts/simulate-discovery.js --write
```

[Simulation results](commission-003-simulation.json) include the full assumptions and all nine economic / nine scientific scenarios.

| Economic benchmark         | Corporate arrival, previous → current | First residence, previous → current |
| -------------------------- | ------------------------------------- | ----------------------------------- |
| Active, 2 taps/sec         | 6m21s → 6m10s                         | 19m08s–19m22s → 18m04s–18m17s       |
| Managed idle, 15 seed taps | 8m45s → 8m38s                         | 21m32s–21m46s → 20m33s–20m46s       |
| Visits once per minute     | 25m → 25m                             | 82m–84m → 78m–80m                   |

These ideal reinvestment strategies are comparisons, not ordinary-player promises. They buy optional discoveries and explicitly authorise eligible projects at visits. No offline spending is assumed. The roughly 1–6% earlier milestones are the result of the new optional discoveries rather than a change to old prices. Philosophy strengths remain distinct.

An isolated scientific benchmark starts with industrial discoveries, R&D level 2, sufficient upfront Knowledge, and no economic purchases. It allocates spare capacity at each explicit visit. With 1/3/6 laboratories (initial capacity 2/4/6), all eight projects finish in approximately **11m42s / 6m40s / 5m39s** with one-second management. Minute visits yield **15m / 9m / 8m** seen-at-return times. Knowledge acquisition is excluded from this isolated test; a normal civilisation must also fund 2.14m Knowledge.

Eight-hour visits require five explicit funding visits along the prerequisite chain, with results seen at 40 credited hours. Unused capacity is intentionally idle between visits: automatic project initiation remains prohibited. Single funded projects still complete at their exact time within each capped interval. This makes idle play safe, while active programme management has a meaningful advantage. Longer late-corporate pacing and player-authored future scheduling should be reviewed with play feedback before expanding this into a long-term economy.

## Engineering, verification and delivery

Schema **5**, content revision **3**, release/cache **0.5.0** (`mammal-v5.0.0`). The stable save key remains `world-zero-mammal`. Versions 1–4 migrate; old corporate decisions, department state, budgets, mandates and proposals remain intact. Malformed/future saves still block overwrites. New modules and styles belong to the installable offline shell and cache bootstrap.

Release verification covers:

- **56 engine tests:** old economics/migrations plus research prerequisites, exact scheduling, split/long intervals, capacity, focus conservation, offline limits, duplicate prevention, reserve/automation boundaries, Comfort independence, puzzle persistence/solvability, factual history and migration baselines.
- **Chromium:** existing gameplay/corporate flows plus all four palettes, contrast, funded projects, controls, map keyboard inspection, world interactions, cosmetics, chronicle downloads, both new activities, offline completion and skippable transitions at desktop, 390px and 320px.
- **WebKit:** iPhone SE, iPhone 13 and landscape profiles, including touch activation of the new world and scientific controls. Executed in GitHub Actions with required OS dependencies; this Cloud host lacks WebKit's GTK/input libraries.
- **Cached upgrades:** warm published shells `9e290e8` (v2), `0665cdf` (v3), `40467c6` (v4) upgrade, preserve progress and reboot offline.
- Content/JavaScript checks, cache-asset coverage, PWA metadata, reduced-motion behaviour, bounded scene detail and no scene rebuild during normal economic ticks.

The pull request's CI run is the final release gate before merging and GitHub Pages deployment. Automated device profiles do not replace a physical iPhone Home Screen installation and long-duration battery test. Saves remain local, with portable JSON backups; there is no account requirement or cloud save service.

## Recommendations for the next commission

Playtest knowledge affordability, capacity assignments and the late scientific chain with real returning players. Expand the authored activity/question pool and optional field expeditions before adding maintenance mechanics. Establish the first intelligent-machine narrative and its scientific/organisational gates with executive management; its governance, new economy, first-mind event and era activation remain uncommitted future decisions.
