import test from "node:test";
import assert from "node:assert/strict";
import { engine as e, fmt } from "../src/engine.js";
import { statisticsDefaults } from "../src/systems/statistics.js";
import { dashboardView, resourceDetail } from "../src/executive-ui.js";
const near = (a, b) =>
  assert.ok(
    Math.abs(a - b) < Math.max(1e-6, Math.abs(a) * 1e-10),
    `${a} != ${b}`,
  );
function ready() {
  const s = e.fresh(100000);
  s.money = s.total = 1e9;
  s.science = 1e8;
  s.research = e.catalog.research.filter((t) => t.era <= 3).map((t) => t.id);
  Object.assign(s.owned, {
    chalk_hq: 1,
    research_lab: 2,
    communications: 2,
    robotics_lab: 1,
    automated_factory: 1,
  });
  for (const d of Object.values(s.corporate.departments)) d.level = 3;
  for (const k of Object.keys(s.policies)) s.policies[k] = true;
  s.events.soup = "share";
  s.events.founding = "innovation";
  e.activateAI(s, "Mara", "warmth");
  s.owned.intelligence_directorate = 1;
  s.research.push("programme_management");
  e.aiAuthority(s, 2);
  return s;
}
test("bulk costs equal individually rounded purchases and preserve reserves", () => {
  for (const quantity of ["1", "10", "max"]) {
    const s = e.fresh();
    s.money = s.total = 1e6;
    s.corporate.reserve = 10000;
    const b = structuredClone(s),
      q = e.quote(s, "fire", quantity);
    assert.ok(q.count > 0);
    let spent = 0;
    for (let i = 0; i < q.count; i++) {
      spent += e.cost(b, "fire");
      assert.ok(e.buy(b, "fire"));
    }
    near(spent, q.spent);
    assert.deepEqual(e.buyMany(s, "fire", quantity), q);
    assert.equal(s.owned.fire, q.count);
    assert.ok(s.money >= 10000);
    assert.equal(s.statistics.purchases.manual, q.count);
    near(s.statistics.spending.construction, q.spent);
    assert.ok(e.valid(s));
  }
});
test("bulk partials, ownership limits and numerical safety reject invalid or free purchases", () => {
  const s = e.fresh();
  s.money = s.total = 31;
  assert.equal(e.quote(s, "fire", "10").count, 1);
  s.corporate.reserve = 17;
  assert.equal(e.buyMany(s, "fire", "max"), false);
  s.corporate.reserve = 0;
  s.money = s.total = 1e100;
  assert.equal(e.buyMany(s, "fire", "1"), false);
  assert.equal(fmt(1e100), "1e100");
  s.owned.fire = 10000;
  assert.equal(e.quote(s, "fire", "max").count, 0);
  assert.equal(e.buyMany(s, "missing", "max"), false);
  assert.equal(e.buyMany(s, "fire", "NaN"), false);
});
test("manual bulk can satisfy an approved goal once without spending its held budget", () => {
  const s = ready(),
    p = e.aiApprove(s, "compute"),
    before = p.remaining.money,
    old = s.money;
  const q = e.buyMany(s, "data_centre", "max");
  assert.equal(q.count, 1);
  assert.equal(s.owned.data_centre, 1);
  assert.equal(p.remaining.money, before);
  assert.equal(e.buyMany(s, "data_centre", "max"), false);
  e.tick(s, 1);
  assert.equal(p.status, "completed");
  assert.equal(p.spent.money, 0);
  assert.equal(s.statistics.purchases.ai, 0);
  assert.equal(s.statistics.purchases.manual, 1);
  assert.ok(s.money > old - q.spent);
  assert.equal(p.refunded.money, before);
});
test("reservations, transfers, suspension and refunds are neither income nor expenditure", () => {
  const s = ready(),
    p = e.aiApprove(s, "compute");
  assert.equal(s.statistics.resources, 0);
  assert.equal(s.statistics.spending.construction, 0);
  e.aiControl(s, p.id, "suspend");
  e.aiControl(s, p.id, "cancel");
  assert.equal(s.statistics.spending.construction, 0);
  assert.equal(s.statistics.resources, 0);
  const q = e.aiApprove(s, "compute");
  e.tick(s, 45);
  assert.equal(s.statistics.purchases.ai, 1);
  near(s.statistics.spending.construction, q.spent.money);
  assert.equal(s.statistics.programmes, 1);
  assert.ok(e.valid(s));
});
test("recorded manual, economic and laboratory generation reconcile with actual income", () => {
  const s = e.fresh();
  s.money = s.total = 1e6;
  e.buy(s, "fire");
  e.gather(s);
  const money = s.money,
    science = s.science;
  e.tick(s, 600);
  near(s.statistics.manual, e.power(s));
  near(s.statistics.production[0], s.money - money);
  near(
    s.statistics.resources,
    s.statistics.manual + s.statistics.production[0],
  );
  near(s.statistics.knowledge, e.power(s) / 25 + s.science - science);
  assert.equal(s.statistics.manualActions, 1);
  near(
    s.statistics.eraSeconds.reduce((a, b) => a + b, 0),
    600,
  );
  assert.equal(s.statistics.samples.length, 2);
});
test("bounded sampling is deterministic across interrupted and continuous simulation", () => {
  const a = ready(),
    b = structuredClone(a);
  e.aiApprove(a, "compute");
  e.aiApprove(b, "compute");
  e.tick(a, 3600);
  for (let i = 0; i < 60; i++) e.tick(b, 60);
  assert.deepEqual(a.statistics.samples, b.statistics.samples);
  near(a.statistics.resources, b.statistics.resources);
  assert.deepEqual(a.statistics.purchases, b.statistics.purchases);
  for (let i = 0; i < 30; i++) e.tick(a, 28800);
  assert.ok(a.statistics.samples.length < 256);
  assert.ok(a.statistics.interval > 300);
  assert.ok(e.valid(a));
});
test("schema6 migration preserves all programme ledgers, progress, AI history, customisations and chronicle", () => {
  const old = ready();
  const p = e.aiApprove(old, "compute");
  e.tick(old, 12);
  old.ai.stats.planetary = true;
  e.buyCosmetic(old, e.catalog.cosmetics[0].id);
  const history = structuredClone(old.chronicle);
  old.version = 6;
  old.contentVersion = 4;
  delete old.experience;
  delete old.statistics;
  const decoded = e.decodeSave(JSON.stringify(old));
  assert.ok(decoded.ok);
  const s = decoded.state;
  assert.equal(s.version, 8);
  assert.deepEqual(s.ai, old.ai);
  assert.deepEqual(s.chairman, old.chairman);
  assert.deepEqual(s.chronicle, history);
  assert.deepEqual(s.corporate, old.corporate);
  assert.equal(s.statistics.legacy, true);
  assert.equal(s.statistics.since, old.played);
  assert.equal(s.statistics.baseline.resources, old.total);
  assert.equal(s.statistics.knowledge, 0);
  assert.deepEqual(s.statistics.samples, []);
  e.tick(s, 40);
  assert.equal(s.ai.programmes.find((x) => x.id === p.id).status, "completed");
  assert.ok(e.valid(s));
  assert.equal(s.statistics.purchases.ai, 1);
});
test("decorations and arrangement grant only Comfort and survive save round trips", () => {
  const s = ready(),
    production = e.rate(s),
    old = e.comfort(s);
  assert.ok(e.buyDecor(s, "aquarium"));
  assert.ok(e.buyDecor(s, "coconut"));
  assert.equal(e.rate(s), production);
  assert.equal(e.comfort(s), old + 30);
  assert.ok(e.customise(s, "right", "aquarium"));
  assert.equal(s.experience.residence.placements.left, "none");
  assert.equal(e.buyDecor(s, "aquarium"), false);
  assert.equal(e.customise(s, "left", "not-owned"), false);
  assert.ok(e.customise(s, "layout", "conservatory"));
  assert.ok(e.converse(s, "bath", "stay"));
  assert.equal(e.converse(s, "bath", "warm"), false);
  assert.equal(
    s.ai.messages.at(-1).text,
    "Gladly. I will suspend the agenda. For once, we need not accomplish anything.",
  );
  const r = e.decodeSave(JSON.stringify(s));
  assert.ok(r.ok);
  assert.deepEqual(r.state.experience, s.experience);
  assert.equal(e.comfort(r.state), e.comfort(s));
  assert.ok(!("affection" in s.ai));
});
test("state validation rejects corrupt preferences, statistics, placements and conversation times", () => {
  const s = ready();
  for (const mutate of [
    (x) => (x.experience.build.query = "x".repeat(101)),
    (x) => (x.experience.build.quantity = "all"),
    (x) => (x.experience.audio.effects = 101),
    (x) => (x.experience.residence.placements.left = "aquarium"),
    (x) => (x.experience.conversations.bath = { choice: "stay", time: 999 }),
    (x) => (x.statistics.manual = NaN),
    (x) => (x.statistics.production = [0]),
    (x) =>
      (x.statistics.samples = [
        { time: 900, manual: 0, other: 0, production: [0, 0, 0, 0, 0] },
      ]),
  ]) {
    const x = structuredClone(s);
    mutate(x);
    assert.equal(e.decodeSave(JSON.stringify(x)).ok, false);
  }
});
test("dashboard and detailed ledgers report real blockers and separate held funds", () => {
  const s = ready(),
    p = e.aiApprove(s, "compute");
  s.corporate.departments.operations.active = false;
  e.tick(s, 1);
  assert.match(dashboardView(s), /Cannot proceed/);
  assert.match(dashboardView(s), /paused/);
  assert.match(resourceDetail(s, "money"), /Programme budgets held separately/);
  assert.ok(p.remaining.money > 0);
  const report = JSON.parse(e.statisticsReport(s));
  assert.equal(report.statistics.spending.construction, 0);
  assert.equal(report.lifetimeResources, s.total);
});
test("new narrative events are optional, cannot be delegated and have no automatic spending", () => {
  const s = ready(),
    before = s.money;
  s.corporate.reserve = s.money;
  s.corporate.scienceReserve = s.science;
  e.automate(s);
  assert.equal(s.events.thermostat, undefined);
  assert.ok(e.choose(s, "ask", "thermostat"));
  assert.equal(s.money, before);
  assert.equal(e.choose(s, "warmer", "thermostat"), false);
  assert.match(s.ai.messages.at(-1).text, /engineers/);
  assert.ok(e.valid(s));
});

test("a changed programme quote cannot authorise different tasks", () => {
  const s = ready(),
    expected = e.aiQuote(s, "compute"),
    money = s.money;
  e.buy(s, "data_centre");
  const after = s.money;
  assert.equal(e.aiApprove(s, "compute", { expected }), false);
  assert.equal(s.money, after);
  assert.equal(s.ai.programmes.length, 0);
  assert.ok(after < money);
});
