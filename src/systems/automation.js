import { taskLocked } from "./intelligence-state.js";
import { cost, unitRate, buy } from "./economy.js";
import { available } from "./progression.js";
import { canResearch, research } from "./research.js";
import { pendingEvents, choose } from "./story.js";
export const policyUnlocked = (s, p) =>
  !!p && (!p.requires || s.research.includes(p.requires));
export function automate(s, c) {
  const priority = c.priorities.find((p) => p.id === s.priority),
    org = s.corporate;
  for (const p of c.policies) {
    if (!s.policies[p.id] || !policyUnlocked(s, p)) continue;
    const department = c.corporate?.departments.find((d) => d.policy === p.id);
    if (
      department &&
      org.departments[department.id].level &&
      !org.departments[department.id].active
    )
      continue;
    if (p.action === "build") {
      const targeted =
        !!s.owned.robotics_lab &&
        org.departments.operations.level >= 2 &&
        org.buildTarget !== "balanced";
      const options = c.buildings
        .filter(
          (b) =>
            available(s, b, c) &&
            !taskLocked(s, "build", b.id) &&
            !b.comfort &&
            (s.owned[b.id] || 0) < (b.limit ?? c.economy.buildingLimit) &&
            (!targeted || b.id === org.buildTarget),
        )
        .sort((a, b) =>
          priority.construction === "efficient"
            ? cost(s, a.id, c) /
                Math.max(0.1, unitRate(s, a, c) + (a.knowledge || 0) * 25) -
              cost(s, b.id, c) /
                Math.max(0.1, unitRate(s, b, c) + (b.knowledge || 0) * 25)
            : cost(s, a.id, c) - cost(s, b.id, c),
        );
      // Reserves constrain automatic spending only. A chosen target can be saved for.
      if (options[0] && s.money - cost(s, options[0].id, c) >= org.reserve)
        buy(s, options[0].id, c, "department");
    }
    if (p.action === "research") {
      const mode =
        org.departments.research.level >= 2 ? org.researchPriority : "catalog";
      const options = c.research.filter(
        (t) =>
          !t.project &&
          !taskLocked(s, "research", t.id) &&
          canResearch(s, t, c) &&
          s.science - t.cost >= org.scienceReserve,
      );
      if (mode === "cheapest") options.sort((a, b) => a.cost - b.cost);
      if (mode === "corporate")
        options.sort((a, b) => b.era - a.era || a.cost - b.cost);
      if (s.scientific.priority !== "balanced")
        options.sort(
          (a, b) =>
            Number(b.discipline === s.scientific.priority) -
            Number(a.discipline === s.scientific.priority),
        );
      if (options[0]) research(s, options[0].id, c, "department");
    }
    if (p.action === "events")
      for (const event of pendingEvents(s, c)) {
        if (event.routine === false) continue;
        const choice = event.choices.find((x) =>
          x.tags?.includes(priority.choiceTag),
        );
        if (choice) choose(s, choice.id, event.id, c);
      }
  }
}
