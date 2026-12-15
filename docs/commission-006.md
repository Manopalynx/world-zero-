# Commission 006 — Interstellar Sovereignty

**Mammal Clicker v0.8.0 · schema 8 · content revision 6 · offline shell `mammal-v8.0.0`.**

The sixth playable era adds a connected, physical interstellar economy, scientific exploration, colony development and diplomacy to the existing civilisation. The homeworld, residence, original rock, economy, programmes, personal history and Chronicle remain in place. Multiversal Monopoly, Mammal Ascendant and destructive prestige remain disabled.

## Departure and political identity

Planetary Automation unlocks Orbital Engineering through the existing Planetary Coordination science. Four funded pre-departure projects establish orbital engineering, fusion propulsion, stellar navigation and deep-space communications. Entry also requires the orbital yard, a material foundry, communications array, four data centres, two quantum laboratories, mature departments, selected Executive authority, 90% active Autonomy and an idle fitted exploration vessel at home. Lifetime Resources alone never activate the era.

The player names their homeworld (default **Chalk Prime**), civilisation and executive title, then explicitly reviews and funds a first survey departure. Mara references the original purpose given to her, the Soup Dispute and the journey from the fire to space. The departure sequence can be closed immediately; ordinary gameplay continues and an existing civilisation never resets. The era begins at authorised launch; the first survey still requires actual travel and work.

Four lasting identities provide different capabilities, without a universal production bonus:

| Identity | Strategic distinction |
| --- | --- |
| Commercial Commonwealth | 20% lower future travel fees; commercial neighbours begin more open to exchange. |
| Scientific Federation | 20% shorter survey/investigation work; four rather than three scientific exchanges per charter. |
| Imperial Sovereignty | 20% faster colony development; neighbouring civilisations scrutinise expansion more closely. |
| Autonomous Directorate | One additional regional Compute per colonial relay; machine first contact recognises the administrative principle. |

Names and titles are personal; choosing Emperor does not disable criticism. Surveyed systems, colonies and player vessels can be renamed. Identity is a deliberate founding choice, not an automatic optimisation policy.

## Cartography and exploration

The initial region contains **16 star systems**, each with a primary planetary environment and a secondary moon or asteroid belt. The version-1 generator fixes an authored connected graph, with seeded coordinates, stellar classes, names, environments and discoveries. Fixed generator ID lists protect existing geography from later registry additions. The saved seed, generator version, discovered/surveyed state, ownership, names and decisions reproduce the region across reload/import/offline advancement. Subsequent sectors should have their own seed and version; do not change generator 1.

Only home and its immediate frontier are initially visible. Completing a survey reveals the system and adjacent connections. The SVG distinguishes unexplored, surveyed, inhabited and controlled systems, stellar colours/binaries, planetary environments and travelling vessels. Ships follow their actual saved paths. Touch panning, bounded zoom, keyboard system activation and an always-available list provide alternatives to precise map interaction. The existing persistent resource ledger remains visible.

Survey and investigation orders show the destination, vessel, financial/Knowledge funding, local material requirements where applicable, baseline duration, prerequisites and blockers. A paid exploration vessel travels to the destination and completes scientific work. Investigation results can wait indefinitely for an explicit discovery choice. Ten authored discoveries include an ancient glass archive, a living ocean, a sealed garden, a patient harbour, stellar signals, unusual footprints, a quiet machine and an unexpectedly ordinary rock. Some choices produce scientific information; others deliberately have no financial reward. Protecting the living ocean forbids settlement there. No response is selected offline.

## Vessels, physical materials and colonies

Three persistent vessel categories have distinct jobs:

| Vessel | Resources | Materials at home | Purpose |
| --- | ---: | ---: | --- |
| Exploration | 8 million | 80 | Survey and investigation; remains at its destination. |
| Colony | 14 million | 100 | Carries a settlement kit; becomes outpost infrastructure on arrival. |
| Logistics | 5 million | 70 | Actual material transport and prepaid return journeys. |

Fitting occupies the orbital yard for two credited minutes. A vessel has one location, one mission and one cargo hold. Approved programmes reserve their vessels before execution, so another programme or manual instruction cannot create a conflicting flight. Colony vessels remain in the fleet record as converted infrastructure rather than disappearing. Idle operational vessels can be sent to a different known destination. In-flight travel finishes its already authorised leg; there is no instantaneous mid-flight redirect.

Distance controls travel time and fee. Connections must be navigable, ordinary transport corridors must be surveyed, and transit through another civilisation requires peaceful passage. Future transit research shortens new journeys by 25%; an existing journey keeps its saved timetable. Travel uses compressed game distances, not a claim to model real astronomical times. Propulsion provisioning is included in the prepaid Resource fee; no fuel inventory or compulsory refuelling chore was introduced.

**Resources remain shared finance. Knowledge is shared scientific capacity. Fabrication Materials are the single new physical resource.** Home foundries produce 0.5 materials/sec each, up to four foundries. The original Resource and Knowledge production formulas and investments are unchanged. Colonial money is additional output; independent colonial Knowledge is archived locally until a relay connects it. Existing research continues using the same paid laboratory projects and capacity limits.

Material stock is recorded at a port, aboard a ship or committed to a construction package. Colonisation loads 200 materials at the origin: 100 committed to the settlement kit and 100 aboard the ship for the new port. A settlement is founded only after arrival. Production, consumption/commitment, actual deliveries and diplomatic supply are measured separately. Full destination storage leaves the whole shipment aboard; it is never silently lost or duplicated. Local reserves protect construction and dispatch.

The first region supports eight player colonies, one primary colony per system. Temperate, oceanic and arctic worlds need habitation research; desert/biological environments need adaptation; barren/volcanic worlds need planetary engineering. Environments provide bounded differences in industrial, biological or scientific suitability.

Colonies use **outpost → developing settlement → self-sustaining colony → advanced specialised world** packages, not a replay of the homeworld shop. Stage upgrades cost 12/24/42 million Resources and 200/400/700 locally available materials, with 5/10/15-minute baseline work. Closed ecologies and colonial automation gate advanced stages. A funded refit can change an established specialisation for 10 million Resources, 300 materials and ten minutes; strategic choices remain revisable.

Eight specialisations trade financial/material production, science, regional computation, shipping capacity and cultural identity. Industry produces strong materials, scientific/biological worlds prioritise Knowledge, compute worlds have much more local administrative capacity but need imports, logistics worlds improve departing cargo capacity, commercial worlds favour finance, and cultural worlds favour optional residential enjoyment. No single package maximises every output. Only one physical development job occupies a world at once.

## Logistics, delegation and regional administration

Routes identify an actual vessel, origin/destination ports, cargo quantity, travel time, source reserve and a bounded number of deliveries (1–10). The explicit travel budget is reserved separately from the wallet. Each round trip consumes its fee only when its real cargo loads. Insufficient material, a protected reserve, storage or corridor issues produce a blocker. Cancellation returns unused future fees; already loaded cargo completes its paid delivery/return and remains accounted for. Route funds that cannot fit in a full wallet remain recoverable.

Mara's eight new strategic templates cover survey, investigation, colonisation, development, logistics, relays, regional nodes and final sovereignty validation. They reuse existing Adviser/Assistant/Director/Executive/Administrator authority, global Compute, funding ledgers, reservations, priority, pooling rules, execution receipts, suspension, cancellation and bounded standing cycles. Manual management remains available. Programmes choose real eligible objectives and idle vessels; approvals cannot silently swap an instruction that changed while its review was open. Each delegated logistics programme comprises three real round trips, not an instant economic bonus.

A launch/funding receipt records what was authorised; programme completion waits for the physical objective to finish. Existing manual satisfaction avoids duplicate work. Unspent programme budgets remain recoverable. Suspending/cancelling future coordination does not destroy a vessel or undo already funded construction. To stop later tasks in an AI programme, control the parent authorisation as well as any individual route.

Global homeworld Compute and regional capacity are distinct constraints. Outposts start with a small local controller; relays, development, energy/compute specialisations, nodes and Directorate identity expand regional capacity. Delegated development normally requires a relay; building that first relay is a permitted bootstrap task. Local infrastructure extends Mara's operational reach without changing her identity or old character state. Manual administration and ordinary economic production remain available during shortages.

The executive dashboard and World link to an interstellar overview: discovered/surveyed systems, colonies, active journeys, cargo, decision counts and direct controls. Ports show their actual production, archive, material reserve and local Compute. Fleet and route panels show custody, progress, expenditure, remaining funds and blockers.

## Other civilisations and diplomacy

Three established civilisations begin with their own territories, material/Knowledge stocks and vessels. They develop at fifteen-minute credited boundaries and actual travel arrivals:

- **Pelagic Concord:** biological, scientific and distributed; stronger scientific output, biological exploration interests and shared-habitat ambitions.
- **Helix Exchange:** commercial and expansionist; stronger materials/trade and a preference for industrial opportunities.
- **Quiet Lattice:** machine administration and contemplation; a later second settlement and scientific/autonomous interests.

They survey, found a bounded second settlement, develop capabilities, accumulate/consume real stocks, dispatch signed trade shipments, offer arrangements and recognise neighbouring civilisations. Their material/scientific rates and charter returns differ. Their mutual arrangements arise from actual territorial adjacency. The model is bounded and deterministic, not a hidden full warfare simulator. It does not take player-claimed, protected or already mission-reserved worlds.

Surveying inhabited territory triggers first contact. Exchange, cautious communication and asserting sovereignty set separate trust/openness/tension conditions. Territorial expansion can create tension; explicit border review addresses it. There is no universal friendship score or automatic war.

Non-aggression provides peaceful passage. Scientific cooperation costs an explicitly approved million Resources and permits a bounded number of exchanges of the partner's actual scientific output. Material trade reserves 300,000 Resources for at most three 100,000-fee shipments, with faction-specific cargo. The partner must produce the materials, load a vessel and deliver them. Unused trade funds remain separate and recoverable. No major treaty, narrative response or unsolicited spending is approved offline. Full alliances, tactical warfare and coercive territorial conquest are deferred.

## Personal experience, character and atmosphere

The chairman may acquire an optional executive spacecraft, bathing deck, observation lounge and longevity-enabled garden. Personal location/journey state is separate from operational fleets; visits require a known controlled destination, an explicit fare and real travel time. Executive management remains available everywhere. Optional colonial retreats and local environmental colours provide a personal view beyond home. The existing illustrated residence, equipped clothes, decorations, Comfort and museum remain intact, and home is always reachable.

Personal purchases grant Comfort only. There are no age, hunger, sleep or mortality timers. Mammalian Longevity is optional science; post-biological existence remains a future decision. The initial personal deck reuses the established illustrated residence style with a planetary observation window and visible installed facilities; it is not a free-form ship-interior editor.

Five new authored conversation topics cover departure, other minds, colonial ethics, biological continuity and the completed stellar civilisation. Six additional contextual ambient lines join the earlier 82, plus first-departure, contact, agreement, discovery, travel and completion responses. Old purposes, doctrines, Soup Dispute, Project Mammal and conversation memory continue. No runtime AI service is used.

A deep-space palette, seeded star colours, planetary portraits, colony horizons, orbital yard artwork, alien emblems, visible journeys and an additional quiet procedural sound profile establish the era. Personal spaces retain calmer ambience and all existing audio preferences. Reduced motion removes decorative animation; SVG/list interaction and touch-sized controls keep the map usable on phones.

## Scheduling, preservation and verification

Schema 8 adds neutral stellar state to v0.7 saves and appends an empty sixth bucket to existing source/era statistics and samples. Existing values, budgets, active research, customisations, decisions, character history and Planetary completion are retained. Earlier migrations continue through the same bridge. Stable IDs and generator version 1 preserve geography. Validation covers finances, cargo, routes, mission references, unique fleet/order IDs, capacities, state bounds and authored choices. The service worker includes every new runtime module and stylesheet.

Authorised journeys, paid construction, investigations, recurring routes, programme tasks, personal travel and bounded NPC development may advance offline. The cap remains **eight credited hours**. Environmental advancement stops at ship arrivals, work completion, NPC turns, research/sampling boundaries and local material thresholds. The existing AI pulse is retained for authority/purchase coordination, but external travel waits skip to relevant boundaries. Interrupted and continuous execution produce the same missions, holdings and decisions within numeric tolerance. Repeated loading cannot deliver the same cargo or complete research twice.

Return briefings report actual surveys, investigations, foundations, shipments, generated materials, expenditure, NPC actions, pending decisions and a bounded recent log. Statistics append the sixth infrastructure-source bucket and interstellar expenditure without inventing earlier history. Mission logs retain 120 entries, order records up to 256 and route records up to 24 with protected active references. The existing 2,000-entry Chronicle is preserved; its cap now refuses extra entries instead of invalidating an otherwise sound save. Important milestones also have persistent domain state and achievement counters.

Representative scripted-chairman simulations start with completed Planetary Automation, 500 million Resources, 3 million Knowledge and the existing industrial/scientific base. They explicitly fund actions only at check-ins; intervening advancement uses the same offline-safe engine. A Scientific Federation with 30-second decisions departs at about 14 minutes and reaches sovereignty at about 173 minutes. A Commonwealth with ten-minute check-ins departs at about 30 minutes and matures at about 250 minutes. Both develop three colonies, make many physical deliveries, perform at least eight surveys/three investigations, establish contact and complete real delegated programmes. These are representative trajectories, not a promise about every existing player's wealth or choices.

The release gate includes 117 engine/save/economy/audio checks; new generation, mission, cargo conservation, budget, local reserve, queue, diplomacy, NPC, migration and personal-travel checks; representative progression simulations; Chromium desktop/390px/320px flows; iPhone SE/13/landscape WebKit flows; cached upgrades from published schemas 2–7; existing five-era browser coverage; and a live public/offline smoke after deployment. Final status is recorded on the release pull request and Actions checks.

## Deliberate limits and future expansion

The release is a coherent local interstellar region, not a complete Stellaris simulation. Additional sectors, multiple player colonies in one system, tactical warfare, formal alliances, occupation and diplomatic AI with long-term negotiated agendas are future work. NPC expansion stops at two controlled systems per civilisation, though scientific/economic and agreed trade activity continues. Expedition outcomes are authored; no generative service or hidden probabilistic reward rerolling is involved.

Personal travel is controlled-world visitation, not free flight. Existing paths finish before a vessel receives another mission. The executive deck and retreats share the established artwork/customisation system rather than implement arbitrary furniture placement aboard a modular spaceship. No separate orbital-city economy, exotic currency, fuel inventory, professionally produced soundtrack or new prestige system was added.

Physical iPhone Home Screen installation, battery use and audio on real hardware still benefit from device checks; automated WebKit profiles do not establish those results. Browser storage/export remains the persistence model, without account sync.

For the next expansion, preserve existing sectors through versioned generators, extend destination IDs with sector/body identity through an explicit migration, develop diplomacy around bounded commitments and actual logistical reach, and make any next-era threshold a scientific/narrative achievement. Multiversal Monopoly and ascension must require their own authorised commission.
