import { MAP_VERSION, galaxy } from "./galaxy.js";
import {
  IDENTITIES,
  SPECIALISATIONS,
  NPCS,
  ANOMALIES,
} from "../data/interstellar.js";
export const stellarDefaults = (seed = 1) => ({
  seed: seed >>> 0 || 1,
  mapVersion: MAP_VERSION,
  initialised: false,
  departed: false,
  tab: "map",
  homeName: "Chalk Prime",
  name: "Chalk Commonwealth",
  title: "Chairman",
  identity: null,
  selected: "s0",
  zoom: 1,
  systems: {},
  worlds: {},
  fleets: [],
  orders: [],
  routes: [],
  npcs: [],
  decisions: {},
  serial: 0,
  fleetSerial: 0,
  sequence: 0,
  log: [],
  nextNPC: 0,
  personal: {
    ship: false,
    location: "s0",
    journey: null,
    upgrades: [],
    retreats: [],
  },
  stats: {
    surveys: 0,
    investigations: 0,
    colonies: 0,
    deliveries: 0,
    programmes: 0,
    contacts: 0,
    npcActions: 0,
    spent: 0,
    deliveryPorts: [],
    materialProduced: 0,
    materialConsumed: 0,
    materialDelivered: 0,
    materialsGifted: 0,
    resources: 0,
    knowledge: 0,
    complete: false,
  },
});
const obj = (v) =>
  !!v &&
  typeof v === "object" &&
  !Array.isArray(v) &&
  Object.getPrototypeOf(v) === Object.prototype;
const number = (n, max = 1e15) => Number.isFinite(n) && n >= 0 && n <= max;
const integer = (n, max = 1e9) => Number.isSafeInteger(n) && n >= 0 && n <= max;
const text = (s, max = 80) =>
  typeof s === "string" &&
  s.length > 0 &&
  s.length <= max &&
  !/[\u0000-\u001f\u007f]/.test(s);
const statuses = ["travel", "work", "complete"];
export function validStellar(x, s) {
  if (
    !obj(x) ||
    !integer(x.seed, 4294967295) ||
    x.seed < 1 ||
    x.mapVersion !== 1 ||
    typeof x.initialised !== "boolean" ||
    typeof x.departed !== "boolean" ||
    ![
      "map",
      "colonies",
      "fleets",
      "diplomacy",
      "personal",
      "sovereignty",
    ].includes(x.tab) ||
    !text(x.homeName, 32) ||
    !text(x.name, 48) ||
    !text(x.title, 24) ||
    ![null, ...IDENTITIES.map((i) => i.id)].includes(x.identity) ||
    !number(x.zoom, 2) ||
    x.zoom < 0.7 ||
    !obj(x.systems) ||
    !obj(x.worlds) ||
    !obj(x.decisions) ||
    !obj(x.stats) ||
    !obj(x.personal) ||
    !Array.isArray(x.fleets) ||
    !Array.isArray(x.npcs) ||
    !integer(x.serial) ||
    !integer(x.fleetSerial) ||
    !integer(x.sequence) ||
    !number(x.nextNPC, 1e100)
  )
    return false;
  const g = galaxy(x.seed),
    ids = g.systems.map((n) => n.id),
    has = (id) => ids.includes(id),
    npc = (id) => NPCS.some((n) => n.id === id),
    time = (t) => number(t, 1e100),
    owner = (id) => id === "player" || npc(id);
  if (
    !has(x.selected) ||
    (x.departed && (!x.initialised || !x.identity)) ||
    Object.keys(x.systems).some((id) => !has(id))
  )
    return false;
  for (const [id, r] of Object.entries(x.systems))
    if (
      !obj(r) ||
      !text(r.name, 32) ||
      !["discovered", "surveyed", "protected"].every(
        (k) => typeof r[k] === "boolean",
      ) ||
      (!owner(r.owner) && r.owner !== null) ||
      ![null, "pending", "decision", "complete"].includes(r.anomaly) ||
      (r.surveyed && !r.discovered)
    )
      return false;
  if (
    (x.initialised &&
      (!x.systems.s0?.surveyed ||
        x.systems.s0.owner !== "player" ||
        !x.worlds.s0)) ||
    (!x.initialised &&
      (Object.keys(x.systems).length ||
        Object.keys(x.worlds).length ||
        x.fleets.length ||
        x.npcs.length))
  )
    return false;
  if (Object.keys(x.worlds).length > 16) return false;
  for (const [id, w] of Object.entries(x.worlds))
    if (
      !has(id) ||
      !obj(w) ||
      !text(w.name, 32) ||
      !owner(w.owner) ||
      !integer(w.stage, 4) ||
      w.stage < 1 ||
      !SPECIALISATIONS.some((z) => z.id === w.specialisation) ||
      !number(w.materials, 1e12) ||
      !number(w.reserve, 1e12) ||
      !number(w.archive, 1e100) ||
      !["relay", "node"].every((k) => typeof w[k] === "boolean") ||
      !time(w.founded) ||
      w.founded > s.played
    )
      return false;
  if (
    !Array.isArray(x.orders) ||
    x.orders.length > 256 ||
    new Set(x.orders.map((o) => o.id)).size !== x.orders.length
  )
    return false;
  for (const o of x.orders)
    if (
      !obj(o) ||
      !integer(o.id) ||
      o.id < 1 ||
      o.id > x.serial ||
      !text(o.key, 100) ||
      ![
        "vessel",
        "survey",
        "investigate",
        "colonise",
        "develop",
        "refit",
        "relay",
        "node",
        "route",
        "move",
        "validation",
      ].includes(o.kind) ||
      !has(o.system) ||
      !statuses.includes(o.status) ||
      !time(o.started) ||
      o.started > s.played ||
      !time(o.due) ||
      o.due < o.started ||
      !number(o.money) ||
      !number(o.materials, 1e12) ||
      (["develop", "refit"].includes(o.kind) &&
        !SPECIALISATIONS.some((v) => v.id === o.specialisation)) ||
      !text(o.label, 200) ||
      !(o.fleet === null || integer(o.fleet)) ||
      !(o.route === null || integer(o.route))
    )
      return false;
  if (new Set(x.orders.map((o) => o.key)).size !== x.orders.length)
    return false;
  for (const o of x.orders)
    if (
      ["vessel", "survey", "investigate", "colonise", "move"].includes(
        o.kind,
      ) &&
      !x.fleets.some((f) => f.id === o.fleet)
    )
      return false;
  if (
    !Array.isArray(x.fleets) ||
    x.fleets.length > 32 ||
    new Set(x.fleets.map((f) => f.id)).size !== x.fleets.length
  )
    return false;
  for (const f of x.fleets) {
    if (
      !obj(f) ||
      !integer(f.id) ||
      f.id < 1 ||
      f.id > x.fleetSerial ||
      !owner(f.owner) ||
      !text(f.name, 48) ||
      !["explorer", "colony", "logistics"].includes(f.type) ||
      !has(f.location) ||
      !["idle", "travel", "working", "settled"].includes(f.status) ||
      !number(f.cargo, 1000) ||
      !integer(f.order) ||
      !integer(f.route)
    )
      return false;
    if (
      f.journey !== null &&
      (!obj(f.journey) ||
        !Array.isArray(f.journey.path) ||
        f.journey.path.length < 1 ||
        f.journey.path.some((id) => !has(id)) ||
        f.journey.path
          .slice(1)
          .some(
            (id, i) =>
              !g.edges.some(
                (e) => e.includes(id) && e.includes(f.journey.path[i]),
              ),
          ) ||
        !time(f.journey.started) ||
        !time(f.journey.due) ||
        f.journey.due < f.journey.started ||
        f.journey.started > s.played ||
        !has(f.journey.destination) ||
        f.journey.path[0] !== f.location ||
        f.journey.path.at(-1) !== f.journey.destination)
    )
      return false;
    if ((f.status === "travel") !== !!f.journey) return false;
    if (
      f.order &&
      !x.orders.some(
        (o) => o.id === f.order && o.fleet === f.id && o.status !== "complete",
      )
    )
      return false;
  }
  if (
    !Array.isArray(x.routes) ||
    x.routes.length > 24 ||
    new Set(x.routes.map((r) => r.id)).size !== x.routes.length
  )
    return false;
  for (const r of x.routes) {
    if (
      !obj(r) ||
      !integer(r.id) ||
      !x.fleets.some((f) => f.id === r.fleet && f.type === "logistics") ||
      !has(r.from) ||
      !has(r.to) ||
      r.from === r.to ||
      !number(r.amount, 1000) ||
      r.amount < 1 ||
      !integer(r.trips, 10) ||
      r.trips < 1 ||
      !integer(r.delivered, 10) ||
      r.delivered > r.trips ||
      !["active", "cancelled", "complete"].includes(r.status) ||
      !text(r.blocker || "none", 300) ||
      ![r.funded, r.remaining, r.spent, r.refunded, r.tripCost].every((n) =>
        integer(n, 1e15),
      ) ||
      r.funded !== r.remaining + r.spent + r.refunded
    )
      return false;
  }
  for (const f of x.fleets)
    if (f.route && !x.routes.some((r) => r.id === f.route && r.fleet === f.id))
      return false;
  if (
    !Array.isArray(x.npcs) ||
    x.npcs.length !== (x.initialised ? NPCS.length : 0) ||
    new Set(x.npcs.map((n) => n.id)).size !== x.npcs.length
  )
    return false;
  for (const n of x.npcs) {
    if (
      !obj(n) ||
      !npc(n.id) ||
      !has(n.home) ||
      !number(n.materials, 1e12) ||
      !number(n.knowledge, 1e12) ||
      !integer(n.level, 100) ||
      !integer(n.actions) ||
      !Array.isArray(n.surveyed) ||
      n.surveyed.some((id) => !has(id)) ||
      typeof n.contacted !== "boolean" ||
      ![null, "exchange", "cautious", "sovereign"].includes(n.contact) ||
      ![null, "trade", "science"].includes(n.offer) ||
      !obj(n.relations) ||
      !["trust", "openness", "tension"].every(
        (k) =>
          Number.isInteger(n.relations[k]) && Math.abs(n.relations[k]) <= 10,
      ) ||
      !obj(n.treaties) ||
      !["nonaggression", "science", "trade"].every(
        (k) => typeof n.treaties[k] === "boolean",
      ) ||
      !integer(n.exchanges, 4) ||
      !integer(n.tradeTrips, 3) ||
      ![n.tradeFunded, n.tradeRemaining, n.tradeSpent, n.tradeRefunded].every(
        (v) => integer(v, 1e15),
      ) ||
      n.tradeFunded !== n.tradeRemaining + n.tradeSpent + n.tradeRefunded ||
      !obj(n.links) ||
      Object.entries(n.links).some(
        ([id, v]) =>
          !npc(id) || !["none", "exchange", "cooperation"].includes(v),
      )
    )
      return false;
  }
  if (
    !Array.isArray(x.log) ||
    x.log.length > 120 ||
    x.log.some(
      (e) =>
        !obj(e) ||
        !integer(e.id) ||
        e.id > x.sequence ||
        !time(e.time) ||
        e.time > s.played ||
        !text(e.text, 500),
    )
  )
    return false;
  if (
    Object.entries(x.decisions).some(
      ([id, choice]) =>
        !ANOMALIES.some(
          (a) => a.id === id && a.choices.some((v) => v.id === choice),
        ),
    )
  )
    return false;
  if (
    ![
      "surveys",
      "investigations",
      "colonies",
      "deliveries",
      "programmes",
      "contacts",
      "npcActions",
    ].every((k) => integer(x.stats[k])) ||
    ![
      "materialProduced",
      "materialConsumed",
      "materialDelivered",
      "materialsGifted",
      "resources",
      "knowledge",
      "spent",
    ].every((k) => number(x.stats[k], 1e100)) ||
    typeof x.stats.complete !== "boolean"
  )
    return false;
  if (
    !Array.isArray(x.stats.deliveryPorts) ||
    new Set(x.stats.deliveryPorts).size !== x.stats.deliveryPorts.length ||
    x.stats.deliveryPorts.some((id) => !has(id))
  )
    return false;
  for (const o of x.orders)
    if (
      o.status !== "complete" &&
      o.fleet !== null &&
      !x.fleets.some(
        (f) => f.id === o.fleet && f.owner === "player" && f.order === o.id,
      )
    )
      return false;
  const p = x.personal;
  if (
    typeof p.ship !== "boolean" ||
    (x.initialised &&
      (x.worlds[p.location]?.owner !== "player" ||
        (p.journey && x.worlds[p.journey.destination]?.owner !== "player"))) ||
    !has(p.location) ||
    !Array.isArray(p.upgrades) ||
    new Set(p.upgrades).size !== p.upgrades.length ||
    p.upgrades.some((id) => !["lounge", "garden", "bath"].includes(id)) ||
    !Array.isArray(p.retreats) ||
    new Set(p.retreats).size !== p.retreats.length ||
    p.retreats.some((id) => !x.worlds[id] || x.worlds[id].owner !== "player")
  )
    return false;
  if (
    p.journey !== null &&
    (!p.ship ||
      !obj(p.journey) ||
      !has(p.journey.destination) ||
      !time(p.journey.started) ||
      !time(p.journey.due) ||
      p.journey.due <= p.journey.started ||
      p.journey.started > s.played)
  )
    return false;
  return true;
}
