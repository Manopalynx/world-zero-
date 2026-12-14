import { engine as e } from "../src/engine.js";
import { writeFile } from "node:fs/promises";
const results = [];
for (const interval of [1, 60, 1800]) {
  const s = e.fresh(100000);
  s.money = 30000000;
  s.total = 100000000;
  s.science = 3000000;
  s.research = e.catalog.research.filter((t) => t.era < 4).map((t) => t.id);
  Object.assign(s.owned, {
    fire: 5,
    forager: 5,
    farm: 5,
    village: 3,
    workshop: 3,
    factory: 3,
    grid: 2,
    chalk_hq: 1,
    automated_factory: 1,
    research_lab: 1,
    communications: 1,
    robotics_lab: 1,
  });
  for (const d of Object.values(s.corporate.departments)) d.level = 2;
  for (const key of Object.keys(s.policies)) s.policies[key] = true;
  s.events.soup = "share";
  s.events.founding = "innovation";
  s.corporate.reserve = 500000;
  s.corporate.scienceReserve = 50000;
  let time = 0;
  const timeline = {};
  for (let visit = 0; visit < 20000 && time < 172800; visit++) {
    if (visit) {
      e.offline(s, s.last + interval * 1000);
      time += interval;
    }
    if (!s.ai.active) {
      for (const [id, target] of [
        ["research_lab", 2],
        ["communications", 2],
      ])
        if (s.owned[id] < target) e.buy(s, id);
      if (s.corporate.departments.research.level < 3) e.develop(s, "research");
      if (e.aiRequirements(s).every(([, ok]) => ok)) {
        e.activateAI(s, "Mara", "labour");
        timeline.activation = time;
      } else continue;
    }
    if (!s.owned.intelligence_directorate) e.buy(s, "intelligence_directorate");
    for (const d of ["operations", "commerce"])
      if (s.corporate.departments[d].level < 3) e.develop(s, d);
    for (const t of e.catalog.research.filter((t) => t.era === 4))
      if (
        e.canResearch(s, t) &&
        s.science - t.cost >= s.corporate.scienceReserve
      )
        e.research(s, t.id);
    // An explicit visit can redistribute free laboratory capacity. Nothing does so between visits.
    for (const [id, p] of Object.entries(s.scientific.projects)) {
      const spare = e.capacity(s) - e.assigned(s);
      if (spare > 0) e.configureProject(s, id, p.allocation + spare, false);
    }
    e.aiRefresh(s);
    e.aiAuthority(s, s.ai.unlocked);
    for (const [level, name] of [
      [1, "assistant"],
      [2, "director"],
      [3, "executive"],
      [4, "administrator"],
    ])
      if (s.ai.unlocked >= level && timeline[name] === undefined)
        timeline[name] = time;
    const locked = new Set(
      s.ai.programmes
        .filter((p) => !["completed", "cancelled"].includes(p.status))
        .flatMap((p) => p.tasks.slice(p.index).map((t) => t.type + ":" + t.id)),
    );
    for (const [id, target] of [
      ["data_centre", 4],
      ["energy_complex", 2],
      ["autonomous_fabricator", 3],
      ["biological_institute", 1],
      ["robotic_logistics", 2],
      ["quantum_lab", 2],
    ])
      if (
        s.owned[id] < target &&
        !locked.has("build:" + id) &&
        s.money - e.cost(s, id) >= s.corporate.reserve
      )
        e.buy(s, id);
    if (
      s.research.includes("biological_enhancement") &&
      !s.events.project_mammal
    )
      e.choose(s, "garlic", "project_mammal");
    const live = s.ai.programmes.filter(
      (p) => !["completed", "cancelled"].includes(p.status),
    );
    if (s.ai.authority >= 2 && s.ai.stats.completed < 5 && live.length < 3) {
      for (const id of [
        "compute",
        "manufacturing",
        "infrastructure",
        "economy",
      ]) {
        const p = e.aiPlan(s, id);
        if (!p.blocker && e.aiApprove(s, id)) {
          break;
        }
      }
    }
    if (
      s.research.includes("planetary_coordination") &&
      timeline.planetaryScience === undefined
    )
      timeline.planetaryScience = time;
    if (
      e.planetaryRequirements(s).every(([, ok]) => ok) &&
      timeline.integrationAuthorised === undefined
    ) {
      const p = e.aiApprove(s, "planetary");
      if (p) timeline.integrationAuthorised = time;
    }
    if (s.ai.stats.planetary) {
      timeline.planetaryCompleted = time;
      break;
    }
  }
  if (!s.ai.stats.planetary)
    throw Error("Benchmark did not complete: " + interval);
  results.push({
    visitIntervalSeconds: interval,
    timeline,
    scientificDiscoveries: s.research.length,
    delegatedProgrammes: s.ai.stats.completed,
    compute: e.compute(s),
    resourceRate: Math.round(e.rate(s)),
    knowledgeRate: Math.round(e.knowledgeRate(s)),
    budgetExpenditure: s.ai.programmes.reduce((n, p) => n + p.spent.money, 0),
    finalEra: e.catalog.eras[e.era(s)].id,
    valid: e.valid(s),
  });
}
const report = {
  assumptions: [
    "Starts from a post-Commission-003 civilisation: Intelligent Systems complete, 30m available resources, 3m knowledge, corporate infrastructure and level-2 departments. No wealth-only Intelligence unlock.",
    "Isolated new-mechanics comparison: no optional challenge rewards, luxuries or ordinary departmental auto-purchases. Existing policy toggles provide readiness; passive departmental production remains. This does not predict an optimal whole-game strategy.",
    "At visits the manager explicitly buys readiness/infrastructure, funds eligible science, allocates spare lab capacity, raises authority and approves up to three programmes until five have actually performed delegated work. Reserved task targets are left for the AI. No manual decisions or purchases between visits.",
    "The half-hour scenario uses the same eight-hour-capped offline executor. Standing mandates are tested separately; no infinite replenishment or speculative offline decisions are assumed.",
  ],
  results,
};
console.log(JSON.stringify(report, null, 2));
if (process.argv.includes("--write"))
  await writeFile(
    "docs/commission-004-simulation.json",
    JSON.stringify(report, null, 2) + "\n",
  );
