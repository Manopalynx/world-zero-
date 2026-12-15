import test from "node:test";
import assert from "node:assert/strict";
import { engine as e } from "../src/engine.js";
import { world } from "../src/world.js";
const board = () => {
  const s = e.fresh(100000);
  s.money = s.total = 1e8;
  s.science = 1e7;
  s.owned.chalk_hq = 1;
  s.research = ["tools", "crops", "delegation", "systems"];
  return s;
};
const delegate = (s) => {
  for (const id of ["build", "research", "events"]) s.policies[id] = true;
};
test("corporate era is active; wealth alone cannot unlock Intelligence and ascension stays disabled", () => {
  const s = e.fresh();
  s.total = 999999;
  assert.equal(e.era(s), 2);
  s.total = 1e6;
  assert.equal(e.era(s), 3);
  s.total = 1e30;
  assert.equal(e.era(s), 3);
  assert.equal(e.ascend(s), false);
  assert.equal(e.catalog.buildings.filter((b) => b.era === 3).length, 5);
});
test("wealth alone yields no autonomy; enabled policies and paused departments are distinct from capability", () => {
  const s = board();
  assert.equal(e.autonomy(s).active, 0);
  assert.equal(e.autonomy(s).capable, 30);
  delegate(s);
  assert.equal(e.autonomy(s).active, 30);
  e.develop(s, "operations");
  assert.equal(e.autonomy(s).active, 35);
  s.corporate.departments.operations.active = false;
  assert.equal(e.autonomy(s).active, 20);
  assert.equal(e.autonomy(s).capable, 35);
  s.corporate.departments.operations.active = true;
  assert.equal(e.autonomy(s).active, 35);
  const before = e.rate(s);
  s.policies.build = false;
  assert.equal(e.rate(s), before, "Autonomy is not an output multiplier");
});
test("departments have gated levels, charge exactly once and honour history discounts", () => {
  const s = board();
  s.owned.chalk_hq = 0;
  assert.equal(e.develop(s, "operations"), false);
  s.owned.chalk_hq = 1;
  s.events.soup = "mine";
  s.events.founding = "expansion";
  assert.equal(e.departmentCost(s, "operations"), 180625);
  const money = s.money;
  assert.ok(e.develop(s, "operations"));
  assert.equal(money - s.money, 180625);
  assert.equal(e.develop(s, "operations"), false);
  s.owned.communications = 1;
  assert.ok(e.develop(s, "operations"));
  assert.equal(e.develop(s, "operations"), false);
  s.owned.robotics_lab = 1;
  delegate(s);
  for (const d of ["research", "commerce"]) {
    e.develop(s, d);
    e.develop(s, d);
  }
  s.research.push("corporate_charter", "departmental_workflows");
  assert.ok(e.develop(s, "operations"));
  assert.equal(e.develop(s, "operations"), false);
  assert.equal(s.corporate.departments.operations.level, 3);
});
test("legacy policies work without departments and both reserves constrain automation only", () => {
  const s = board();
  s.money = 100;
  s.science = 100;
  s.policies.build = true;
  s.policies.research = true;
  s.corporate.reserve = 100;
  s.corporate.scienceReserve = 100;
  const owned = structuredClone(s.owned),
    research = [...s.research];
  e.automate(s);
  assert.deepEqual(s.owned, owned);
  assert.deepEqual(s.research, research);
  assert.ok(e.buy(s, "fire"));
  s.corporate.reserve = 0;
  s.corporate.scienceReserve = 0;
  e.automate(s);
  assert.ok(s.owned.fire > 1);
  assert.ok(s.research.includes("embers"));
});
test("targeted construction respects reserve and cannot buy unrelated buildings while saving", () => {
  const s = board();
  delegate(s);
  s.owned.communications = 1;
  s.owned.robotics_lab = 1;
  for (let i = 0; i < 2; i++) e.develop(s, "operations");
  s.corporate.buildTarget = "automated_factory";
  s.corporate.reserve = 1000;
  s.money = e.cost(s, "automated_factory") + 999;
  const owned = structuredClone(s.owned);
  e.automate(s);
  assert.deepEqual(s.owned, owned);
  s.money++;
  e.automate(s);
  assert.equal(s.owned.automated_factory, 1);
  assert.equal(s.money, 1000);
});
test("laboratories generate knowledge with zero resource production, including capped offline accrual", () => {
  const s = e.fresh(100000);
  s.owned.research_lab = 1;
  assert.equal(e.rate(s), 0);
  assert.equal(e.knowledgeRate(s), 600);
  const r = e.offline(s, 100000 + 100000000);
  assert.equal(r.seconds, 28800);
  assert.equal(r.reward, 0);
  assert.equal(r.knowledge, 600 * 28800);
  assert.equal(s.science, r.knowledge);
  assert.equal(s.money, 0);
});
test("founding is always an executive decision, with distinct strengths and preserved soup consequences", () => {
  for (const philosophy of ["expansion", "innovation", "prosperity"]) {
    const s = board();
    s.events.soup = "share";
    delegate(s);
    e.automate(s);
    assert.equal(s.events.founding, undefined);
    assert.ok(e.choose(s, philosophy, "founding"));
    assert.equal(s.events.soup, "share");
    s.owned.research_lab = 1;
    s.owned.automated_factory = 1;
    if (philosophy === "expansion")
      assert.equal(
        e.unitRate(
          s,
          e.catalog.buildings.find((b) => b.id === "automated_factory"),
        ),
        17500,
      );
    if (philosophy === "innovation") assert.equal(e.knowledgeRate(s), 810);
    if (philosophy === "prosperity") assert.equal(e.loyalty(s), 85);
  }
});
test("proposals stay quiet, enforce a single pending offer, and permit explicit alternatives", () => {
  const s = board();
  e.develop(s, "operations");
  e.executiveTick(s, 1);
  assert.equal(
    Object.values(s.corporate.proposals).filter((p) => p.status === "pending")
      .length,
    1,
  );
  const first = Object.keys(s.corporate.proposals)[0];
  assert.ok(e.requestAlternative(s, first, "precision"));
  assert.equal(s.corporate.proposals.precision.status, "pending");
  const before = s.money;
  assert.ok(e.resolveProposal(s, "precision", "approve"));
  assert.equal(before - s.money, 1e6);
  assert.equal(e.resolveProposal(s, "precision", "approve"), false);
  assert.ok(!e.eligibleProposals(s).some((p) => p.group === "operations"));
  e.executiveTick(s, 1);
  assert.equal(
    Object.values(s.corporate.proposals).filter((p) => p.status === "pending")
      .length,
    0,
  );
});
test("decline and defer cost nothing, preserve decisions and never approve offline", () => {
  const s = board();
  e.develop(s, "operations");
  e.executiveTick(s, 1);
  const id = Object.keys(s.corporate.proposals)[0],
    money = s.money;
  assert.ok(e.resolveProposal(s, id, "defer"));
  assert.equal(s.money, money);
  const before = structuredClone(s.corporate);
  const report = e.offline(s, s.last + 24 * 3600 * 1000);
  assert.deepEqual(s.corporate, before);
  assert.equal(report.seconds, 28800);
  assert.ok(e.resolveProposal(s, id, "decline"));
  assert.equal(s.money, money + report.reward);
  assert.equal(s.corporate.proposals[id].status, "declined");
});
test("executive briefing reports actual resource and knowledge earnings plus outstanding decisions", () => {
  const s = board();
  s.owned.research_lab = 1;
  e.develop(s, "operations");
  e.executiveTick(s, 1);
  const org = structuredClone(s.corporate),
    away = e.offline(s, s.last + 60000),
    b = e.briefing(s, away);
  assert.equal(b.reward, away.reward);
  assert.equal(b.research, away.research);
  assert.ok(b.proposals.length);
  assert.ok(b.pendingEvents.includes("The founding of Chalk Industries"));
  assert.deepEqual(s.corporate, org);
});
test("version 3 saves migrate neutrally, preserve old policies, events and every previous building", () => {
  const old = e.fresh();
  old.version = 3;
  old.contentVersion = 1;
  delete old.corporate;
  for (const b of e.catalog.buildings.filter((b) => b.introduced === 2))
    delete old.owned[b.id];
  old.owned.fire = 4;
  old.research = ["tools", "delegation"];
  old.policies.build = true;
  old.events.soup = "mine";
  old.money = old.total = 2000;
  const r = e.decodeSave(old);
  assert.ok(r.ok);
  assert.equal(r.state.version, 8);
  assert.equal(r.state.owned.fire, 4);
  assert.equal(r.state.owned.chalk_hq, 0);
  assert.equal(r.state.events.soup, "mine");
  assert.equal(r.state.policies.build, true);
  assert.equal(r.state.corporate.reserve, 0);
  assert.ok(e.valid(r.state));
});
test("corporate state round-trips and rejects malformed budgets, levels and mutually exclusive approvals", () => {
  const s = board();
  e.develop(s, "operations");
  e.executiveTick(s, 1);
  e.resolveProposal(s, "throughput", "approve");
  assert.deepEqual(e.decodeSave(JSON.stringify(s)).state, s);
  for (const mutate of [
    (x) => (x.corporate.reserve = -1),
    (x) => (x.corporate.scienceReserve = Infinity),
    (x) => (x.corporate.departments.operations.level = 4),
    (x) => (x.corporate.buildTarget = "unknown"),
    (x) => (x.corporate.proposals.precision = { status: "approved", until: 0 }),
  ]) {
    const bad = structuredClone(s);
    mutate(bad);
    assert.equal(e.valid(bad), false);
  }
});
test("corporate graphics depend on ownership and residence investment", () => {
  const s = board();
  assert.match(world(s), /CHALK/);
  assert.doesNotMatch(world(s), /translate\(540 413\)/);
  delegate(s);
  s.research.push("corporate_charter", "departmental_workflows");
  for (const id of ["operations", "research", "commerce"]) e.develop(s, id);
  assert.ok(e.upgradeResidence(s));
  assert.match(world(s), /translate\(540 413\)/);
  assert.ok(e.awards(s).some((a) => a.id === "residence"));
});
