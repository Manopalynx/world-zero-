import { programmeProgress } from "../src/intelligence-ui.js";
import test from "node:test";
import assert from "node:assert/strict";
import { engine as e } from "../src/engine.js";
const near = (a, b) =>
  assert.ok(
    Math.abs(a - b) < Math.max(0.001, Math.abs(a) * 1e-11),
    `${a} ≉ ${b}`,
  );
export function ready() {
  const s = e.fresh(100000);
  s.money = s.total = 1e9;
  s.science = 1e8;
  s.research = e.catalog.research.filter((t) => t.era <= 3).map((t) => t.id);
  s.owned.chalk_hq = 1;
  s.owned.research_lab = 2;
  s.owned.communications = 2;
  s.owned.robotics_lab = 1;
  s.owned.automated_factory = 1;
  for (const d of Object.values(s.corporate.departments)) d.level = 3;
  for (const k of Object.keys(s.policies)) s.policies[k] = true;
  s.events.soup = "share";
  s.events.founding = "innovation";
  return s;
}
export function director() {
  const s = ready();
  assert.ok(e.activateAI(s, "Mara", "warmth"));
  s.owned.intelligence_directorate = 1;
  s.research.push("programme_management");
  assert.ok(e.aiAuthority(s, 2));
  return s;
}
test("intelligence requires scientific and organisational achievements, never lifetime wealth alone", () => {
  const s = e.fresh();
  s.money = s.total = 1e18;
  assert.equal(e.era(s), 3);
  assert.equal(e.activateAI(s, "Mara", "wealth"), false);
  const r = ready();
  assert.ok(e.aiRequirements(r).every(([, ok]) => ok));
  r.corporate.departments.research.level = 2;
  assert.equal(e.activateAI(r, "Mara", "wealth"), false);
  r.corporate.departments.research.level = 3;
  assert.ok(e.activateAI(r, "<Mara>", "warmth"));
  assert.equal(e.era(r), 4);
  assert.equal(r.ai.authority, 0);
  assert.match(r.ai.messages.at(-1).text, /soup temperature/);
  assert.equal(e.activateAI(r, "Other", "labour"), false);
  assert.equal(r.ai.name, "<Mara>");
  assert.ok(e.valid(r));
});
test("content adds eight strategic buildings, fourteen projects and retains disabled later eras", () => {
  assert.equal(e.catalog.buildings.filter((b) => b.era === 4 && b.introduced === 4).length, 8);
  assert.equal(e.catalog.research.filter((t) => t.era === 4 && t.introduced === 4).length, 14);
  assert.ok(e.catalog.eras.slice(6).every((x) => x.future));
  assert.equal(e.catalog.prestige.enabled, false);
  const s = director();
  s.total = 1e18;
  assert.equal(e.era(s), 4);
});
test("Adviser cannot spend; Assistant approves only one task; authority is reversible", () => {
  const s = ready();
  e.activateAI(s, "Mara", "labour");
  assert.equal(e.aiApprove(s, "compute"), false);
  s.owned.intelligence_directorate = 1;
  e.aiAuthority(s, 1);
  const p = e.aiApprove(s, "compute");
  assert.ok(p);
  assert.equal(p.kind, "task");
  assert.equal(e.aiApprove(s, "economy"), false);
  e.aiAuthority(s, 0);
  e.tick(s, 90);
  assert.equal(s.owned.data_centre, 0);
  assert.match(p.blocker, /Authority/);
  e.aiAuthority(s, 1);
  e.tick(s, 45);
  assert.equal(s.owned.data_centre, 1);
  assert.equal(s.ai.stats.assistantDone, 1);
  assert.equal(s.ai.stats.completed, 0);
});
test("reserved budgets are isolated, spend once on actual construction, and return unused money", () => {
  const s = director(),
    before = s.money,
    p = e.aiApprove(s, "compute");
  const funded = p.funded.money;
  assert.equal(s.money, before - funded);
  e.tick(s, 45);
  assert.equal(p.status, "completed");
  assert.equal(s.owned.data_centre, 1);
  assert.equal(
    p.spent.money,
    e.cost({ ...s, owned: { ...s.owned, data_centre: 0 } }, "data_centre"),
  );
  assert.equal(p.remaining.money, 0);
  near(p.refunded.money, funded - p.spent.money);
  const count = p.receipts.length;
  e.tick(s, 600);
  assert.equal(s.owned.data_centre, 1);
  assert.equal(p.receipts.length, count);
  assert.ok(e.valid(s));
});
test("reserves, departmental pauses and construction mandates stop spending without losing budgets", () => {
  const s = director();
  s.corporate.reserve = s.money;
  assert.equal(e.aiApprove(s, "compute"), false);
  s.corporate.reserve = 0;
  const p = e.aiApprove(s, "compute");
  s.corporate.buildTarget = "fire";
  e.tick(s, 60);
  assert.match(p.blocker, /mandate/);
  assert.equal(p.spent.money, 0);
  s.corporate.buildTarget = "balanced";
  s.corporate.departments.operations.active = false;
  e.tick(s, 60);
  assert.match(p.blocker, /paused/);
  s.corporate.departments.operations.active = true;
  s.corporate.reserve = s.money + 1e8;
  e.tick(s, 1);
  assert.match(p.blocker, /reserve/);
  s.corporate.reserve = 0;
  e.tick(s, 45);
  assert.equal(p.status, "completed");
});
test("manual purchases satisfy authorised goals without duplicate spending; ordinary policies avoid reserved tasks", () => {
  const s = director(),
    p = e.aiApprove(s, "compute");
  assert.ok(e.buy(s, "data_centre"));
  e.tick(s, 1);
  assert.equal(s.owned.data_centre, 1);
  assert.equal(p.spent.money, 0);
  assert.equal(p.status, "completed");
  assert.ok(p.receipts.some((r) => r.type === "satisfied"));
  const q = e.aiApprove(s, "compute");
  s.corporate.buildTarget = "data_centre";
  for (let i = 0; i < 3; i++) e.automate(s);
  assert.equal(s.owned.data_centre, 1);
  e.tick(s, 45);
  assert.equal(s.owned.data_centre, 2);
});
test("suspension releases Compute; cancellation returns unspent funds and keeps completed work", () => {
  const s = director(),
    p = e.aiApprove(s, "compute");
  e.tick(s, 10);
  assert.equal(e.compute(s).occupied, 2);
  assert.ok(e.aiControl(s, p.id, "suspend"));
  assert.equal(e.compute(s).occupied, 0);
  e.tick(s, 90);
  assert.equal(s.owned.data_centre, 0);
  assert.ok(e.aiControl(s, p.id, "resume"));
  assert.equal(s.ai.stats.resumed, 0);
  e.tick(s, 5);
  assert.equal(s.ai.stats.resumed, 1);
  assert.ok(e.aiControl(s, p.id, "cancel"));
  assert.equal(p.refunded.money, p.funded.money);
  assert.equal(s.owned.data_centre, 0);
  assert.ok(e.valid(s));
});
test("Compute queues competing programmes deterministically and never stops ordinary production", () => {
  const s = director();
  s.research.push("advanced_energy", "intelligent_robotics");
  const p = e.aiApprove(s, "manufacturing"),
    q = e.aiApprove(s, "infrastructure");
  const before = s.money;
  e.tick(s, 1);
  assert.equal(p.status, "running");
  assert.equal(q.status, "queued");
  assert.ok(s.money > before);
  assert.equal(e.compute(s).occupied, 4);
  e.tick(s, 90);
  assert.equal(p.status, "completed");
  assert.equal(q.status, "completed");
  assert.equal(s.owned.energy_complex, 1);
});
test("research programmes fund existing project machinery once and wait for real completion", () => {
  const s = director(),
    plan = e.aiPlan(s, "science"),
    id = plan.tasks[0].id,
    p = e.aiApprove(s, "science");
  e.tick(s, 15);
  assert.ok(s.scientific.projects[id]);
  assert.equal(p.spent.science, plan.science);
  assert.ok(!s.research.includes(id));
  assert.ok(
    programmeProgress(s, p) < 30,
    "A funded project must not appear complete before laboratory work",
  );
  const paid = p.spent.science;
  e.tick(s, 900);
  assert.ok(s.research.includes(id));
  assert.equal(p.spent.science, paid);
  assert.equal(p.status, "completed");
  assert.equal(
    s.chronicle.filter((x) => x.kind === "discovery" && x.subject === id)
      .length,
    1,
  );
});
test("Executive pooling moves only opted-in surplus and preserves budget conservation", () => {
  const s = director();
  s.ai.stats.completed = 3;
  s.research.push("executive_coordination");
  s.owned.data_centre = 2;
  e.aiAuthority(s, 3);
  const p = e.aiApprove(s, "compute", { money: 20000000, shareBudget: true }),
    q = e.aiApprove(s, "economy", { money: 1, shareBudget: true });
  e.tick(s, 100);
  assert.equal(q.status, "completed");
  assert.ok(q.transferIn.money > 0);
  assert.ok(p.transferOut.money > 0);
  assert.ok(e.valid(s));
});
test("standing objectives require explicit Administrator authority, bounded cycles and no automatic top-up", () => {
  const s = director();
  assert.equal(e.aiApprove(s, "compute", { standing: true }), false);
  s.ai.stats.completed = 5;
  s.research.push("executive_coordination", "standing_objectives");
  s.owned.data_centre = 2;
  e.aiAuthority(s, 4);
  const p = e.aiApprove(s, "compute", {
    standing: true,
    cycles: 3,
    money: 100000000,
  });
  e.tick(s, 200);
  assert.equal(p.cycles, 3);
  assert.equal(p.status, "completed");
  assert.equal(s.owned.data_centre, 5);
  assert.equal(p.funded.money, 100000000);
  assert.ok(e.valid(s));
});
test("offline execution is capped, idempotent and cannot approve a programme or narrative decision", () => {
  const s = director();
  s.research.push("biological_enhancement");
  const p = e.aiApprove(s, "compute");
  const r = e.offline(s, 100000 + 12 * 3600 * 1000);
  assert.equal(r.seconds, 28800);
  assert.equal(s.owned.data_centre, 1);
  assert.equal(r.ai.programmes, 1);
  assert.equal(r.ai.receipts.filter((x) => x.type === "build").length, 1);
  assert.equal(r.ai.spent.money, p.spent.money);
  assert.equal(s.events.project_mammal, undefined);
  assert.equal(s.ai.programmes.length, 1);
  assert.equal(e.offline(s, s.last).ai.spent.money, 0);
  assert.equal(s.ai.initiative, null);
});
test("continuous, interrupted and reloaded execution conserve the same budgets, results and timing", () => {
  const a = director();
  a.research.push("advanced_energy", "intelligent_robotics");
  e.aiApprove(a, "compute");
  e.aiApprove(a, "science");
  e.aiApprove(a, "infrastructure");
  const b = structuredClone(a);
  e.tick(a, 700);
  for (let i = 0; i < 3500; i++) {
    e.tick(b, 0.2);
    if (i === 1300) {
      const loaded = e.decodeSave(JSON.stringify(b));
      assert.ok(loaded.ok);
      Object.assign(b, loaded.state);
    }
  }
  assert.deepEqual(a.owned, b.owned);
  assert.deepEqual(a.research, b.research);
  near(a.money, b.money);
  near(a.science, b.science);
  assert.deepEqual(
    a.ai.programmes.map((p) => [p.status, p.spent, p.refunded, p.index]),
    b.ai.programmes.map((p) => [p.status, p.spent, p.refunded, p.index]),
  );
});
test("full computational utilisation earns The Great Blackout without destroying progress", () => {
  const s = director();
  s.owned.data_centre = 1;
  s.research.push("advanced_energy", "intelligent_robotics"); // 10 total; allocate 4 + 3 + 3
  e.aiApprove(s, "manufacturing");
  e.aiApprove(s, "infrastructure");
  e.aiApprove(s, "science");
  e.tick(s, 30);
  assert.ok(s.ai.stats.saturated);
  assert.ok(e.awards(s).some((a) => a.id === "blackout"));
  assert.ok(s.money > 0);
});
test("Project Mammal is a permanent manual choice and its earlier context influences authored dialogue", () => {
  const s = director();
  s.research.push("biological_enhancement");
  e.tick(s, 600);
  assert.equal(s.events.project_mammal, undefined);
  assert.ok(e.choose(s, "garlic", "project_mammal"));
  assert.equal(e.choose(s, "approve", "project_mammal"), false);
  for (let i = 0; i < 12; i++) e.aiChat(s);
  assert.ok(s.ai.messages.some((m) => /garlic-bread appendix/.test(m.text)));
  assert.ok(s.ai.messages.some((m) => /shared the original soup/.test(m.text)));
  assert.ok(e.valid(s));
});
test("v5 migration retains all existing history, customisation and policies with neutral intelligence", () => {
  const old = director();
  old.ai = {};
  old.version = 5;
  old.contentVersion = 3;
  delete old.ai;
  for (const b of e.catalog.buildings.filter((b) => b.era === 4))
    delete old.owned[b.id];
  old.research = old.research.filter(
    (id) => e.catalog.research.find((t) => t.id === id).era < 4,
  );
  const history = structuredClone(old.chronicle),
    cosmetics = structuredClone(old.chairman);
  const r = e.decodeSave(old);
  assert.ok(r.ok);
  assert.equal(r.state.version, 8);
  assert.equal(r.state.ai.active, false);
  assert.deepEqual(r.state.chronicle, history);
  assert.deepEqual(r.state.chairman, cosmetics);
  assert.deepEqual(r.state.policies, old.policies);
  assert.equal(r.state.owned.data_centre, 0);
});
test("save integrity rejects invalid authority, overspent ledgers, unknown tasks and fractional scheduler corruption", () => {
  const s = director();
  e.aiApprove(s, "compute");
  for (const corrupt of [
    (x) => (x.ai.authority = 4),
    (x) => (x.ai.programmes[0].spent.money = 10),
    (x) => (x.ai.programmes[0].tasks[0].id = "unknown"),
    (x) => (x.ai.clock = 1),
    (x) => (x.ai.programmes[0].remaining.money = -1),
  ]) {
    const bad = structuredClone(s);
    corrupt(bad);
    assert.equal(e.decodeSave(bad).ok, false);
  }
  assert.ok(e.decodeSave(JSON.stringify(s)).ok);
});
test("planetary completion requires actual science, infrastructure, decisions and a sustained integration programme", () => {
  const s = director();
  assert.ok(e.aiPlan(s, "planetary").blocker);
  s.research = e.catalog.research.map((t) => t.id);
  Object.assign(s.owned, {
    data_centre: 4,
    quantum_lab: 2,
    energy_complex: 2,
    autonomous_fabricator: 3,
    robotic_logistics: 2,
    biological_institute: 1,
  });
  s.ai.stats.completed = 5;
  e.aiAuthority(s, 4);
  assert.ok(e.aiPlan(s, "planetary").blocker);
  e.choose(s, "approve", "project_mammal");
  assert.ok(e.planetaryRequirements(s).every(([, ok]) => ok));
  const p = e.aiApprove(s, "planetary");
  assert.ok(p);
  e.tick(s, 1799);
  assert.equal(s.ai.stats.planetary, false);
  e.tick(s, 1);
  assert.ok(s.ai.stats.planetary);
  assert.equal(p.status, "completed");
  assert.equal(e.era(s), 4);
  assert.equal(e.ascensionGain(s), 0);
  assert.ok(e.valid(s));
});
test("blocked offline reserves wake on the same whole-second boundary as interrupted play", () => {
  const a = director();
  e.aiApprove(a, "compute");
  a.corporate.reserve = a.money + e.rate(a) * 17.5;
  const b = structuredClone(a);
  e.tick(a, 90);
  for (let i = 0; i < 450; i++) e.tick(b, 0.2);
  assert.equal(a.owned.data_centre, 1);
  assert.deepEqual(a.owned, b.owned);
  near(a.money, b.money);
  near(a.ai.programmes[0].spent.money, b.ai.programmes[0].spent.money);
});
test("the first Directorate is manually constructible and luxuries are excluded from ordinary autopurchasing", () => {
  const s = ready();
  e.activateAI(s, "Mara", "warmth");
  assert.ok(e.buy(s, "intelligence_directorate"));
  s.research.push("executive_leisure");
  s.corporate.buildTarget = "autonomous_residence";
  e.automate(s);
  assert.equal(s.owned.autonomous_residence, 0);
});
test("budget authorisations use bounded exact integers and reject fractional or unsafe allocations", () => {
  const s = director();
  const before = s.money;
  assert.equal(e.aiApprove(s, "compute", { money: 0.1 }), false);
  assert.equal(e.aiApprove(s, "compute", { money: 1e16 }), false);
  assert.equal(s.money, before);
  const p = e.aiApprove(s, "compute");
  assert.equal(e.aiBudget(s, p.id, 0.5, 0), false);
  s.research.push("algorithmic_optimisation");
  assert.equal(e.aiPlan(s, "science").compute, 2);
});
test("manually satisfied objectives do not invent delegated work milestones or expenditure", () => {
  const s = director();
  const p = e.aiApprove(s, "compute");
  e.buy(s, "data_centre");
  e.tick(s, 1);
  assert.equal(p.status, "completed");
  assert.equal(s.ai.stats.completed, 0);
  assert.equal(p.spent.money, 0);
  assert.ok(p.receipts.every((r) => r.type === "satisfied"));
});
test("refunds remain recoverable at the wallet cap and cancelled funded research continues safely", () => {
  const s = director(),
    p = e.aiApprove(s, "science");
  e.tick(s, 15);
  const id = p.tasks[0].id;
  assert.ok(s.scientific.projects[id]);
  e.aiControl(s, p.id, "cancel");
  const spent = p.spent.science;
  e.tick(s, 900);
  assert.ok(s.research.includes(id));
  assert.equal(p.spent.science, spent);
  const q = e.aiApprove(s, "compute");
  s.money = s.total = e.catalog.economy.cap;
  e.aiControl(s, q.id, "cancel");
  assert.ok(q.remaining.money > 0);
  s.money = 1000;
  e.aiControl(s, q.id, "recover");
  assert.equal(q.remaining.money, 0);
  assert.ok(e.valid(s));
});
test("inactive or future-dated AI records cannot masquerade as a valid saved civilisation", () => {
  const s = director();
  const p = e.aiApprove(s, "compute");
  e.tick(s, 50);
  const future = structuredClone(s);
  future.ai.messages[0].time = future.played + 100;
  assert.equal(e.valid(future), false);
  const receipt = structuredClone(s);
  receipt.ai.programmes[0].receipts[0].time = receipt.played + 1;
  assert.equal(e.valid(receipt), false);
  const inactive = e.fresh();
  inactive.ai.authority = inactive.ai.unlocked = 4;
  assert.equal(e.valid(inactive), false);
  assert.equal(p.status, "completed");
});
test("standing mandates cannot receive Executive transfers or silently expand their fixed budget", () => {
  const s = director();
  s.ai.stats.completed = 5;
  s.research.push("executive_coordination", "standing_objectives");
  s.owned.data_centre = 2;
  e.aiAuthority(s, 4);
  const donor = e.aiApprove(s, "compute", {
    money: 100000000,
    shareBudget: true,
  });
  const p = e.aiApprove(s, "economy", {
    money: 1,
    standing: true,
    cycles: 2,
    shareBudget: true,
  });
  assert.equal(p.shareBudget, false);
  e.tick(s, 5);
  assert.equal(p.transferIn.money, 0);
  assert.equal(p.funded.money, 1);
  assert.equal(p.spent.money, 0);
  assert.equal(donor.transferOut.money, 0);
  assert.match(p.blocker, /Budget insufficient/);
  const forged = structuredClone(s);
  forged.ai.programmes[1].shareBudget = true;
  assert.equal(e.valid(forged), false);
});
test("R&D-sponsored construction still requires the Operations department to be running", () => {
  const s = director();
  s.research.push("biological_enhancement");
  const p = e.aiApprove(s, "biology");
  assert.ok(p);
  s.corporate.departments.operations.active = false;
  e.tick(s, 60);
  assert.equal(s.owned.biological_institute, 0);
  assert.match(p.blocker, /Operations department is paused/);
  assert.equal(e.compute(s).occupied, 0);
  s.corporate.departments.operations.active = true;
  e.tick(s, 45);
  assert.equal(s.owned.biological_institute, 1);
});
test("Executive coordination replaces legacy policy toggles for Autonomy without enabling ordinary spending", () => {
  const s = director();
  s.ai.stats.completed = 5;
  s.research.push("executive_coordination", "standing_objectives");
  s.owned.data_centre = 2;
  e.aiAuthority(s, 3);
  for (const id of Object.keys(s.policies)) s.policies[id] = false;
  assert.equal(e.autonomy(s).active, 100);
  const owned = structuredClone(s.owned);
  e.automate(s);
  assert.deepEqual(s.owned, owned);
  const p = e.aiApprove(s, "compute");
  e.tick(s, 45);
  assert.equal(p.status, "completed");
  s.corporate.departments.operations.active = false;
  assert.ok(e.autonomy(s).active < 90);
  s.corporate.departments.operations.active = true;
  e.aiAuthority(s, 0);
  assert.equal(e.autonomy(s).active, 0);
  assert.ok(Object.values(s.policies).every((value) => value === false));
});
