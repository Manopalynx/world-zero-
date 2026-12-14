import { engine as e } from "../src/engine.js";
import { writeFile } from "node:fs/promises";
const results = [];
for (const mode of ["active", "managed-idle", "returning-idle"])
  for (const philosophy of ["expansion", "innovation", "prosperity"]) {
    const s = e.fresh(100000);
    let timeline = {},
      now = 100000;
    for (let t = 0; t < 14400; t++) {
      now += 1000;
      e.tick(s, 1);
      if (mode === "returning-idle" && t % 60 !== 0) continue;
      e.executiveTick(s, 1);
      if (mode === "active") for (let i = 0; i < 2; i++) e.gather(s);
      // Idle route receives only the seed 15 manual gathers, then reinvests.
      if (mode !== "active" && t === 0)
        for (let i = 0; i < 15; i++) e.gather(s);
      for (const tech of e.catalog.research)
        if (e.canResearch(s, tech)) e.research(s, tech.id);
      for (const p of e.catalog.policies)
        if (e.policyUnlocked(s, p.id)) s.policies[p.id] = true;
      if (!s.events.soup && s.total >= 400) e.choose(s, "share", "soup");
      if (e.era(s) >= 3 && !timeline.corporate) timeline.corporate = t;
      if (e.era(s) >= 3 && !s.owned.chalk_hq && e.buy(s, "chalk_hq"))
        timeline.headquarters = t;
      if (s.owned.chalk_hq) {
        e.choose(s, philosophy, "founding");
        for (const id of [
          "research_lab",
          "communications",
          "automated_factory",
          "robotics_lab",
        ])
          if (!s.owned[id] && e.buy(s, id)) timeline[id] = t;
        for (const d of e.catalog.corporate.departments)
          if (e.canDevelop(s, d.id)) e.develop(s, d.id);
        if (!timeline.autonomy60 && e.autonomy(s).active >= 60)
          timeline.autonomy60 = t;
        if (!timeline.residence && e.upgradeResidence(s))
          timeline.residence = t;
      }
      // Reinvest only when it will not starve a scheduled corporate goal.
      const savingForCorporate =
        e.era(s) >= 3 &&
        (!s.owned.chalk_hq ||
          !s.owned.research_lab ||
          !s.owned.communications ||
          !s.owned.automated_factory ||
          !s.owned.robotics_lab ||
          s.corporate.residence < 1);
      if (!savingForCorporate) {
        const options = e.catalog.buildings
          .filter(
            (b) => e.available(s, b) && s.owned[b.id] < (b.limit ?? 10000),
          )
          .sort(
            (a, b) =>
              e.cost(s, a.id) /
                Math.max(0.1, e.unitRate(s, a) + (a.knowledge || 0) * 25) -
              e.cost(s, b.id) /
                Math.max(0.1, e.unitRate(s, b) + (b.knowledge || 0) * 25),
          );
        if (options[0]) e.buy(s, options[0].id);
      }
      if (
        timeline.residence &&
        s.owned.robotics_lab &&
        e.autonomy(s).active >= 90
      )
        break;
    }
    results.push({
      mode,
      philosophy,
      seconds: timeline,
      resourceRate: Math.round(e.rate(s)),
      knowledgeRate: Math.round(e.knowledgeRate(s)),
      autonomy: e.autonomy(s).active,
    });
  }
console.log(JSON.stringify(results, null, 2));
if (process.argv.includes("--write"))
  await writeFile(
    "docs/commission-002-simulation.json",
    JSON.stringify(results, null, 2) + "\n",
  );
