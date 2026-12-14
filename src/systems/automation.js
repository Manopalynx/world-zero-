import { cost, unitRate, buy } from "./economy.js";
import { available } from "./progression.js";
import { canResearch, research } from "./research.js";
import { pendingEvents, choose } from "./story.js";
export const policyUnlocked = (s, p) =>
  !!p && (!p.requires || s.research.includes(p.requires));
export function automate(s, c) {
  const priority = c.priorities.find((p) => p.id === s.priority);
  for (const p of c.policies) {
    if (!s.policies[p.id] || !policyUnlocked(s, p)) continue;
    if (p.action === "build") {
      const options = c.buildings
        .filter(
          (b) =>
            available(s, b, c) &&
            (s.owned[b.id] || 0) < c.economy.buildingLimit,
        )
        .sort((a, b) =>
          priority.construction === "efficient"
            ? cost(s, a.id, c) / unitRate(s, a, c) -
              cost(s, b.id, c) / unitRate(s, b, c)
            : cost(s, a.id, c) - cost(s, b.id, c),
        );
      if (options[0]) buy(s, options[0].id, c);
    }
    if (p.action === "research") {
      const t = c.research.find((t) => canResearch(s, t, c));
      if (t) research(s, t.id, c);
    }
    if (p.action === "events")
      for (const event of pendingEvents(s, c)) {
        const choice = event.choices.find((x) =>
          x.tags?.includes(priority.choiceTag),
        );
        if (choice) choose(s, choice.id, event.id, c);
      }
  }
}
