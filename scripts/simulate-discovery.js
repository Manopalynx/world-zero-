import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { engine as e } from "../src/engine.js";
const economy = JSON.parse(
  execFileSync(process.execPath, ["scripts/simulate.js"], { encoding: "utf8" }),
);
const baseline = JSON.parse(
  await readFile("docs/commission-002-simulation.json", "utf8"),
);
const comparison = economy.map((run, i) => ({
  mode: run.mode,
  philosophy: run.philosophy,
  corporateSeconds: run.seconds.corporate,
  previousCorporateSeconds: baseline[i].seconds.corporate,
  residenceSeconds: run.seconds.residence,
  previousResidenceSeconds: baseline[i].seconds.residence,
}));
const science = [];
for (const labs of [1, 3, 6])
  for (const visit of [1, 60, 28800]) {
    const s = e.fresh(100000);
    s.money = s.total = 1e8;
    s.science = 1e7;
    s.research = e.catalog.research.filter((t) => !t.project).map((t) => t.id);
    s.owned.chalk_hq = s.owned.communications = s.owned.robotics_lab = 1;
    s.owned.research_lab = labs;
    for (const dept of Object.values(s.corporate.departments)) {
      dept.level = 2;
      dept.active = true;
    }
    for (const id of Object.keys(s.policies)) s.policies[id] = true;
    // All knowledge is provided up front: isolate the capacity/prerequisite schedule, not a new economic strategy.
    let elapsed = 0;
    const completions = {};
    let authorised = 0;
    const initialCapacity = e.capacity(s);
    for (
      let i = 0;
      i < 20000 && !s.research.includes("intelligent_systems");
      i++
    ) {
      for (const t of e.catalog.research.filter((t) => t.project))
        if (e.canResearch(s, t)) {
          e.research(s, t.id);
          authorised++;
        }
      for (const [id, project] of Object.entries(s.scientific.projects)) {
        const free = e.capacity(s) - e.assigned(s);
        if (free > 0)
          e.configureProject(s, id, project.allocation + free, false);
      }
      const checkpoint = s.last + visit * 1000;
      const result = e.offline(s, checkpoint);
      elapsed += visit;
      for (const id of result.completed)
        completions[id] = s.chronicle.find(
          (x) => x.kind === "discovery" && x.subject === id,
        ).elapsed;
    }
    science.push({
      laboratories: labs,
      initialCapacity,
      visitIntervalSeconds: visit,
      elapsedAtReturn: elapsed,
      projectsExplicitlyAuthorised: authorised,
      completedAtCreditedSeconds: completions,
      unlockedEra: e.catalog.eras[e.era(s)].id,
    });
  }
const report = {
  assumptions: [
    "Economic benchmark uses the same three reinvestment strategies as Commission 002, plus optional new practical discoveries and explicit project authorisations.",
    "Scientific benchmark starts after industrial discovery and corporate organisation, with 10m knowledge and no purchases or project initiation between visits. Each visit explicitly authorises eligible projects and assigns spare capacity to the first funded project. R&D level 2 means initial capacity is laboratories + 1, capped at 6.",
    "Eight-hour-return schedules deliberately strand unused capacity until the next visit. Completion time is the exact credited time; player sees results on returning. This is not a simulated optimal strategy.",
  ],
  economy,
  comparison,
  science,
};
console.log(JSON.stringify(report, null, 2));
if (process.argv.includes("--write"))
  await writeFile(
    "docs/commission-003-simulation.json",
    JSON.stringify(report, null, 2) + "\n",
  );
