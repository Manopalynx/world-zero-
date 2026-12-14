# Commission 002 · The Corporate Revolution

Implemented on top of Commission 001. All previous building IDs, research, achievements, soup decisions and economic base values remain intact. This release activates **Chalk Industries**, the fourth era; Intelligence, later eras and ascension remain disabled.

## The corporate loop

Reach 1,000,000 lifetime resources → build Headquarters → establish departments → choose a founding philosophy → develop delegation and autonomy → invest in specialised proposals and executive comfort.

The existing resource-generated research currency is retained. Laboratories provide a second, independent **source** of the same research/knowledge currency, rather than converting or deleting existing research balances.

| Building                         | Base resource price | Resources / sec | Independent knowledge / sec | Unlock / role                                                                               |
| -------------------------------- | ------------------: | --------------: | --------------------------: | ------------------------------------------------------------------------------------------- |
| Chalk Industries Headquarters    |             750,000 |             100 |                           0 | Corporate era; one headquarters; unlocks departments and founding event                     |
| Research Laboratory              |           1,500,000 |               0 |                         600 | Headquarters; knowledge continues even with zero resource output                            |
| Automated Manufacturing Facility |           2,800,000 |          14,000 |                           0 | Headquarters; advanced economic engine                                                      |
| Communications Network           |           1,250,000 |             500 |                           0 | Headquarters; enables department level 2; five networks maximum                             |
| Robotics Laboratory              |           3,500,000 |           1,600 |                         100 | Network + 45% active autonomy; enables targets, tier 3 and advanced research; three maximum |

Prices retain the existing 1.17 growth curve. Department efficiency can discount construction, including manual orders. New technology costs are 80,000 / 250,000 / 650,000 knowledge; existing discoveries retain their original prices and effects.

## Autonomy

Autonomy is derived, not bought as a stat and not applied as a production multiplier. It stays hidden until delegation research or Headquarters makes it relevant. The interface distinguishes **active autonomy** from **capability unlocked**.

- Each unlocked existing policy provides 10 capability points. Active points require its toggle to be enabled and its established department to be running.
- Each department level adds 5 capability points. These become active when the department runs with its corresponding policy enabled.
- Corporate Charter, Departmental Workflows and Robotic Delegation add 5, 10 and 10 points. These are active only when a delegation policy is running.
- Both values cap at 100. Wealth alone contributes zero.

Active autonomy gates robotics at 45%, tier 3 departmental development and robotic delegation at 60%, and residence upgrades at 50% / 75%. Pausing departments or disabling policies lowers active autonomy; unlocking a capability alone does not claim the civilisation is operating autonomously. Existing unlocked policies continue working without requiring department establishment.

## Departments and authority

Each department has three levels, can be paused/resumed, and costs its base investment multiplied by 3 for each subsequent level.

| Department             | Base establishment cost | Level benefits                                                                  |
| ---------------------- | ----------------------: | ------------------------------------------------------------------------------- |
| Operations             |                 250,000 | Resource output +4% per level; levels 2–3 reduce construction prices by 5% each |
| Research & Development |                 350,000 | Independent knowledge +15% per level; level 2 unlocks research priorities       |
| Commerce               |                 300,000 | Resource output +3% per level; access to economic and strategic programmes      |

Level 2 requires a network; level 3 requires robotics and 60% active autonomy. Each owned network increases departmental bonus magnitudes by 5%, capped at five networks. These infrastructure and department investments improve organisational efficiency; the autonomy percentage itself does not multiply production.

Resource and knowledge reserves protect funds from **automatic** spending. Manual purchases, research, department development and proposal approvals remain executive orders and can spend those reserves. Reserves are available to existing automation users before Headquarters. A targeted building mandate requires robotics and Operations level 2; it waits for the chosen investment rather than spending the earmarked funds elsewhere. Research priorities unlock at R&D level 2: discovery order, cheapest, or corporate first.

## Founding philosophy and soup history

The founding event is always manual, even when routine-event delegation is enabled. Founding choices are permanent for the run; existing soup decisions are preserved.

- **Expansion:** automated manufacturing +25%; Operations investments cost 15% less; infrastructure opportunities.
- **Innovation:** independent knowledge +35%; R&D investments cost 15% less; scientific opportunities.
- **Prosperity:** loyalty +15; community production +20%; Commerce investments cost 15% less; public-comfort opportunities.

Earlier soup history also reduces a relevant department's costs by 15%: exclusive soup → Operations, shared soup → R&D, monetised soup → Commerce. These discounts combine multiplicatively with founding discounts. Each soup path unlocks a distinct later proposal. Loyalty remains descriptive alongside its existing economic effects; this commission does not introduce population loss or unrest penalties.

## Executive proposals

Twelve authored proposals form five mutually exclusive programmes: Operations, R&D, Commerce, founding philosophy and soup legacy. Every card names its department, investment, benefit and permanent trade-off. Comparing alternatives lets the player request the other strategy before deciding. Example: manufacturing throughput trades independent knowledge for output; precision takes the opposite direction.

Only one offer is pending at a time. An eligible department can submit the first immediately; later offers are spaced by at least three active office minutes. Proposals produce no intrusive toast or modal. Approve pays once, decline costs nothing, and defer waits five active minutes. Deferred proposals remain reviewable. Approving one route withdraws its programme's alternatives. All investments remain explicit executive decisions; automation never approves them.

This is a finite authored proposal catalogue, rather than an unlimited procedural generator. Future commissions can add programmes through the registry. No recurring upkeep, random losses or hidden liabilities have been introduced.

## World and executive comfort

The corporate campus uses the original vector-art language: a flagged CHALK headquarters, laboratories, automated factories, communications towers, paved links and robotic workshops. Ownership unlocks sprites, higher counts expand facilities, and residence investments add a private villa, then a coconut pavilion with a lavish gold-rimmed bath. Environmental lights, signals and conveyors respect reduced-motion preferences. Residence upgrades cost 3,000,000 and 9,000,000 resources and confer comfort/achievements rather than a hidden economic multiplier.

New achievements: Executive Material; Management Manages Management; Essential Executive Infrastructure; Hard Work Hard; Coconut Economics. Existing achievements remain intact.

## Return briefings and offline rules

After at least one minute away, a briefing replaces the old earnings toast. It reports actual credited resources, total research/knowledge, the independent laboratory portion, and outstanding story/proposal decisions. It does not invent completed research, spending, proposals or departmental activity.

Production retains the eight-hour cap. Offline processing and hidden-tab processing do not purchase, research, approve investments, choose philosophies, establish departments or generate proposals. The active office clock controls proposal scheduling. Returning to a hidden tab collects the uncredited production once and updates its checkpoint.

## Persistence and delivery

Save schema **4**, content revision **2**, same stable storage key. Version 3 receives neutral corporate defaults and zero ownership for new buildings; all original balances and policy toggles survive. Versions 1 and 2 continue to migrate. Corporate levels, pause states, reserves, mandates, residence, proposal statuses and active office timing round-trip. Invalid reserves, levels, targets and conflicting programme approvals are rejected. Unreadable/future saves still block writes and remain exportable for recovery.

A versioned bootstrap entry and explicit worker update prevent cached Commission 001 scripts from retaining the older engine. Regression tests start from both published schema 2 and schema 3 shells with warm browser caches, migrate progress and perform offline reboots.

## Economic evaluation

Run `npm run simulate` to reproduce the nine deterministic benchmarks in [commission-002-simulation.json](commission-002-simulation.json). The first draft completed the corporate layer too quickly; new investment prices were raised and production values rescaled without changing earlier eras.

| Scenario                                                          | Corporate reached | Headquarters | First residence | Robotics / 90% autonomy benchmark                        |
| ----------------------------------------------------------------- | ----------------- | ------------ | --------------- | -------------------------------------------------------- |
| Active, 2 taps/sec with ideal reinvestment                        | 6m 21s            | 7m 16s       | 19m 8s–19m 22s  | 20m 49s–21m 12s                                          |
| Managed idle, 15 seed taps then no further gathering              | 8m 45s            | 9m 39s       | 21m 32s–21m 46s | 23m 13s–23m 36s                                          |
| Returning idle, visits once/minute with no between-visit spending | 25m               | 25m          | 82m–84m         | 75m–76m for robotics; 82m–84m for the combined benchmark |

These are benchmark strategies, not promises of ordinary player times. They assume disciplined reinvestment, prompt research, shared soup and deliberate saving for corporate goals. They do not approve optional proposals, use frenzy rewards or simulate an optimal strategy search. The active/managed simulations can reach 90% after robotics later than the building purchase; the JSON records purchases and final autonomy separately. The returning-idle model does not secretly spend during absences.

Expansion favours resource output; Innovation materially increases independent knowledge; Prosperity preserves stronger community output and loyalty. These have different strengths rather than an asserted universal optimum. Real player feedback should guide later tuning.

## Verification and limitations

- Engine, economic invariants, autonomy/capability distinctions, gated department spending, reserves, targets, philosophy, proposals, honest offline reporting, migration and state integrity are covered by automated tests.
- Browser flows exercise departmental development, mandates, reserves, founding, robotics, residence, proposal alternatives, approvals and reload on desktop and phone layouts.
- WebKit runs the same corporate flow on iPhone SE, iPhone 13 and landscape profiles. Cached-upgrade tests cover the last two deployed schemas.
- New art is reviewed in captured desktop/mobile views, with existing reduced-motion rules retained.

Physical iPhone installation remains a device check; automated WebKit emulates device profiles. Saves remain local with JSON backups. Loyalty has no population/unrest simulation. Proposals are finite authored programmes. Ascension and later eras remain disabled. These are scope boundaries, not silently introduced long-term design systems.
