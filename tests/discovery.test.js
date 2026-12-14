import test from "node:test";
import assert from "node:assert/strict";
import { engine as e, createEngine } from "../src/engine.js";
import { CATALOG } from "../src/content.js";
const laboratory = () => {
  const s = e.fresh(100000);
  s.money = s.total = 1e8;
  s.science = 1e8;
  s.owned.chalk_hq = 1;
  s.owned.research_lab = 2;
  s.corporate.departments.research = { level: 2, active: true };
  s.research = CATALOG.research.filter((t) => !t.project).map((t) => t.id);
  s.scientific.seenEras = ["primitive", "agriculture", "industry", "corporate"];
  return s;
};
test("five disciplines and 24 new discoveries preserve all nine previous IDs and prices", () => {
  assert.equal(CATALOG.disciplines.length, 5);
  assert.equal(CATALOG.research.filter((t) => t.era <= 3).length, 33);
  for (const [id, cost] of [
    ["tools", 5],
    ["embers", 15],
    ["crops", 45],
    ["delegation", 80],
    ["steam", 180],
    ["systems", 300],
    ["corporate_charter", 80000],
    ["departmental_workflows", 250000],
    ["robotic_delegation", 650000],
  ])
    assert.equal(CATALOG.research.find((t) => t.id === id).cost, cost);
  assert.ok(CATALOG.research.filter((t) => t.project).length >= 8);
});
test("cross-disciplinary prerequisites and laboratory/department gates are enforced", () => {
  const s = laboratory();
  const materials = CATALOG.research.find((t) => t.id === "materials_science");
  s.research = s.research.filter((id) => id !== "thermodynamics");
  assert.equal(e.research(s, materials.id), false);
  s.research.push("thermodynamics");
  s.owned.research_lab = 0;
  assert.equal(e.research(s, materials.id), false);
  s.owned.research_lab = 1;
  s.corporate.departments.research.level = 0;
  assert.equal(e.research(s, materials.id), false);
  s.corporate.departments.research.level = 1;
  assert.ok(e.research(s, materials.id));
  assert.equal(s.research.includes(materials.id), false);
});
test("authorisation pays once and a completed project cannot be rewarded twice", () => {
  const s = laboratory(),
    before = s.science;
  assert.ok(e.research(s, "materials_science"));
  assert.equal(before - s.science, 120000);
  assert.equal(e.research(s, "materials_science"), false);
  const report = e.tick(s, 1000);
  assert.deepEqual(report.completed, ["materials_science"]);
  assert.equal(s.research.filter((id) => id === "materials_science").length, 1);
  assert.equal(e.research(s, "materials_science"), false);
  assert.deepEqual(e.tick(s, 100).completed, []);
  assert.equal(
    s.chronicle.filter((x) => x.id === "0:discovery:materials_science").length,
    1,
  );
});
test("capacity and pause/resume respect reservations; paused R&D halts projects", () => {
  const s = laboratory();
  assert.equal(e.capacity(s), 3);
  e.research(s, "materials_science");
  e.research(s, "genomics");
  assert.ok(e.configureProject(s, "materials_science", 2, false));
  assert.equal(e.configureProject(s, "genomics", 2, false), false);
  assert.ok(e.configureProject(s, "materials_science", 2, true));
  assert.equal(e.assigned(s), 1);
  e.tick(s, 20);
  assert.equal(s.scientific.projects.materials_science.progress, 0);
  assert.ok(s.scientific.projects.genomics.progress > 0);
  s.corporate.departments.research.active = false;
  const before = structuredClone(s.scientific.projects);
  e.tick(s, 20);
  assert.deepEqual(s.scientific.projects, before);
});
test("focus reallocates existing effort rather than inventing laboratory capacity", () => {
  const s = laboratory();
  e.research(s, "materials_science");
  e.research(s, "genomics");
  const balanced = e.projectRates(s);
  s.scientific.priority = "biology";
  const focused = e.projectRates(s);
  assert.ok(focused.genomics > balanced.genomics);
  assert.ok(focused.materials_science < balanced.materials_science);
  assert.ok(
    Math.abs(
      Object.values(balanced).reduce((a, b) => a + b) -
        Object.values(focused).reduce((a, b) => a + b),
    ) < 1e-9,
  );
});
test("online split ticks and one offline interval produce the same project and economic state", () => {
  const a = laboratory();
  a.owned.automated_factory = 1;
  e.research(a, "materials_science");
  e.research(a, "genomics");
  const b = structuredClone(a);
  e.tick(a, 500);
  for (let i = 0; i < 500; i++) e.tick(b, 1);
  assert.deepEqual(a.research, b.research);
  assert.deepEqual(a.scientific.projects, b.scientific.projects);
  for (const field of ["money", "science", "total", "played"])
    assert.ok(Math.abs(a[field] - b[field]) < 0.001, field + " differs");
  const events = a.chronicle.filter(
    (x) => x.kind === "discovery" && x.subject === "materials_science",
  );
  assert.equal(events.length, 1);
  assert.ok(events[0].elapsed < 500);
});
test("offline completes only previously funded projects with no extra spending or new projects", () => {
  const s = laboratory();
  s.policies.research = true;
  e.research(s, "materials_science");
  const department = structuredClone(s.corporate),
    before = s.science;
  const report = e.offline(s, s.last + 24 * 3600 * 1000);
  assert.equal(report.seconds, 28800);
  assert.ok(s.research.includes("materials_science"));
  assert.equal(s.research.includes("advanced_computing"), false);
  assert.equal(s.scientific.projects.advanced_computing, undefined);
  assert.deepEqual(s.corporate, department);
  assert.ok(s.science >= before);
  assert.deepEqual(report.completed, ["materials_science"]);
  const saved = e.decodeSave(JSON.stringify(s)).state;
  assert.deepEqual(e.offline(saved, saved.last).completed, []);
});
test("automatic research never funds timed projects", () => {
  const s = laboratory();
  s.policies.research = true;
  e.automate(s);
  assert.deepEqual(s.scientific.projects, {});
  assert.ok(!s.research.includes("materials_science"));
});
test("funded projects survive a versioned export with exact progress, allocation and payment", () => {
  const s = laboratory();
  e.research(s, "materials_science");
  e.configureProject(s, "materials_science", 2, false);
  e.tick(s, 20);
  const restored = e.decodeSave(JSON.stringify(s));
  assert.ok(restored.ok);
  assert.deepEqual(restored.state.scientific, s.scientific);
  assert.deepEqual(restored.state.chronicle, s.chronicle);
  for (const change of [
    (x) => (x.scientific.projects.materials_science.allocation = 7),
    (x) => (x.scientific.projects.materials_science.progress = -1),
    (x) => (x.scientific.projects.materials_science.paid = Infinity),
    (x) => (x.scientific.priority = "unknown"),
  ]) {
    const bad = structuredClone(s);
    change(bad);
    assert.equal(e.valid(bad), false);
  }
});
test("breakthroughs become pending after scientific milestones, never auto-decide or enable Intelligence", () => {
  const s = laboratory();
  s.policies.events = true;
  e.research(s, "scientific_method");
  e.tick(s, 1000);
  assert.ok(
    e.pendingEvents(s).some((x) => x.id === "experimental_breakthrough"),
  );
  e.automate(s);
  assert.equal(s.events.experimental_breakthrough, undefined);
  assert.ok(e.choose(s, "replication", "experimental_breakthrough"));
  assert.ok(s.chronicle.some((x) => x.subject === "experimental_breakthrough"));
  s.research.push("intelligent_systems");
  s.total = 1e40;
  assert.equal(e.era(s), 3);
  assert.equal(e.ascend(s), false);
});
test("comfort is personal investment and never changes wealth production, knowledge or autonomy", () => {
  const s = laboratory();
  const rate = e.rate(s),
    knowledge = e.knowledgeRate(s),
    auto = e.autonomy(s);
  assert.equal(e.comfort(s), 0);
  assert.ok(e.buyCosmetic(s, "velvet_robe"));
  assert.equal(e.comfort(s), 10);
  assert.equal(e.buyCosmetic(s, "velvet_robe"), false);
  assert.equal(e.rate(s), rate);
  assert.equal(e.knowledgeRate(s), knowledge);
  assert.deepEqual(e.autonomy(s), auto);
  s.corporate.residence = 2;
  assert.equal(e.comfort(s), 70);
  assert.ok(e.equipCosmetic(s, "velvet_robe"));
  assert.ok(e.valid(s));
});
test("pattern activity rewards reasoning once, gives feedback on errors and persists unfinished work", () => {
  const s = laboratory();
  e.startActivity(s, "patterns");
  const q = e.activityQuestion(s);
  assert.equal(e.activityMove(s, (q.correct + 1) % 3), false);
  assert.equal(s.activities.active.step, 0);
  e.activityMove(s, q.correct);
  const restored = e.decodeSave(JSON.stringify(s)).state;
  assert.equal(restored.activities.active.step, 1);
  const before = restored.science;
  for (let i = 0; i < 2; i++)
    e.activityMove(restored, e.activityQuestion(restored).correct);
  assert.equal(restored.activities.records.patterns.completed, 1);
  assert.ok(restored.science > before);
  const once = restored.science;
  assert.equal(e.activityMove(restored, 0), false);
  assert.equal(restored.science, once);
  assert.equal(e.startActivity(restored, "patterns"), false);
});
test("circuit training is always solvable, safe for production and not a tapping race", () => {
  const masks = [35, 7, 14, 28, 56, 49];
  for (let variant = 0; variant < 6; variant++) {
    const s = laboratory();
    s.activities.records.circuits = { completed: variant, last: 0 };
    s.played = 1000;
    assert.ok(e.startActivity(s, "circuits"));
    const start = s.activities.active.lamps;
    let solution;
    for (let presses = 0; presses < 64; presses++) {
      let state = start;
      for (let i = 0; i < 6; i++) if ((presses >> i) & 1) state ^= masks[i];
      if (state === 63) {
        solution = presses;
        break;
      }
    }
    assert.notEqual(solution, undefined);
    const production = e.rate(s);
    for (let i = 0; i < 6; i++) if ((solution >> i) & 1) e.activityMove(s, i);
    assert.equal(s.activities.active, null);
    assert.equal(s.activities.records.circuits.completed, variant + 1);
    assert.equal(e.rate(s), production);
  }
});
test("migration recovers known facts without dates or unseen transitions, while preserving investments", () => {
  const old = laboratory();
  old.research = CATALOG.research.slice(0, 9).map((t) => t.id);
  old.version = 4;
  old.contentVersion = 2;
  delete old.scientific;
  delete old.chairman;
  delete old.activities;
  delete old.chronicle;
  old.corporate.residence = 1;
  old.events.soup = "mine";
  old.events.founding = "innovation";
  old.corporate.proposals.central_lab = { status: "approved", until: 0 };
  const r = e.decodeSave(old);
  assert.ok(r.ok);
  assert.equal(r.state.version, 6);
  assert.equal(r.state.events.soup, "mine");
  assert.equal(r.state.corporate.residence, 1);
  assert.equal(r.state.corporate.proposals.central_lab.status, "approved");
  assert.deepEqual(r.state.scientific.seenEras, [
    "primitive",
    "agriculture",
    "industry",
    "corporate",
  ]);
  assert.ok(r.state.chronicle.length);
  assert.ok(r.state.chronicle.every((x) => x.elapsed === null && x.migrated));
  assert.ok(!r.state.research.includes("machine_learning"));
});
test("chronicle is factual, unique, exportable and records precise elapsed era boundaries", () => {
  const s = e.fresh(100000);
  s.owned.fire = 2;
  e.tick(s, 2000);
  const era = s.chronicle.find(
    (x) => x.kind === "era" && x.subject === "agriculture",
  );
  assert.equal(era.elapsed, 1500);
  e.syncChronicle(s);
  e.syncChronicle(s);
  assert.equal(new Set(s.chronicle.map((x) => x.id)).size, s.chronicle.length);
  assert.match(e.exportChronicle(s), /Agricultural Revolution/);
  assert.match(e.exportChronicle(s), /1500 seconds/);
});
test("cross-disciplinary cycles are rejected and offline reports honour stock caps", () => {
  const c = structuredClone(CATALOG);
  c.research.find((t) => t.id === "tools").prerequisites = [
    "intelligent_systems",
  ];
  assert.throws(() => createEngine(c));
  const s = laboratory();
  s.money = s.total = s.science = CATALOG.economy.cap;
  s.owned.fire = 1;
  const report = e.tick(s, 100);
  assert.equal(report.reward, 0);
  assert.equal(report.research, 0);
  assert.equal(report.knowledge, 0);
  e.startActivity(s, "patterns");
  for (let i = 0; i < 3; i++) e.activityMove(s, e.activityQuestion(s).correct);
  assert.match(s.activities.feedback, /\+0 knowledge/);
});
test("migration does not manufacture newly reached autonomy milestones from existing delegation", () => {
  const old = laboratory();
  old.research = CATALOG.research.slice(0, 9).map((t) => t.id);
  for (const id of Object.keys(old.policies)) old.policies[id] = true;
  old.version = 4;
  old.contentVersion = 2;
  for (const key of ["scientific", "chairman", "activities", "chronicle"])
    delete old[key];
  const migrated = e.decodeSave(old);
  assert.ok(migrated.ok);
  assert.ok(migrated.state.scientific.autonomyBaseline >= 30);
  e.tick(migrated.state, 1);
  assert.ok(
    migrated.state.chronicle.every((entry) => entry.kind !== "autonomy"),
  );
});
test("a fractional era boundary never discards the remainder of an offline interval", () => {
  const s = e.fresh(100000);
  s.money = s.total = 1500 - 1e-10;
  s.owned.fire = 1;
  const expected = s.money + 30;
  const report = e.offline(s, 160000);
  assert.equal(e.era(s), 1);
  assert.ok(Math.abs(s.money - expected) < 1e-8);
  assert.ok(Math.abs(s.played - 60) < 1e-8);
  assert.ok(Math.abs(report.reward - 30) < 1e-8);
});
