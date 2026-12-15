import { galaxy, neighbours, path, distance } from "./galaxy.js";
import {
  IDENTITIES,
  NPCS,
  VESSELS,
  SPECIALISATIONS,
  PLANET_TYPES,
  ANOMALIES,
} from "../data/interstellar.js";
import { earn } from "./economy.js";
import { income, spend, add } from "./statistics.js";
import { record } from "./history.js";
import { autonomy } from "./organisation.js";
const cap = 1e12;
export const chart = (s) => galaxy(s.stellar.seed, s.stellar.mapVersion);
export const worldName = (s, id) =>
  s.stellar.worlds[id]?.name || s.stellar.systems[id]?.name || id;
export const cleanName = (text, fallback, max = 32) =>
  String(text || "")
    .normalize("NFC")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, max) || fallback;
const say = (s, text) => {
  if (!s.ai.active) return;
  s.ai.messages.push({ speaker: "ai", text, time: s.played });
  s.ai.messages = s.ai.messages.slice(-16);
  s.ai.lastSpoke = s.played;
};
function log(s, text, kind = "stellar", subject = null) {
  const x = s.stellar;
  x.sequence++;
  x.log.push({ id: x.sequence, time: s.played, text });
  x.log = x.log.slice(-120);
  if (subject !== null) record(s, kind, String(subject), text);
}
export function initialise(s) {
  const x = s.stellar;
  if (x.initialised || !s.owned.orbital_yard) return false;
  x.initialised = true;
  const g = chart(s);
  for (const system of g.systems)
    x.systems[system.id] = {
      name: system.id === "s0" ? x.homeName : system.name,
      discovered: false,
      surveyed: false,
      protected: false,
      owner: null,
      anomaly: null,
    };
  x.systems.s0 = {
    name: x.homeName,
    discovered: true,
    surveyed: true,
    protected: false,
    owner: "player",
    anomaly: null,
  };
  x.worlds.s0 = {
    name: x.homeName,
    owner: "player",
    stage: 4,
    specialisation: "industry",
    materials: 0,
    reserve: 0,
    archive: 0,
    relay: true,
    node: false,
    founded: s.played,
  };
  for (const id of neighbours(g, "s0")) x.systems[id].discovered = true;
  x.npcs = NPCS.map((n) => ({
    id: n.id,
    home: n.home,
    materials: 600,
    knowledge: 0,
    level: 1,
    actions: 0,
    surveyed: [n.home],
    contacted: false,
    contact: null,
    offer: null,
    relations: { trust: 0, openness: 0, tension: 0 },
    treaties: { nonaggression: false, science: false, trade: false },
    exchanges: 0,
    tradeTrips: 0,
    tradeFunded: 0,
    tradeRemaining: 0,
    tradeSpent: 0,
    tradeRefunded: 0,
    links: Object.fromEntries(
      NPCS.filter((o) => o.id !== n.id).map((o) => [o.id, "none"]),
    ),
  }));
  for (const n of x.npcs) {
    x.systems[n.home].owner = n.id;
    for (const type of ["explorer", "colony", "logistics"])
      newFleet(s, type, n.home, n.id);
  }
  x.nextNPC = s.played + 900;
  log(
    s,
    "The orbital yard opens. A small neighbourhood awaits its first survey.",
    "orbital",
    "yard",
  );
  return true;
}
function newFleet(s, type, location, owner = "player") {
  const x = s.stellar;
  const f = {
    id: ++x.fleetSerial,
    name:
      owner === "player"
        ? `${VESSELS[type].name} ${x.fleets.filter((f) => f.owner === owner && f.type === type).length + 1}`
        : `${NPCS.find((n) => n.id === owner).name} · ${type}`,
    owner,
    type,
    location,
    status: "idle",
    cargo: 0,
    journey: null,
    order: 0,
    route: 0,
  };
  x.fleets.push(f);
  return f;
}
export const playerWorlds = (s) =>
  Object.entries(s.stellar.worlds).filter(([, w]) => w.owner === "player");
export function rates(s, id) {
  const w = s.stellar.worlds[id];
  if (!w || w.owner !== "player")
    return { resources: 0, knowledge: 0, materials: 0 };
  if (id === "s0")
    return {
      resources: 0,
      knowledge: 0,
      materials: (s.owned.orbital_foundry || 0) * 0.5,
    };
  if (w.stage === 1) return { resources: 1000, knowledge: 0, materials: 0.1 };
  const spec = SPECIALISATIONS.find((v) => v.id === w.specialisation),
    p = PLANET_TYPES[chart(s).systems.find((v) => v.id === id).planets[0].type],
    factor =
      w.specialisation === "biology"
        ? p.bio
        : w.specialisation === "industry"
          ? p.industry
          : w.specialisation === "science"
            ? p.science
            : 1;
  return {
    resources: spec.resources * w.stage * factor,
    knowledge: spec.knowledge * w.stage * factor,
    materials:
      spec.materials *
      w.stage *
      (w.specialisation === "industry" ? p.industry : 1),
  };
}
export function regionalCompute(s, id) {
  const w = s.stellar.worlds[id];
  if (!w) return { total: 1, occupied: 0, available: 1 };
  const total =
    id === "s0"
      ? 4 +
        Object.entries(s.owned).reduce(
          (n, [key, v]) =>
            n +
            v *
              ({
                data_centre: 4,
                quantum_lab: 12,
                orbital_relay: 4,
                orbital_data: 6,
                intelligence_directorate: 2,
              }[key] || 0),
          0,
        )
      : 1 +
        (w.relay ? Math.floor(w.stage / 2) + 1 : 0) +
        (w.node ? 3 : 0) +
        (w.specialisation === "compute" ? 3 * w.stage : 0) +
        (w.specialisation === "energy" ? 2 : 0) +
        (w.relay && s.stellar.identity === "directorate" ? 1 : 0);
  const occupied = s.ai.programmes.filter(
    (p) => p.status === "running" && p.tasks[p.index]?.stellar?.system === id,
  ).length;
  return { total, occupied, available: Math.max(0, total - occupied) };
}
export function readiness(s, c) {
  return [
    ["Planetary Automation Project complete", s.ai.stats.planetary],
    [
      "Orbital engineering, fusion propulsion, navigation and deep-space communications",
      [
        "orbital_engineering",
        "fusion_propulsion",
        "stellar_navigation",
        "deep_space_comms",
      ].every((id) => s.research.includes(id)),
    ],
    [
      "Orbital yard, material foundry and communications array",
      !!s.owned.orbital_yard &&
        !!s.owned.orbital_foundry &&
        !!s.owned.orbital_relay,
    ],
    [
      "Four data centres and two quantum laboratories",
      s.owned.data_centre >= 4 && s.owned.quantum_lab >= 2,
    ],
    [
      "Mature departments and Executive authority",
      Object.values(s.corporate.departments).every((d) => d.level >= 3) &&
        s.ai.authority >= 3,
    ],
    ["90% active Autonomy", autonomy(s, c).active >= 90],
    [
      "An idle exploration vessel at home",
      s.stellar.fleets.some(
        (f) =>
          f.owner === "player" &&
          f.type === "explorer" &&
          f.location === "s0" &&
          f.status === "idle",
      ),
    ],
  ];
}
export function sovereignRequirements(s) {
  const x = s.stellar,
    colonies = playerWorlds(s).filter(([id]) => id !== "s0");
  return [
    [
      "Three self-sustaining colonies with three different specialisations",
      colonies.filter(([, w]) => w.stage >= 3).length >= 3 &&
        new Set(
          colonies
            .filter(([, w]) => w.stage >= 3)
            .map(([, w]) => w.specialisation),
        ).size >= 3,
    ],
    [
      "Eight surveyed systems and three investigated discoveries",
      x.stats.surveys >= 8 && x.stats.investigations >= 3,
    ],
    [
      "Six actual deliveries connecting at least two colonies",
      x.stats.deliveries >= 6 && x.stats.deliveryPorts.length >= 2,
    ],
    [
      "Three colonial relays and two regional nodes",
      colonies.filter(([, w]) => w.relay).length >= 3 &&
        colonies.filter(([, w]) => w.node).length >= 2,
    ],
    ["Five completed interstellar programmes", x.stats.programmes >= 5],
    [
      "Resolved first contact and a peaceful agreement",
      x.stats.contacts >= 1 &&
        x.npcs.some(
          (n) =>
            n.treaties.nonaggression || n.treaties.science || n.treaties.trade,
        ),
    ],
    [
      "Advanced interstellar science",
      [
        "stellar_sovereignty",
        "transit_dynamics",
        "interstellar_coordination",
      ].every((id) => s.research.includes(id)),
    ],
    [
      "Executive authority and 90% active Autonomy",
      s.ai.authority >= 3 && autonomy(s).active >= 90,
    ],
  ];
}
export function itinerary(s, from, to, { survey = false, npc = null } = {}) {
  const x = s.stellar,
    g = chart(s);
  return path(g, from, to, (id) => {
    if (npc) return true;
    const r = x.systems[id];
    if (!r?.discovered) return false;
    if (!survey && !r.surveyed) return false;
    if (r.owner && r.owner !== "player")
      return (
        survey || !!x.npcs.find((n) => n.id === r.owner)?.treaties.nonaggression
      );
    return true;
  });
}
export function journeySeconds(s, route) {
  return Math.max(
    30,
    Math.ceil(
      distance(chart(s), route) *
        0.65 *
        (s.research.includes("transit_dynamics") ? 0.75 : 1),
    ),
  );
}
const fee = (s, route) =>
  Math.ceil(
    journeySeconds(s, route) *
      2000 *
      (s.stellar.identity === "commonwealth" ? 0.8 : 1),
  );
function startJourney(s, f, route) {
  f.status = "travel";
  f.journey = {
    path: route,
    started: s.played,
    due: s.played + journeySeconds(s, route),
    destination: route.at(-1),
  };
}
const activeWorldJob = (s, id) =>
  s.stellar.orders.some(
    (o) =>
      o.system === id &&
      ["develop", "refit", "relay", "node"].includes(o.kind) &&
      o.status !== "complete",
  );
export function quote(s, request, c, ignoreProgramme = null) {
  const x = s.stellar,
    q = {
      ...request,
      money: 0,
      science: 0,
      materials: 0,
      seconds: 0,
      blocker: "",
    };
  const fail = (text) => ({ ...q, blocker: text });
  if (!x.initialised) return fail("Construct the orbital yard first.");
  if (!x.departed && request.kind !== "vessel")
    return fail(
      "Explicitly authorise the first departure before assigning stellar missions.",
    );
  const id = request.system || "s0",
    w = x.worlds[id],
    system = chart(s).systems.find((v) => v.id === id);
  q.system = id;
  if (!system) return fail("Select a valid system.");
  if (request.kind === "vessel") {
    const v = VESSELS[request.vessel];
    if (!v) return fail("Choose a vessel category.");
    if (
      request.vessel === "colony" &&
      !s.research.includes("extraterrestrial_habitation")
    )
      return fail("Research Extraterrestrial Habitation.");
    if (
      request.vessel === "logistics" &&
      !s.research.includes("cargo_transport")
    )
      return fail("Research Cargo Transport.");
    if (!s.research.includes("stellar_navigation"))
      return fail("Research Stellar Navigation.");
    if (x.fleets.filter((f) => f.owner === "player").length >= 20)
      return fail("The current local-region fleet limit is twenty vessels.");
    if (x.orders.some((o) => o.kind === "vessel" && o.status !== "complete"))
      return fail("The orbital yard is fitting an authorised vessel.");
    Object.assign(q, {
      money: v.money,
      materials: v.materials,
      seconds: 120,
      system: "s0",
    });
  } else if (["develop", "refit", "relay", "node"].includes(request.kind)) {
    if (!w || w.owner !== "player" || id === "s0")
      return fail("Select an established colony.");
    if (activeWorldJob(s, id))
      return fail("A funded development project already occupies this world.");
    if (request.kind === "develop" || request.kind === "refit") {
      if (w.stage >= 4 && request.kind === "develop")
        return fail("This world has reached its current development limit.");
      if (w.stage >= 2 && !s.research.includes("closed_ecologies"))
        return fail("Research Closed Ecologies.");
      if (w.stage >= 3 && !s.research.includes("colonial_automation"))
        return fail("Research Colonial Automation.");
      if (
        !SPECIALISATIONS.some(
          (z) => z.id === (request.specialisation || w.specialisation),
        )
      )
        return fail("Choose a specialisation.");
      q.specialisation = request.specialisation || w.specialisation;
      if (
        request.kind === "refit" &&
        (w.stage < 2 || q.specialisation === w.specialisation)
      )
        return fail(
          "Choose a different focus at a developing or mature colony.",
        );
      Object.assign(q, {
        money: [0, 12000000, 24000000, 42000000][w.stage],
        materials: [0, 200, 400, 700][w.stage],
        seconds:
          [0, 300, 600, 900][w.stage] *
          (x.identity === "sovereignty" ? 0.8 : 1),
      });
      if (request.kind === "refit")
        Object.assign(q, { money: 10000000, materials: 300, seconds: 600 });
    } else {
      const relay = request.kind === "relay";
      if (relay ? w.relay : w.node)
        return fail("This infrastructure is already present.");
      if (
        !relay &&
        (!w.relay || !s.research.includes("distributed_intelligence"))
      )
        return fail("A relay and Distributed Intelligence are required.");
      Object.assign(q, {
        money: relay ? 6000000 : 10000000,
        materials: relay ? 100 : 180,
        seconds: relay ? 240 : 360,
      });
    }
  } else if (request.kind === "validation") {
    if (
      x.stats.complete ||
      x.orders.some((o) => o.kind === "validation" && o.status !== "complete")
    )
      return fail("Stellar validation is already complete or authorised.");
    if (sovereignRequirements(s).some(([, met]) => !met))
      return fail("Complete the Stellar Sovereignty readiness dashboard.");
    Object.assign(q, {
      money: 25000000,
      science: 2000000,
      materials: 500,
      seconds: 1800,
      system: "s0",
    });
  } else {
    const f = x.fleets.find(
      (f) => f.id === Number(request.fleet) && f.owner === "player",
    );
    if (!f || f.status !== "idle" || f.route)
      return fail("Select an idle, unassigned vessel.");
    if (
      s.ai.programmes.some(
        (p) =>
          p.id !== ignoreProgramme &&
          !["completed", "cancelled"].includes(p.status) &&
          p.tasks
            .slice(p.index)
            .some(
              (t) =>
                t.type === "stellar" &&
                t.stellar.fleet === f.id &&
                !taskSatisfied(s, p, t),
            ),
      )
    )
      return fail(
        "This vessel is reserved by an approved programme. Cancel that authorisation to redirect it.",
      );
    q.fleet = f.id;
    const survey = request.kind === "survey" || request.kind === "investigate";
    const route = itinerary(s, f.location, id, { survey });
    if (!route)
      return fail(
        "No authorised navigable connection reaches this destination. Survey the corridor or agree peaceful passage.",
      );
    q.path = route;
    q.seconds = journeySeconds(s, route);
    q.money = fee(s, route);
    if (request.kind === "survey") {
      if (f.type !== "explorer")
        return fail("A survey requires an exploration vessel.");
      if (x.systems[id].surveyed)
        return fail("This system is already surveyed.");
      q.seconds += 180 * (x.identity === "federation" ? 0.8 : 1);
    } else if (request.kind === "investigate") {
      if (
        f.type !== "explorer" ||
        !x.systems[id].surveyed ||
        x.systems[id].anomaly !== "pending"
      )
        return fail("Survey a discovery and select an exploration vessel.");
      if (!s.research.includes("astrobiology"))
        return fail("Research Astrobiology.");
      q.money += 1500000;
      q.science = 50000;
      q.seconds += 420 * (x.identity === "federation" ? 0.8 : 1);
    } else if (request.kind === "colonise") {
      if (
        f.type !== "colony" ||
        !s.research.includes("extraterrestrial_habitation")
      )
        return fail("A colony vessel and habitation science are required.");
      if (
        !x.systems[id].surveyed ||
        x.systems[id].owner ||
        x.systems[id].protected ||
        x.fleets.some(
          (v) =>
            v.owner !== "player" &&
            v.type === "colony" &&
            v.journey?.destination === id,
        )
      )
        return fail(
          "The surveyed primary world must be unclaimed and unprotected.",
        );
      if (
        system.anomaly === "living_ocean" &&
        x.systems[id].anomaly !== "complete"
      )
        return fail(
          "Investigate the living ocean and decide its settlement policy before founding an outpost.",
        );
      const type = PLANET_TYPES[system.planets[0].type];
      if (type.requires && !s.research.includes(type.requires))
        return fail(
          "This environment requires " +
            type.requires.replaceAll("_", " ") +
            ".",
        );
      if (playerWorlds(s).length >= 9)
        return fail(
          "Eight colonies can be administered in the initial sector.",
        );
      if (!x.worlds[f.location] || x.worlds[f.location].owner !== "player")
        return fail("Load the settlement kit at a controlled world.");
      q.money += 18000000;
      q.materials = 200;
      q.source = f.location;
    } else if (request.kind === "route") {
      if (f.type !== "logistics" || !s.research.includes("cargo_transport"))
        return fail("A logistics vessel and cargo science are required.");
      const from = request.from || f.location,
        to = id;
      if (
        from !== f.location ||
        !x.worlds[from] ||
        x.worlds[from].owner !== "player" ||
        !w ||
        w.owner !== "player" ||
        from === to
      )
        return fail(
          "A route needs two different controlled ports and a vessel at the origin.",
        );
      if (
        x.routes.length >= 24 &&
        x.routes.every(
          (r) =>
            r.status === "active" ||
            r.remaining ||
            x.fleets.some((f) => f.route === r.id),
        )
      )
        return fail(
          "All route records are in use. Complete or cancel a current route.",
        );
      const amount = Number(request.amount ?? 100),
        trips = Number(request.trips ?? 3),
        capacity =
          VESSELS.logistics.capacity +
          (s.stellar.worlds[from].specialisation === "logistics" ? 40 : 0);
      if (
        !Number.isSafeInteger(amount) ||
        amount < 1 ||
        amount > capacity ||
        !Number.isSafeInteger(trips) ||
        trips < 1 ||
        trips > 10
      )
        return fail("Choose 1–" + capacity + " materials and 1–10 deliveries.");
      Object.assign(q, {
        amount,
        trips,
        from,
        to,
        materials: amount,
        source: from,
        tripCost: 2 * fee(s, route),
        money: 2 * fee(s, route) * trips,
        seconds: q.seconds * 2 * trips,
      });
    } else if (request.kind !== "move")
      return fail("Unknown interstellar instruction.");
  }
  if (q.materials > 0) {
    const source = q.source || q.system,
      local = x.worlds[source];
    if (
      !local ||
      local.owner !== "player" ||
      local.materials - q.materials < local.reserve - 1e-8
    )
      return fail(
        "Local Fabrication Materials have not arrived, or the local reserve protects them.",
      );
  }
  if (
    x.orders.some(
      (o) =>
        o.status !== "complete" &&
        o.system === q.system &&
        o.kind === q.kind &&
        ["survey", "investigate", "colonise", "validation"].includes(q.kind),
    )
  )
    return fail("This objective already has an authorised mission.");
  return q;
}
function canDebit(balance, amount) {
  const delta = balance - (balance - amount);
  return (
    Number.isFinite(amount) &&
    amount >= 0 &&
    amount <= balance &&
    (amount === 0 ||
      (delta > 0 && Math.abs(delta - amount) <= Math.max(1e-6, amount * 1e-12)))
  );
}
function compactOrders(s) {
  const x = s.stellar;
  if (x.orders.length < 256) return;
  const keys = new Set(
    s.ai.programmes
      .filter((p) => !["completed", "cancelled"].includes(p.status))
      .flatMap((p) => p.tasks.map((t, i) => `ai:${p.id}:${p.cycles}:${i}`)),
  );
  x.orders = x.orders.filter((o) => o.status !== "complete" || keys.has(o.key));
}
export function issue(
  s,
  request,
  c,
  { origin = "manual", key = null, programmeId = null } = {},
) {
  const x = s.stellar;
  if (key && x.orders.some((o) => o.key === key)) return false;
  const q = quote(s, request, c, programmeId);
  if (q.blocker) return false;
  if (
    !canDebit(s.money, q.money) ||
    !canDebit(s.science, q.science) ||
    (origin !== "ai" &&
      (s.money - q.money < s.corporate.reserve ||
        s.science - q.science < s.corporate.scienceReserve))
  )
    return false;
  compactOrders(s);
  if (x.orders.length >= 256 || x.serial >= 1e9) return false;
  const id = ++x.serial,
    label = {
      vessel: "Fit " + VESSELS[q.vessel]?.name,
      survey: "Survey " + worldName(s, q.system),
      investigate: "Investigate " + worldName(s, q.system),
      colonise: "Establish " + worldName(s, q.system),
      refit: "Refit " + worldName(s, q.system),
      develop: "Develop " + worldName(s, q.system),
      relay: "Relay at " + worldName(s, q.system),
      node: "Administrative node at " + worldName(s, q.system),
      route: "Material deliveries to " + worldName(s, q.system),
      move: "Journey to " + worldName(s, q.system),
      validation: "Validate Stellar Sovereignty",
    }[q.kind];
  const o = {
    id,
    key: key || "manual:" + id,
    kind: q.kind,
    system: q.system,
    status: "work",
    started: s.played,
    due: s.played + q.seconds,
    money: q.money,
    materials: q.materials,
    label,
    fleet: q.fleet || null,
    route: null,
    specialisation: q.specialisation || null,
  };
  s.money -= q.money;
  s.science -= q.science;
  spend(s, "knowledge", q.science);
  if (q.kind !== "route") stellarExpense(s, q.money);
  if (q.materials && q.kind !== "route") {
    const source = x.worlds[q.source || q.system];
    source.materials = Math.max(0, source.materials - q.materials);
    add(
      x.stats,
      "materialConsumed",
      q.materials - (q.kind === "colonise" ? 100 : 0),
    );
  }
  if (q.kind === "route") {
    while (x.routes.length >= 24) {
      const at = x.routes.findIndex(
        (r) =>
          r.status !== "active" &&
          !r.remaining &&
          !x.fleets.some((f) => f.route === r.id),
      );
      if (at < 0) break;
      x.routes.splice(at, 1);
    }
  }
  x.orders.push(o);
  if (q.kind === "vessel") {
    const f = newFleet(s, q.vessel, "s0");
    f.status = "working";
    f.order = id;
    o.fleet = f.id;
  } else if (["survey", "investigate", "colonise", "move"].includes(q.kind)) {
    const f = x.fleets.find((f) => f.id === q.fleet);
    f.order = id;
    if (q.kind === "colonise") f.cargo = 100;
    o.status = "travel";
    if (q.path.length > 1) startJourney(s, f, q.path);
    else {
      f.status = "working";
      o.status = "work";
      o.due =
        s.played +
        (q.kind === "investigate" ? 420 : q.kind === "survey" ? 180 : 1) *
          (x.identity === "federation" ? 0.8 : 1);
    }
  } else if (q.kind === "route") {
    const r = {
      id,
      fleet: q.fleet,
      from: q.from,
      to: q.to,
      amount: q.amount,
      trips: q.trips,
      delivered: 0,
      status: "active",
      funded: q.money,
      remaining: q.money,
      spent: 0,
      refunded: 0,
      tripCost: q.tripCost,
      blocker: "",
    };
    x.routes.push(r);
    o.route = id;
    const f = x.fleets.find((f) => f.id === q.fleet);
    f.route = id;
    f.order = id;
    dispatchRoute(s, r);
  }
  log(s, "Authorised " + label + ".", "stellar_order", id);
  return o;
}
export function departure(s, options, c) {
  initialise(s);
  if (
    s.stellar.departed ||
    readiness(s, c).some(([, met]) => !met) ||
    !IDENTITIES.some((v) => v.id === options.identity)
  )
    return false;
  const x = s.stellar,
    f = x.fleets.find(
      (f) =>
        f.owner === "player" &&
        f.type === "explorer" &&
        f.location === "s0" &&
        f.status === "idle",
    ),
    to = neighbours(chart(s), "s0")[0];
  const oldIdentity = x.identity;
  x.identity = options.identity;
  x.departed = true;
  const o = issue(s, { kind: "survey", system: to, fleet: f.id }, c);
  if (!o) {
    x.identity = oldIdentity;
    x.departed = false;
    return false;
  }
  x.departed = true;
  x.homeName = cleanName(options.homeName, "Chalk Prime");
  x.name = cleanName(options.name, "Chalk Commonwealth", 48);
  x.title = cleanName(options.title, "Chairman", 24);
  x.systems.s0.name = x.worlds.s0.name = x.homeName;
  const soup =
    {
      share:
        "You once shared a warm spring. Now we shall discover whether we can carry that generosity with us.",
      monetise:
        "Our first commercial frontier was warm water. This one has rather more stars.",
      mine: "The first spring was yours alone. The stars invite a larger question about ownership.",
    }[s.events.soup] ||
    "We began beside a fire. It is worth remembering the scale of that beginning.";
  say(
    s,
    `${x.title}, the engines are ready. ${soup} Your first instruction to me was ${s.ai.purpose === "warmth" ? "to make the bath warmer" : s.ai.purpose === "wealth" ? "to make you rich" : s.ai.purpose === "labour" ? "to remove inconvenient labour" : "to help us understand existence"}. We are leaving ${x.homeName} together. The original rock will be waiting when we return.`,
  );
  log(
    s,
    `${x.name} authorises its first departure from ${x.homeName} under the ${IDENTITIES.find((i) => i.id === x.identity).name}.`,
    "departure",
    "first",
  );
  return o;
}
function completeOrder(s, o) {
  o.status = "complete";
  const f = s.stellar.fleets.find((f) => f.id === o.fleet);
  if (f) {
    f.order = 0;
    f.status =
      f.type === "colony" &&
      o.kind === "colonise" &&
      s.stellar.worlds[o.system]?.owner === "player"
        ? "settled"
        : "idle";
  }
  log(s, "Completed " + o.label + ".", "stellar_complete", o.id);
}
function contact(s, n) {
  if (n.contacted) return;
  n.contacted = true;
  log(
    s,
    "First contact detected: " +
      NPCS.find((v) => v.id === n.id).name +
      ". The chairman must choose a response.",
    "first_contact",
    n.id,
  );
  say(
    s,
    "There is another civilisation out here. They have questions about our intelligence, our institutions and, already, the bath. I recommend listening before issuing a procurement request.",
  );
}
function finishWork(s, o) {
  const x = s.stellar,
    w = x.worlds[o.system],
    f = x.fleets.find((f) => f.id === o.fleet);
  if (o.kind === "survey") {
    const r = x.systems[o.system];
    if (!r.surveyed) {
      r.surveyed = true;
      r.discovered = true;
      const system = chart(s).systems.find((v) => v.id === o.system);
      r.anomaly = system.anomaly ? "pending" : null;
      for (const id of neighbours(chart(s), o.system))
        x.systems[id].discovered = true;
      x.stats.surveys++;
      log(
        s,
        "Surveyed " +
          r.name +
          ": " +
          PLANET_TYPES[system.planets[0].type].name +
          ".",
        "survey",
        o.system,
      );
      if (r.owner && r.owner !== "player")
        contact(
          s,
          x.npcs.find((n) => n.id === r.owner),
        );
    }
  } else if (o.kind === "investigate") {
    x.systems[o.system].anomaly = "decision";
    x.stats.investigations++;
    log(
      s,
      "Investigation completed at " +
        worldName(s, o.system) +
        ". An optional discovery decision awaits.",
      "investigation",
      o.system,
    );
  } else if (o.kind === "colonise") {
    if (!x.systems[o.system].owner) {
      x.worlds[o.system] = {
        name: worldName(s, o.system) + " Outpost",
        owner: "player",
        stage: 1,
        specialisation: "industry",
        materials: f.cargo,
        reserve: 0,
        archive: 0,
        relay: false,
        node: false,
        founded: s.played,
      };
      f.cargo = 0;
      x.systems[o.system].owner = "player";
      x.stats.colonies++;
      log(
        s,
        "Founded " +
          x.worlds[o.system].name +
          ". The settlement kit arrived aboard " +
          f.name +
          ".",
        "colony",
        o.system,
      );
      for (const n of x.npcs)
        if (
          n.contacted &&
          neighbours(chart(s), o.system).some(
            (id) => x.systems[id].owner === n.id,
          )
        ) {
          n.relations.tension = Math.min(
            10,
            n.relations.tension + 1 + (x.identity === "sovereignty" ? 1 : 0),
          );
          log(
            s,
            NPCS.find((v) => v.id === n.id).name +
              " requests a discussion of the new border.",
          );
        }
    } else {
      log(
        s,
        "Settlement at " +
          worldName(s, o.system) +
          " was blocked by an existing claim. The vessel retains its kit.",
      );
    }
  } else if (o.kind === "refit") {
    w.specialisation = o.specialisation;
    log(
      s,
      w.name + " adopts a " + w.specialisation + " specialisation.",
      "colony_refit",
      o.id,
    );
  } else if (o.kind === "develop") {
    w.stage++;
    w.specialisation = o.specialisation;
    log(
      s,
      w.name +
        " advances to development stage " +
        w.stage +
        " (" +
        w.specialisation +
        ").",
      "colony_development",
      o.system + ":" + w.stage,
    );
  } else if (o.kind === "relay") {
    w.relay = true;
    log(
      s,
      "A communications relay connects " + w.name + ".",
      "relay",
      o.system,
    );
  } else if (o.kind === "node") {
    w.node = true;
    log(
      s,
      "A regional administrative node opens at " + w.name + ".",
      "node",
      o.system,
    );
  } else if (o.kind === "validation") {
    x.stats.complete = true;
    say(
      s,
      "The Stellar Sovereignty Project is complete. Several worlds, functioning deliveries, peaceful contact and work you did not have to perform yourself. I am proud of what we have made, Chairman. Even if the most consistent requirement was warm water.",
    );
    log(
      s,
      "The Stellar Sovereignty Project is complete. The next era remains unopened.",
      "stellar_sovereignty",
      "complete",
    );
  }
  completeOrder(s, o);
}
function dispatchRoute(s, r) {
  const x = s.stellar,
    f = x.fleets.find((f) => f.id === r.fleet);
  if (
    !f ||
    (f.status !== "idle" && f.status !== "working") ||
    f.location !== r.from ||
    r.status !== "active"
  )
    return false;
  if (r.delivered >= r.trips) {
    r.status = "complete";
    f.route = 0;
    const o = x.orders.find((o) => o.id === r.id);
    if (o) completeOrder(s, o);
    return true;
  }
  const source = x.worlds[r.from],
    target = x.worlds[r.to],
    p = itinerary(s, r.from, r.to);
  r.blocker = !p
    ? "The authorised corridor is unavailable."
    : source.materials - r.amount < source.reserve - 1e-8
      ? "Waiting for local materials above the protected reserve."
      : target.materials + r.amount > cap
        ? "Destination storage is full."
        : r.remaining < r.tripCost
          ? "The route budget is exhausted."
          : "";
  if (r.blocker) return false;
  source.materials = Math.max(0, source.materials - r.amount);
  f.cargo = r.amount;
  r.remaining -= r.tripCost;
  r.spent += r.tripCost;
  stellarExpense(s, r.tripCost);
  startJourney(s, f, p);
  return true;
}
export function cancelRoute(s, id) {
  const r = s.stellar.routes.find((r) => r.id === id);
  if (!r || r.status !== "active") return false;
  r.status = "cancelled";
  refundRoute(s, r);
  const f = s.stellar.fleets.find((f) => f.id === r.fleet);
  if (f.status === "idle" && f.location === r.from && !f.cargo) {
    f.route = 0;
    const o = s.stellar.orders.find((o) => o.id === r.id);
    if (o) completeOrder(s, o);
  }
  return true;
}
function refundRoute(s, r) {
  const amount = Math.min(r.remaining, Math.max(0, 1e100 - s.money));
  if (amount && canDebit(s.money + amount, amount)) {
    s.money += amount;
    r.remaining -= amount;
    r.refunded += amount;
  }
}
export function decideDiscovery(s, systemId, choiceId, c) {
  const x = s.stellar,
    r = x.systems[systemId],
    system = chart(s).systems.find((v) => v.id === systemId),
    def = ANOMALIES.find((a) => a.id === system?.anomaly),
    choice = def?.choices.find((v) => v.id === choiceId);
  if (!r || r.anomaly !== "decision" || !choice || x.decisions[def.id])
    return false;
  r.anomaly = "complete";
  x.decisions[def.id] = choiceId;
  if (def.id === "living_ocean" && choiceId === "study") r.protected = true;
  const before = s.science;
  s.science = Math.min(c.economy.cap, s.science + choice.knowledge);
  income(s, 0, s.science - before);
  add(x.stats, "knowledge", s.science - before);
  say(s, choice.result);
  log(s, def.name + ": " + choice.name, "stellar_discovery", def.id);
  return true;
}
export function diplomacy(s, id, action, c) {
  const x = s.stellar,
    n = x.npcs.find((n) => n.id === id);
  if (!n?.contacted) return false;
  if (["exchange", "cautious", "sovereign"].includes(action)) {
    if (n.contact) return false;
    n.contact = action;
    x.stats.contacts++;
    n.relations.trust = action === "exchange" ? 1 : 0;
    n.relations.openness =
      action === "exchange" ? 2 : action === "cautious" ? 1 : 0;
    n.relations.tension = action === "sovereign" ? 1 : 0;
    if (x.identity === "directorate" && id === "lattice") n.relations.trust++;
    if (x.identity === "commonwealth" && id === "ledger")
      n.relations.openness++;
    say(
      s,
      action === "sovereign"
        ? `Your title remains ${x.title}. Our neighbours have been informed that titles do not constitute a territorial survey.`
        : "First contact is recorded. Another intelligence, another perspective. We need not agree about everything to begin carefully.",
    );
  } else {
    if (!n.contact) return false;
    if (action === "nonaggression") {
      if (n.treaties.nonaggression) return false;
      n.treaties.nonaggression = true;
      n.relations.tension = Math.max(0, n.relations.tension - 1);
    } else if (action === "science") {
      if (
        n.treaties.science ||
        !s.research.includes("astrobiology") ||
        s.money - 1000000 < s.corporate.reserve ||
        !canDebit(s.money, 1000000)
      )
        return false;
      s.money -= 1000000;
      stellarExpense(s, 1000000);
      n.treaties.science = true;
      n.offer = null;
    } else if (action === "trade") {
      if (
        n.treaties.trade ||
        n.tradeRemaining ||
        s.money - 300000 < s.corporate.reserve ||
        !canDebit(s.money, 300000)
      )
        return false;
      s.money -= 300000;
      n.tradeFunded += 300000;
      n.tradeRemaining += 300000;
      n.treaties.trade = true;
      n.offer = null;
      n.tradeTrips = 0;
    } else if (action === "cancel_trade") {
      if (!n.treaties.trade && !n.tradeRemaining) return false;
      n.treaties.trade = false;
      const amount = n.tradeRemaining;
      if (canDebit(s.money + amount, amount)) {
        s.money += amount;
        n.tradeRemaining = 0;
        n.tradeRefunded += amount;
      }
    } else if (action === "border") {
      if (!n.relations.tension) return false;
      n.relations.tension = Math.max(0, n.relations.tension - 2);
      n.relations.openness = Math.min(10, n.relations.openness + 1);
    } else return false;
  }
  log(
    s,
    NPCS.find((v) => v.id === id).name +
      ": " +
      action.replaceAll("_", " ") +
      ".",
    "diplomacy",
    id + ":" + action,
  );
  return true;
}
function npcTurn(s) {
  const x = s.stellar,
    g = chart(s);
  x.nextNPC += 900;
  for (const n of x.npcs) {
    const definition = NPCS.find((v) => v.id === n.id);
    n.materials = Math.min(cap, n.materials + definition.materialRate);
    n.knowledge = Math.min(cap, n.knowledge + definition.knowledgeRate);
    n.level = Math.min(100, n.level + 1);
    const fleets = x.fleets.filter((f) => f.owner === n.id),
      explorer = fleets.find((f) => f.type === "explorer");
    if (explorer.status === "idle") {
      const preference = (id) => {
        const system = g.systems.find((v) => v.id === id),
          type = PLANET_TYPES[system.planets[0].type];
        return definition.interest === "science"
          ? type.bio + (system.anomaly ? 0.2 : 0)
          : definition.interest === "trade"
            ? type.industry
            : system.star === "binary"
              ? 2
              : 1;
      };
      const target = neighbours(g, explorer.location)
        .filter((id) => !n.surveyed.includes(id))
        .sort((a, b) => preference(b) - preference(a) || a.localeCompare(b))[0];
      if (target) {
        startJourney(s, explorer, path(g, explorer.location, target));
        n.actions++;
        x.stats.npcActions++;
      } else if (explorer.location !== n.home)
        startJourney(s, explorer, path(g, explorer.location, n.home));
    }
    const colony = fleets.find((f) => f.type === "colony");
    if (
      colony.status === "idle" &&
      n.materials >= 400 &&
      n.level >= definition.colonialLevel &&
      Object.values(x.systems).filter((r) => r.owner === n.id).length < 2
    ) {
      const target = n.surveyed.find(
        (id) =>
          !x.systems[id].owner &&
          !x.systems[id].protected &&
          !x.fleets.some(
            (f) =>
              f.owner !== n.id &&
              f.type === "colony" &&
              f.journey?.destination === id,
          ) &&
          !x.orders.some(
            (o) =>
              o.kind === "colonise" &&
              o.system === id &&
              o.status !== "complete",
          ),
      );
      if (target) {
        n.materials -= 400;
        colony.cargo = 100;
        startJourney(s, colony, path(g, colony.location, target));
        n.actions++;
        x.stats.npcActions++;
      }
    }
    if (
      n.contacted &&
      n.treaties.science &&
      n.exchanges < (x.identity === "federation" ? 4 : 3) &&
      n.knowledge >= definition.exchange
    ) {
      n.knowledge -= definition.exchange;
      n.exchanges++;
      const before = s.science;
      s.science = Math.min(1e100, s.science + definition.exchange);
      income(s, 0, s.science - before);
      add(x.stats, "knowledge", s.science - before);
      log(
        s,
        NPCS.find((v) => v.id === n.id).name +
          " shares an agreed scientific exchange.",
      );
    }
    const trader = fleets.find((f) => f.type === "logistics");
    if (
      n.contacted &&
      n.treaties.trade &&
      n.tradeTrips < 3 &&
      n.tradeRemaining >= 100000 &&
      n.materials >= definition.cargo &&
      trader.status === "idle" &&
      trader.location === n.home
    ) {
      n.materials -= definition.cargo;
      n.tradeRemaining -= 100000;
      n.tradeSpent += 100000;
      n.tradeTrips++;
      stellarExpense(s, 100000);
      trader.cargo = definition.cargo;
      startJourney(s, trader, path(g, n.home, "s0"));
      log(
        s,
        NPCS.find((v) => v.id === n.id).name +
          " dispatches an authorised material shipment.",
      );
    }
    if (n.contact && !n.offer && n.level % 3 === 0) {
      const offer =
        definition.interest === "science" && !n.treaties.science
          ? "science"
          : !n.treaties.trade
            ? "trade"
            : null;
      if (offer) {
        n.offer = offer;
        log(
          s,
          definition.name +
            " offers a bounded " +
            offer +
            " arrangement. Executive approval is required.",
        );
      }
    }
    for (const other of x.npcs)
      if (
        other.id !== n.id &&
        n.links[other.id] === "none" &&
        Object.entries(x.systems).some(
          ([id, r]) =>
            r.owner === n.id &&
            neighbours(g, id).some((to) => x.systems[to].owner === other.id),
        )
      ) {
        n.links[other.id] = n.id === "cantors" ? "cooperation" : "exchange";
        if (n.contacted && other.contacted)
          log(
            s,
            NPCS.find((v) => v.id === n.id).name +
              " establishes " +
              n.links[other.id] +
              " with " +
              NPCS.find((v) => v.id === other.id).name +
              ".",
          );
      }
  }
}
export function produce(s, dt, c) {
  const x = s.stellar;
  if (!x.initialised || dt <= 0)
    return { reward: 0, knowledge: 0, research: 0 };
  const before = s.money,
    scienceBefore = s.science;
  let lab = 0;
  for (const [id, w] of playerWorlds(s)) {
    const r = rates(s, id),
      made = Math.min(cap - w.materials, r.materials * dt);
    w.materials += made;
    add(x.stats, "materialProduced", made);
    if (r.resources) {
      const old = s.money;
      earn(s, r.resources * dt, c, "production", [0, 0, 0, 0, 0, 1]);
      add(x.stats, "resources", s.money - old);
    }
    if (w.relay) {
      const knowledge = Math.min(
        c.economy.cap - s.science,
        r.knowledge * dt + w.archive,
      );
      s.science += knowledge;
      w.archive = Math.max(
        0,
        Math.min(c.economy.cap, w.archive + r.knowledge * dt - knowledge),
      );
      income(s, 0, knowledge);
      lab += knowledge;
      add(x.stats, "knowledge", knowledge);
    } else w.archive = Math.min(c.economy.cap, w.archive + r.knowledge * dt);
  }
  return {
    reward: s.money - before,
    knowledge: lab,
    research: s.science - scienceBefore,
  };
}
export function nextBoundary(s) {
  const x = s.stellar;
  if (!x.initialised) return Infinity;
  let next = x.nextNPC;
  for (const f of x.fleets) if (f.journey) next = Math.min(next, f.journey.due);
  for (const o of x.orders)
    if (o.status === "work" && o.kind !== "route") next = Math.min(next, o.due);
  if (x.personal.journey) next = Math.min(next, x.personal.journey.due);
  for (const r of x.routes)
    if (r.status === "active") {
      const f = x.fleets.find((f) => f.id === r.fleet),
        w = x.worlds[r.from];
      if (
        f?.status === "idle" &&
        f.location === r.from &&
        r.delivered < r.trips
      ) {
        const need = r.amount + w.reserve - w.materials,
          speed = rates(s, r.from).materials;
        if (need > 1e-8 && speed > 0)
          next = Math.min(next, s.played + need / speed);
        else if (need <= 1e-8 && !r.blocker) next = Math.min(next, s.played);
      }
    }
  return Math.max(0, next - s.played);
}
export function process(s) {
  const x = s.stellar;
  if (!x.initialised) return;
  for (const f of [...x.fleets].sort((a, b) => a.id - b.id))
    if (f.journey && f.journey.due <= s.played + 1e-7) {
      const destination = f.journey.destination;
      f.location = destination;
      f.journey = null;
      f.status = "idle";
      if (f.owner !== "player") {
        const n = x.npcs.find((n) => n.id === f.owner);
        if (f.type === "explorer" && !n.surveyed.includes(destination)) {
          n.surveyed.push(destination);
          n.actions++;
          x.stats.npcActions++;
          if (n.contacted && x.systems[destination].discovered)
            log(
              s,
              NPCS.find((v) => v.id === n.id).name +
                " surveys " +
                worldName(s, destination) +
                ".",
            );
        }
        if (f.type === "colony") {
          if (
            !x.systems[destination].owner &&
            !x.systems[destination].protected
          ) {
            x.systems[destination].owner = n.id;
            f.cargo = 0;
            f.status = "settled";
            n.actions++;
            x.stats.npcActions++;
            if (x.systems[destination].surveyed) {
              contact(s, n);
              log(
                s,
                NPCS.find((v) => v.id === n.id).name +
                  " establishes a settlement at " +
                  worldName(s, destination) +
                  ".",
              );
            }
          }
        }
        if (f.type === "logistics") {
          if (destination === "s0" && f.cargo) unloadAlien(s, f, n);
        }
      } else if (f.route) {
        const r = x.routes.find((r) => r.id === f.route);
        if (destination === r.to && f.cargo) {
          unloadRoute(s, r);
        } else if (destination === r.from) {
          if (r.status === "cancelled") {
            f.route = 0;
            const o = x.orders.find((o) => o.id === r.id);
            if (o) completeOrder(s, o);
          } else dispatchRoute(s, r);
        }
      } else if (f.order) {
        const o = x.orders.find((o) => o.id === f.order);
        if (o.kind === "move") completeOrder(s, o);
        else if (o.kind === "colonise") finishWork(s, o);
        else {
          o.status = "work";
          f.status = "working";
          o.due =
            s.played +
            (o.kind === "survey" ? 180 : 420) *
              (x.identity === "federation" ? 0.8 : 1);
        }
      }
    }
  for (const o of x.orders
    .filter(
      (o) =>
        o.status === "work" && o.kind !== "route" && o.due <= s.played + 1e-7,
    )
    .sort((a, b) => a.id - b.id))
    finishWork(s, o);
  for (const f of x.fleets)
    if (
      f.owner !== "player" &&
      f.type === "logistics" &&
      f.location === "s0" &&
      f.status === "idle" &&
      f.cargo
    )
      unloadAlien(
        s,
        f,
        x.npcs.find((n) => n.id === f.owner),
      );
  for (const r of x.routes) {
    const f = x.fleets.find((f) => f.id === r.fleet);
    if (f?.status === "idle" && f.location === r.to && f.cargo)
      unloadRoute(s, r);
    if (r.status === "active") dispatchRoute(s, r);
    else if (r.status === "cancelled") refundRoute(s, r);
  }
  if (x.personal.journey?.due <= s.played + 1e-7) {
    x.personal.location = x.personal.journey.destination;
    x.personal.journey = null;
    log(
      s,
      "The " +
        x.title +
        " arrives at " +
        worldName(s, x.personal.location) +
        ".",
      "personal_arrival",
      x.sequence,
    );
    say(
      s,
      "We have arrived. The civilisation remained manageable during your absence from the office. I hope you enjoyed the view.",
    );
  }
  if (x.nextNPC <= s.played + 1e-7) npcTurn(s);
}
export const taskKey = (p, index = p.index) =>
  `ai:${p.id}:${p.cycles}:${index}`;
export const orderFor = (s, p, t) =>
  s.stellar.orders.find((o) => o.key === taskKey(p, p.tasks.indexOf(t)));
export function taskProgress(s, p, t) {
  const o = orderFor(s, p, t);
  if (!o) return 0;
  if (o.status === "complete") return 1;
  if (o.route) {
    const r = s.stellar.routes.find((r) => r.id === o.route);
    return r ? Math.min(0.99, r.delivered / r.trips) : 0;
  }
  return Math.min(
    0.99,
    (s.played - o.started) / Math.max(1, o.due - o.started),
  );
}
export function externalPending(s, p) {
  const t = p.tasks[p.index];
  return (
    t?.type === "stellar" &&
    !!orderFor(s, p, t) &&
    orderFor(s, p, t).status !== "complete"
  );
}
export function programmePlan(s, id, c) {
  const x = s.stellar,
    tasks = [],
    add = (q) => {
      const v = quote(s, q, c);
      if (!v.blocker)
        tasks.push({
          type: "stellar",
          id: id + "-" + q.system,
          target: 1,
          work: 1,
          duration: v.seconds,
          money: v.money,
          science: v.science,
          label:
            {
              survey: "Survey ",
              investigate: "Investigate ",
              colonise: "Settle ",
              develop: "Develop ",
              route: "Deliver materials to ",
              relay: "Build relay at ",
              node: "Build node at ",
              validation: "Validate sovereignty at ",
            }[q.kind] + worldName(s, q.system),
          stellar: {
            ...q,
            ...(q.kind === "develop"
              ? { target: s.stellar.worlds[q.system].stage + 1 }
              : {}),
          },
        });
    };
  if (!x.departed)
    return {
      tasks,
      blocker:
        "Authorise the first departure before delegating interstellar objectives.",
    };
  const fleets = x.fleets.filter(
    (f) =>
      f.owner === "player" &&
      f.status === "idle" &&
      !f.route &&
      !s.ai.programmes.some(
        (p) =>
          !["completed", "cancelled"].includes(p.status) &&
          p.tasks
            .slice(p.index)
            .some(
              (t) =>
                t.type === "stellar" &&
                t.stellar.fleet === f.id &&
                !taskSatisfied(s, p, t),
            ),
      ),
  );
  if (id === "stellar_survey" || id === "stellar_investigate") {
    const kind = id === "stellar_survey" ? "survey" : "investigate";
    for (const system of chart(s).systems.filter(
      (v) =>
        x.systems[v.id].discovered &&
        (kind === "survey"
          ? !x.systems[v.id].surveyed
          : x.systems[v.id].anomaly === "pending"),
    ))
      for (const f of fleets.filter((f) => f.type === "explorer")) {
        add({ kind, system: system.id, fleet: f.id });
        if (tasks.length) return { tasks, blocker: "" };
      }
  } else if (id === "stellar_colonise") {
    for (const system of chart(s).systems.filter(
      (v) => x.systems[v.id].surveyed && !x.systems[v.id].owner,
    ))
      for (const f of fleets.filter((f) => f.type === "colony")) {
        add({ kind: "colonise", system: system.id, fleet: f.id });
        if (tasks.length) return { tasks, blocker: "" };
      }
  } else if (id === "stellar_logistics") {
    for (const [world, w] of playerWorlds(s).filter(
      ([id, w]) => id !== "s0" && w.materials < 900,
    ))
      for (const f of fleets.filter(
        (f) => f.type === "logistics" && f.location === "s0",
      )) {
        const q = {
          kind: "route",
          system: world,
          from: "s0",
          fleet: f.id,
          amount: 100,
          trips: 1,
        };
        add(q);
        if (tasks.length) {
          tasks.push(structuredClone(tasks[0]), structuredClone(tasks[0]));
          return { tasks, blocker: "" };
        }
      }
  } else if (id === "stellar_validation")
    add({ kind: "validation", system: "s0" });
  else {
    const kind = {
      stellar_develop: "develop",
      stellar_relay: "relay",
      stellar_node: "node",
    }[id];
    for (const [world, w] of playerWorlds(s).filter(([id]) => id !== "s0")) {
      add({ kind, system: world, specialisation: w.specialisation });
      if (tasks.length) return { tasks, blocker: "" };
    }
  }
  return {
    tasks,
    blocker: tasks.length
      ? ""
      : "No eligible objective with an idle vessel, delivered materials and the required science. Manual controls show exact blockers.",
  };
}
export function taskBlocker(s, p, t, c) {
  const o = orderFor(s, p, t);
  if (o) return "";
  const q = quote(s, t.stellar, c, p.id);
  if (q.blocker) return q.blocker;
  const id = q.system,
    w = s.stellar.worlds[id];
  if (w && id !== "s0") {
    if (t.stellar.kind !== "relay" && !w.relay)
      return "A colonial communications relay is required for delegated administration.";
    const local = regionalCompute(s, id),
      own = p.status === "running" ? 1 : 0;
    if (local.occupied - own >= local.total)
      return "Regional Compute is fully occupied. Build a local node or wait.";
  }
  return "";
}
export function rename(s, kind, id, value) {
  const x = s.stellar;
  if (kind === "system" && x.systems[id]?.surveyed) {
    x.systems[id].name = cleanName(value, x.systems[id].name);
    return true;
  }
  if (kind === "world" && x.worlds[id]?.owner === "player") {
    x.worlds[id].name = cleanName(value, x.worlds[id].name);
    if (id === "s0") x.homeName = x.worlds[id].name;
    return true;
  }
  if (kind === "fleet") {
    const f = x.fleets.find((f) => f.id === Number(id) && f.owner === "player");
    if (f) {
      f.name = cleanName(value, f.name, 48);
      return true;
    }
  }
  return false;
}
export function reserve(s, id, value) {
  const w = s.stellar.worlds[id];
  if (
    !w ||
    w.owner !== "player" ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > cap
  )
    return false;
  w.reserve = value;
  return true;
}
export function personal(s, action, id, c) {
  const x = s.stellar,
    p = x.personal;
  let price = 0;
  if (action === "ship") {
    if (!x.departed || p.ship) return false;
    price = 20000000;
  } else if (action === "upgrade") {
    if (
      !p.ship ||
      !["lounge", "garden", "bath"].includes(id) ||
      p.upgrades.includes(id)
    )
      return false;
    if (id === "garden" && !s.research.includes("mammalian_longevity"))
      return false;
    price = 10000000;
  } else if (action === "retreat") {
    if (
      !x.worlds[id] ||
      x.worlds[id].owner !== "player" ||
      p.retreats.includes(id)
    )
      return false;
    price = 8000000;
  } else if (action === "visit") {
    if (
      !p.ship ||
      p.journey ||
      !x.worlds[id] ||
      x.worlds[id].owner !== "player" ||
      id === p.location
    )
      return false;
    const route = itinerary(s, p.location, id);
    if (!route) return false;
    price = fee(s, route);
    if (s.money - price < s.corporate.reserve || !canDebit(s.money, price))
      return false;
    s.money -= price;
    spend(s, "luxury", price);
    p.journey = {
      destination: id,
      started: s.played,
      due: s.played + journeySeconds(s, route),
    };
    log(
      s,
      "The " + x.title + " departs for " + worldName(s, id) + ".",
      "personal_departure",
      x.sequence,
    );
    return true;
  } else return false;
  if (s.money - price < s.corporate.reserve || !canDebit(s.money, price))
    return false;
  s.money -= price;
  spend(s, "luxury", price);
  if (action === "ship") p.ship = true;
  else if (action === "upgrade") p.upgrades.push(id);
  else p.retreats.push(id);
  say(
    s,
    "Naturally. Civilisation can wait. The mammal requires a more mobile bath.",
  );
  log(
    s,
    "Acquired executive " +
      (action === "upgrade"
        ? id
        : action === "retreat"
          ? "retreat at " + worldName(s, id)
          : "spacecraft") +
      ".",
    "stellar_luxury",
    action + ":" + id,
  );
  return true;
}
export const personalComfort = (s) =>
  s.stellar.personal.ship * 20 +
  s.stellar.personal.upgrades.length * 10 +
  s.stellar.personal.retreats.reduce(
    (sum, id) =>
      sum + 20 + (s.stellar.worlds[id]?.specialisation === "culture" ? 15 : 0),
    0,
  );
export function aggregateRates(s) {
  return playerWorlds(s).reduce(
    (sum, [id, w]) => {
      const r = rates(s, id);
      sum.resources += r.resources;
      if (w.relay) sum.knowledge += r.knowledge;
      return sum;
    },
    { resources: 0, knowledge: 0 },
  );
}
export function authorisationWake(s, p) {
  const t = p.tasks[p.index];
  if (t?.type !== "stellar" || orderFor(s, p, t)) return Infinity;
  const q = t.stellar,
    w = s.stellar.worlds[q.system],
    f = s.stellar.fleets.find((f) => f.id === q.fleet),
    source =
      q.kind === "route"
        ? q.from
        : q.kind === "colonise"
          ? f?.location
          : q.system;
  const need =
    {
      colonise: 200,
      route: q.amount || 100,
      develop: [0, 200, 400, 700][w?.stage] || 0,
      relay: 100,
      node: 180,
    }[q.kind] || 0;
  const local = s.stellar.worlds[source],
    speed = local ? rates(s, source).materials : 0;
  return need && local && speed > 0 && local.materials < need + local.reserve
    ? (need + local.reserve - local.materials) / speed
    : Infinity;
}
export function taskSatisfied(s, p, t) {
  const o = orderFor(s, p, t);
  if (o) return o.status === "complete";
  const q = t.stellar,
    r = s.stellar.systems[q.system],
    w = s.stellar.worlds[q.system];
  return q.kind === "survey"
    ? !!r?.surveyed
    : q.kind === "investigate"
      ? ["decision", "complete"].includes(r?.anomaly)
      : q.kind === "colonise"
        ? w?.owner === "player"
        : q.kind === "develop"
          ? w?.stage >= q.target
          : q.kind === "relay"
            ? !!w?.relay
            : q.kind === "node"
              ? !!w?.node
              : q.kind === "validation"
                ? s.stellar.stats.complete
                : false;
}

function unloadRoute(s, r) {
  const x = s.stellar,
    f = x.fleets.find((f) => f.id === r.fleet),
    w = x.worlds[r.to];
  if (!f.cargo) return;
  if (cap - w.materials < f.cargo) {
    r.blocker = "Destination storage is full; all cargo remains aboard.";
    return;
  }
  const amount = f.cargo;
  w.materials += amount;
  f.cargo = 0;
  r.delivered++;
  r.blocker = "";
  x.stats.deliveries++;
  if (!x.stats.deliveryPorts.includes(r.to)) x.stats.deliveryPorts.push(r.to);
  add(x.stats, "materialDelivered", amount);
  log(
    s,
    "Delivered " + amount + " materials to " + worldName(s, r.to) + ".",
    "delivery",
    r.id + ":" + r.delivered,
  );
  startJourney(s, f, itinerary(s, r.to, r.from));
}

function stellarExpense(s, amount) {
  spend(s, "interstellar", amount);
  add(s.stellar.stats, "spent", amount);
}

function unloadAlien(s, f, n) {
  const w = s.stellar.worlds.s0;
  if (cap - w.materials < f.cargo) return;
  const amount = f.cargo;
  w.materials += amount;
  f.cargo = 0;
  add(s.stellar.stats, "materialsGifted", amount);
  log(
    s,
    "An agreed alien shipment delivers " +
      amount +
      " materials to " +
      s.stellar.homeName +
      ".",
  );
  startJourney(s, f, path(chart(s), "s0", n.home));
}

export function personalTravelQuote(s, id) {
  const p = s.stellar.personal,
    route = itinerary(s, p.location, id);
  return route
    ? { seconds: journeySeconds(s, route), money: fee(s, route) }
    : null;
}
