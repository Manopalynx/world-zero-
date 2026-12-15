import test from "node:test";
import assert from "node:assert/strict";
import { engine as e } from "../src/engine.js";
import { galaxy, neighbours } from "../src/systems/galaxy.js";
import { planetary, depart } from "./stellar-fixtures.js";
const near = (a, b) =>
  assert.ok(
    Math.abs(a - b) < Math.max(1e-7, Math.abs(a) * 1e-10),
    `${a} ≉ ${b}`,
  );
function build(s, type) {
  const o = e.stellarIssue(s, { kind: "vessel", system: "s0", vessel: type });
  assert.ok(o);
  e.tick(s, 120);
  return s.stellar.fleets.find((f) => f.id === o.fleet);
}
function colonise(s, id = "s1") {
  const f = build(s, "colony");
  const o = e.stellarIssue(s, { kind: "colonise", system: id, fleet: f.id });
  assert.ok(o);
  e.tick(s, 1500);
  assert.equal(s.stellar.worlds[id].stage, 1);
  return s.stellar.worlds[id];
}
function conservation(s) {
  const x = s.stellar,
    total =
      Object.values(x.worlds)
        .filter((w) => w.owner === "player")
        .reduce((n, w) => n + w.materials, 0) +
      x.fleets
        .filter((f) => f.owner === "player")
        .reduce((n, f) => n + f.cargo, 0) +
      x.stats.materialConsumed;
  near(total, x.stats.materialProduced + x.stats.materialsGifted);
}
test("versioned seed generation is persistent, connected, bounded and initially fogged", () => {
  assert.deepEqual(galaxy(42), galaxy(42));
  assert.notDeepEqual(galaxy(42), galaxy(43));
  assert.equal(galaxy(42).systems.length, 16);
  const s = planetary();
  assert.equal(
    Object.values(s.stellar.systems).filter((r) => r.discovered).length,
    3,
  );
  assert.equal(s.stellar.stats.surveys, 0);
  assert.ok(e.valid(s));
  assert.deepEqual(
    e.stellarChart(e.decodeSave(JSON.stringify(s)).state),
    e.stellarChart(s),
  );
});
test("wealth cannot unlock Interstellar; readiness and a manual departure establish identity", () => {
  const s = e.fresh();
  s.total = s.money = 1e15;
  assert.equal(e.era(s), 3);
  assert.equal(e.stellarDeparture(s, { identity: "commonwealth" }), false);
  const p = planetary();
  p.stellar.worlds.s0.materials = 100;
  p.stellar.stats.materialProduced = 100;
  const f = build(p, "explorer");
  assert.equal(
    e.stellarIssue(p, { kind: "survey", system: "s1", fleet: f.id }),
    false,
  );
  p.ai.stats.planetary = false;
  assert.equal(e.stellarDeparture(p, { identity: "commonwealth" }), false);
  p.ai.stats.planetary = true;
  assert.ok(
    e.stellarDeparture(p, {
      identity: "sovereignty",
      name: "Soup Empire",
      title: "Emperor",
      homeName: "Warm Rock",
    }),
  );
  assert.equal(e.era(p), 5);
  assert.equal(p.stellar.name, "Soup Empire");
  assert.equal(p.stellar.homeName, "Warm Rock");
  assert.match(p.ai.messages.at(-1).text, /Emperor/);
  assert.equal(e.stellarDeparture(p, { identity: "federation" }), false);
  assert.equal(p.stellar.stats.surveys, 0);
  assert.ok(e.valid(p));
});
test("vessels have one mission, arrivals take credited time and surveys reveal only neighbours", () => {
  const s = depart();
  const f = s.stellar.fleets.find((f) => f.owner === "player");
  assert.equal(s.stellar.stats.surveys, 1);
  const o = e.stellarIssue(s, { kind: "survey", system: "s3", fleet: f.id });
  assert.ok(o);
  assert.equal(
    e.stellarIssue(s, { kind: "survey", system: "s4", fleet: f.id }),
    false,
  );
  const location = f.location;
  e.tick(s, 10);
  assert.equal(f.location, location);
  assert.equal(f.status, "travel");
  e.tick(s, 900);
  assert.equal(f.location, "s3");
  assert.equal(f.status, "idle");
  assert.ok(s.stellar.systems.s3.surveyed);
  assert.equal(
    Object.values(s.stellar.systems).filter((r) => r.surveyed).length,
    3,
  );
  conservation(s);
  assert.ok(e.valid(s));
});
test("colonisation delivers an actual kit and development uses local materials above reserves", () => {
  const s = depart(),
    w = colonise(s);
  assert.ok(w.materials >= 100);
  assert.equal(
    s.stellar.fleets.filter(
      (f) => f.type === "colony" && f.owner === "player",
    )[0].status,
    "settled",
  );
  e.stellarReserve(s, "s1", Math.max(0, w.materials - 100));
  assert.equal(
    e.stellarIssue(s, {
      kind: "develop",
      system: "s1",
      specialisation: "science",
    }),
    false,
  );
  w.materials += 500;
  s.stellar.stats.materialProduced += 500;
  e.stellarReserve(s, "s1", w.materials);
  assert.equal(
    e.stellarIssue(s, {
      kind: "develop",
      system: "s1",
      specialisation: "science",
    }),
    false,
  );
  e.stellarReserve(s, "s1", 0);
  const o = e.stellarIssue(s, {
    kind: "develop",
    system: "s1",
    specialisation: "science",
  });
  assert.ok(o);
  assert.equal(w.stage, 1);
  e.tick(s, 300);
  assert.equal(w.stage, 2);
  assert.equal(w.specialisation, "science");
  const before = s.science;
  e.tick(s, 30);
  assert.ok(w.archive > 0);
  assert.ok(s.science > before);
  const relay = e.stellarIssue(s, { kind: "relay", system: "s1" });
  assert.ok(relay);
  e.tick(s, 300);
  assert.ok(w.relay);
  assert.equal(w.archive, 0);
  assert.ok(e.stellarRegional(s, "s1").total > 1);
  conservation(s);
  assert.ok(e.valid(s));
});
test("logistics conserves materials, holds explicit future travel budgets and returns unused funds", () => {
  const s = depart();
  colonise(s);
  const f = build(s, "logistics"),
    source = s.stellar.worlds.s0;
  const o = e.stellarIssue(s, {
    kind: "route",
    system: "s1",
    fleet: f.id,
    amount: 100,
    trips: 3,
  });
  assert.ok(o);
  const r = s.stellar.routes.find((r) => r.id === o.route);
  assert.equal(r.delivered, 0);
  assert.equal(f.cargo, 100);
  assert.ok(r.remaining > 0);
  conservation(s);
  e.tick(s, 150);
  assert.ok(r.delivered >= 1);
  assert.ok(e.stellarCancelRoute(s, r.id));
  assert.equal(r.funded, r.spent + r.remaining + r.refunded);
  e.tick(s, 1500);
  assert.equal(f.route, 0);
  assert.equal(r.remaining, 0);
  assert.ok(r.refunded > 0);
  conservation(s);
  assert.ok(e.valid(s));
});
test("authorised programmes use existing ledgers, authority, Compute and actual mission completion", () => {
  const s = depart(),
    p = e.aiApprove(s, "stellar_survey");
  assert.ok(p);
  const wallet = s.money;
  assert.ok(p.remaining.money > 0);
  e.tick(s, 1);
  assert.notEqual(p.status, "completed");
  assert.ok(p.spent.money > 0);
  assert.equal(s.stellar.stats.programmes, 0);
  e.aiControl(s, p.id, "suspend");
  e.tick(s, 1000);
  assert.equal(p.status, "suspended");
  assert.ok(
    s.stellar.orders.find((o) => o.key.startsWith("ai:")).status === "complete",
  );
  e.aiControl(s, p.id, "resume");
  e.tick(s, 1);
  assert.equal(p.status, "completed");
  assert.equal(s.stellar.stats.programmes, 1);
  const spent = p.spent.money;
  e.tick(s, 2000);
  assert.equal(p.spent.money, spent);
  assert.ok(s.money > wallet);
  assert.ok(e.valid(s));
});
test("continuous, interrupted and saved offline travel give the same physical results", () => {
  const a = depart(),
    p = e.aiApprove(a, "stellar_survey"),
    b = structuredClone(a);
  e.tick(a, 7200);
  for (let i = 0; i < 120; i++) e.tick(b, 60);
  assert.equal(a.stellar.stats.surveys, b.stellar.stats.surveys);
  assert.deepEqual(a.stellar.fleets, b.stellar.fleets);
  assert.deepEqual(a.stellar.npcs, b.stellar.npcs);
  assert.deepEqual(a.stellar.systems, b.stellar.systems);
  near(a.money, b.money);
  near(a.stellar.stats.materialProduced, b.stellar.stats.materialProduced);
  const loaded = e.decodeSave(JSON.stringify(b));
  assert.ok(loaded.ok);
  const before = loaded.state.stellar.stats.surveys;
  const result = e.offline(loaded.state, loaded.state.last + 12 * 3600 * 1000);
  assert.equal(result.seconds, 28800);
  assert.equal(loaded.state.stellar.stats.surveys, before);
  assert.ok(e.valid(loaded.state));
});
test("autonomous civilisations act without selecting player contact or treaty decisions", () => {
  const s = depart();
  e.tick(s, 7200);
  assert.ok(s.stellar.stats.npcActions > 0);
  assert.ok(s.stellar.npcs.every((n) => n.level > 1));
  assert.ok(
    s.stellar.npcs.every(
      (n) => n.contact === null && !n.treaties.trade && !n.treaties.science,
    ),
  );
  assert.ok(
    Object.values(s.stellar.systems).filter(
      (r) => r.owner && r.owner !== "player",
    ).length >= 3,
  );
  assert.equal(e.stellarDiplomacy(s, "cantors", "trade"), false);
  const n = s.stellar.npcs[0];
  n.contacted = true;
  assert.ok(e.stellarDiplomacy(s, n.id, "exchange"));
  assert.ok(e.stellarDiplomacy(s, n.id, "nonaggression"));
  assert.ok(e.stellarDiplomacy(s, n.id, "trade"));
  assert.equal(e.stellarDiplomacy(s, n.id, "trade"), false);
  e.tick(s, 7200);
  assert.ok(n.tradeTrips > 0);
  assert.ok(s.stellar.stats.materialsGifted > 0);
  assert.equal(
    n.tradeFunded,
    n.tradeRemaining + n.tradeSpent + n.tradeRefunded,
  );
  assert.ok(e.stellarDiplomacy(s, n.id, "cancel_trade"));
  conservation(s);
  assert.ok(e.valid(s));
});
test("discoveries wait for explicit choices and record factual outcomes once", () => {
  const s = depart(),
    f = s.stellar.fleets.find((f) => f.owner === "player");
  const o = e.stellarIssue(s, {
    kind: "investigate",
    system: "s1",
    fleet: f.id,
  });
  assert.ok(o);
  e.tick(s, 1000);
  assert.equal(s.stellar.systems.s1.anomaly, "decision");
  assert.equal(s.stellar.stats.investigations, 1);
  assert.equal(Object.keys(s.stellar.decisions).length, 0);
  assert.ok(e.stellarDecide(s, "s1", "study"));
  assert.equal(e.stellarDecide(s, "s1", "study"), false);
  assert.ok(s.chronicle.some((e) => e.kind === "stellar_discovery"));
  assert.ok(e.valid(s));
});
test("personal travel is separate, optional and preserves the original residence", () => {
  const s = depart();
  colonise(s);
  const old = structuredClone(s.experience.residence),
    output = e.rate(s);
  assert.ok(e.stellarPersonal(s, "ship"));
  assert.ok(e.stellarPersonal(s, "upgrade", "bath"));
  assert.equal(e.rate(s), output);
  assert.ok(e.stellarPersonal(s, "visit", "s1"));
  assert.equal(s.stellar.personal.location, "s0");
  e.tick(s, 1000);
  assert.equal(s.stellar.personal.location, "s1");
  assert.ok(e.stellarPersonal(s, "retreat", "s1"));
  assert.deepEqual(s.experience.residence, old);
  assert.ok(e.stellarPersonal(s, "visit", "s0"));
  e.tick(s, 1000);
  assert.equal(s.stellar.personal.location, "s0");
  assert.ok(e.valid(s));
});
test("v7 migration keeps statistical samples, AI budgets, choices, residence and Chronicle", () => {
  const old = e.fresh(100000);
  old.money = old.total = 10000;
  e.gather(old);
  e.tick(old, 600);
  old.experience.residence.layout = "conservatory";
  const stats = structuredClone(old.statistics);
  old.version = 7;
  old.contentVersion = 5;
  delete old.stellar;
  old.statistics.production.pop();
  old.statistics.eraSeconds.pop();
  old.statistics.samples.forEach((p) => p.production.pop());
  delete old.statistics.spending.interstellar;
  const r = e.decodeSave(JSON.stringify(old));
  assert.ok(r.ok);
  assert.equal(r.state.version, 8);
  assert.deepEqual(r.state.statistics.production, stats.production);
  assert.deepEqual(r.state.statistics.samples, stats.samples);
  assert.deepEqual(r.state.ai, old.ai);
  assert.deepEqual(r.state.chronicle, old.chronicle);
  assert.deepEqual(r.state.experience, old.experience);
  assert.equal(r.state.stellar.departed, false);
  assert.ok(e.valid(r.state));
});
test("corrupt stellar state cannot overwrite a valid save", () => {
  const s = depart();
  for (const mutate of [
    (x) => (x.stellar.seed = NaN),
    (x) => (x.stellar.fleets[0].id = x.stellar.fleets[1].id),
    (x) => (x.stellar.worlds.s0.materials = -1),
    (x) => (x.stellar.npcs[0].tradeRemaining = 100),
    (x) => (x.stellar.personal.location = "unknown"),
    (x) => (x.stellar.systems.s1.surveyed = "yes"),
  ]) {
    const bad = structuredClone(s);
    mutate(bad);
    assert.equal(e.decodeSave(JSON.stringify(bad)).ok, false);
  }
  assert.ok(e.valid(s));
});

test("a programme reserves its vessel before execution and manual intervention cannot create a conflicting flight", () => {
  const s = depart(),
    p = e.aiApprove(s, "stellar_survey");
  assert.ok(p);
  const f = p.tasks[0].stellar.fleet;
  assert.ok(e.aiPlan(s, "stellar_investigate").blocker);
  assert.equal(
    e.stellarIssue(s, { kind: "move", system: "s0", fleet: f }),
    false,
  );
  e.aiControl(s, p.id, "cancel");
  assert.ok(e.stellarIssue(s, { kind: "move", system: "s0", fleet: f }));
});
test("a full destination holds all cargo; cancellation recovers only unused fees and does not destroy the loaded shipment", () => {
  const s = depart();
  colonise(s);
  const f = build(s, "logistics"),
    o = e.stellarIssue(s, {
      kind: "route",
      system: "s1",
      fleet: f.id,
      amount: 100,
      trips: 3,
    }),
    r = s.stellar.routes.find((r) => r.id === o.route),
    w = s.stellar.worlds.s1;
  const previous = w.materials;
  w.materials = 1e12;
  s.stellar.stats.materialProduced += 1e12 - previous;
  e.tick(s, 150);
  assert.equal(f.cargo, 100);
  assert.equal(r.delivered, 0);
  assert.ok(e.stellarCancelRoute(s, r.id));
  assert.equal(f.route, r.id);
  w.materials -= 500;
  s.stellar.stats.materialConsumed += 500;
  e.tick(s, 300);
  assert.equal(f.cargo, 0);
  assert.equal(r.delivered, 1);
  assert.equal(f.route, 0);
  conservation(s);
  assert.ok(e.valid(s));
});
test("regional pauses and delivered-material wake boundaries remain deterministic for delegated development", () => {
  const a = depart();
  const w = colonise(a);
  w.relay = true;
  w.materials = 150;
  w.reserve = 0;
  const plan = e.aiPlan(a, "stellar_develop");
  assert.ok(plan.blocker);
  w.materials = 250;
  const p = e.aiApprove(a, "stellar_develop");
  assert.ok(p);
  w.materials = 150;
  const b = structuredClone(a);
  e.tick(a, 1800);
  for (let i = 0; i < 180; i++) e.tick(b, 10);
  assert.equal(a.stellar.worlds.s1.stage, b.stellar.worlds.s1.stage);
  assert.equal(a.ai.programmes.at(-1).status, b.ai.programmes.at(-1).status);
  assert.equal(
    a.stellar.orders.at(-1).started,
    b.stellar.orders.at(-1).started,
  );
  near(a.money, b.money);
  assert.ok(e.valid(a));
});
test("Mara cannot choose discoveries or major diplomacy during an eight-hour absence", () => {
  const s = depart();
  const f = s.stellar.fleets.find((f) => f.owner === "player");
  e.stellarIssue(s, { kind: "investigate", system: "s1", fleet: f.id });
  const before = s.stellar.stats.investigations;
  const report = e.offline(s, s.last + 86400000);
  assert.equal(report.seconds, 28800);
  assert.equal(s.stellar.stats.investigations, before + 1);
  assert.equal(s.stellar.systems.s1.anomaly, "decision");
  assert.deepEqual(s.stellar.decisions, {});
  assert.ok(s.stellar.npcs.every((n) => !n.contact));
  assert.equal(report.stellar.activity.investigations, 1);
  const again = e.decodeSave(JSON.stringify(s)).state;
  const repeated = e.offline(again, s.last);
  assert.equal(repeated.seconds, 0);
  assert.equal(
    again.stellar.stats.investigations,
    s.stellar.stats.investigations,
  );
});
test("migrating an active v7 planetary save preserves approved budgets, paid laboratory work and personal history", () => {
  const s = planetary();
  for (const b of e.catalog.buildings.filter((b) => b.introduced === 6))
    delete s.owned[b.id];
  s.stellar = e.fresh(s.last).stellar;
  s.research = s.research.filter(
    (id) =>
      e.catalog.research.find((t) => t.id === id).introduced !== 6 &&
      id !== "scientific_automation",
  );
  assert.ok(e.research(s, "scientific_automation"));
  e.buyCosmetic(s, "linen_robe");
  e.converse(s, "bath", "stay");
  const p = e.aiApprove(s, "compute");
  assert.ok(p);
  e.tick(s, 12);
  const ai = structuredClone(s.ai),
    lab = structuredClone(s.scientific),
    history = structuredClone(s.chronicle),
    experience = structuredClone(s.experience);
  s.version = 7;
  s.contentVersion = 5;
  delete s.stellar;
  s.statistics.production.pop();
  s.statistics.eraSeconds.pop();
  s.statistics.samples.forEach((p) => p.production.pop());
  delete s.statistics.spending.interstellar;
  const r = e.decodeSave(JSON.stringify(s));
  assert.ok(r.ok);
  assert.deepEqual(r.state.ai, ai);
  assert.deepEqual(r.state.scientific, lab);
  assert.deepEqual(r.state.chronicle, history);
  assert.deepEqual(r.state.experience, experience);
  assert.equal(r.state.stellar.initialised, false);
  e.tick(r.state, 40);
  assert.equal(
    r.state.ai.programmes.find((x) => x.id === p.id).status,
    "completed",
  );
  assert.ok(e.valid(r.state));
});
test("a full historical Chronicle remains intact without making subsequent progress unsaveable", () => {
  const s = e.fresh();
  s.chronicle = Array.from({ length: 2000 }, (_, i) => ({
    id: "0:test:" + i,
    kind: "test",
    subject: String(i),
    text: "Recorded history " + i,
    detail: "",
    run: 0,
    elapsed: 0,
    migrated: false,
  }));
  const first = structuredClone(s.chronicle[0]);
  e.gather(s);
  assert.equal(s.chronicle.length, 2000);
  assert.deepEqual(s.chronicle[0], first);
  assert.ok(e.valid(s));
});
test("a living ocean requires an explicit settlement policy before colonisation", () => {
  const s = depart(),
    f = build(s, "colony");
  assert.equal(
    e.stellarChart(s).systems.find((v) => v.id === "s3").anomaly,
    "living_ocean",
  );
  Object.assign(s.stellar.systems.s3, {
    surveyed: true,
    discovered: true,
    owner: null,
    anomaly: "pending",
  });
  assert.match(
    e.stellarQuote(s, { kind: "colonise", system: "s3", fleet: f.id }).blocker,
    /settlement policy/,
  );
  s.stellar.systems.s3.anomaly = "decision";
  assert.ok(e.stellarDecide(s, "s3", "study"));
  assert.equal(s.stellar.systems.s3.protected, true);
  assert.ok(
    e.stellarQuote(s, { kind: "colonise", system: "s3", fleet: f.id }).blocker,
  );
  assert.ok(e.valid(s));
});
