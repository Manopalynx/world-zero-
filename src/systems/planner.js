import { programmePlan } from "./interstellar.js";
import { cost, unitRate } from "./economy.js";
import { available } from "./progression.js";
import { eligible } from "./science.js";
import { autonomy } from "./organisation.js";
import { terminal, taskLocked } from "./intelligence-state.js";
export function computeTotal(s, c) {
  if (!s.ai.active) return 0;
  return (
    4 +
    c.buildings.reduce(
      (n, b) => n + (b.compute || 0) * (s.owned[b.id] || 0),
      0,
    ) +
    c.research
      .filter((t) => s.research.includes(t.id))
      .reduce((n, t) => n + (t.compute || 0), 0)
  );
}
export function computeDemand(s, t, c) {
  const discount = c.research
    .filter((t) => s.research.includes(t.id))
    .reduce((n, t) => n + (t.computeDiscount || 0), 0);
  return Math.max(1, t.compute - discount);
}
export function computeState(s, c) {
  const total = computeTotal(s, c),
    occupied = s.ai.programmes
      .filter((p) => p.status === "running")
      .reduce(
        (n, p) =>
          n +
          computeDemand(
            s,
            c.intelligence.programmes.find((t) => t.id === p.template),
            c,
          ),
        0,
      );
  return { total, occupied, available: Math.max(0, total - occupied) };
}
export function activationRequirements(s, c) {
  return [
    [
      "Intelligent Systems completed",
      s.research.includes("intelligent_systems"),
    ],
    ["Two corporate laboratories", s.owned.research_lab >= 2],
    ["Two communications networks", s.owned.communications >= 2],
    ["A robotics laboratory", s.owned.robotics_lab >= 1],
    ["R&D level 3", s.corporate.departments.research.level >= 3],
    [
      "Operations and Commerce level 2",
      s.corporate.departments.operations.level >= 2 &&
        s.corporate.departments.commerce.level >= 2,
    ],
    ["75% active Autonomy", autonomy(s, c).active >= 75],
  ];
}
export function planetaryRequirements(s, c) {
  return [
    [
      "Planetary Coordination, Resilient Systems and Standing Objectives",
      [
        "planetary_coordination",
        "resilient_systems",
        "standing_objectives",
      ].every((id) => s.research.includes(id)),
    ],
    [
      "Four data centres and two quantum laboratories",
      s.owned.data_centre >= 4 && s.owned.quantum_lab >= 2,
    ],
    [
      "Two clean energy complexes and three autonomous fabricators",
      s.owned.energy_complex >= 2 && s.owned.autonomous_fabricator >= 3,
    ],
    [
      "Two robotic logistics networks and a biological institute",
      s.owned.robotic_logistics >= 2 && s.owned.biological_institute >= 1,
    ],
    [
      "All three departments level 3",
      Object.values(s.corporate.departments).every((d) => d.level >= 3),
    ],
    ["At least 24 total Compute", computeTotal(s, c) >= 24],
    ["90% active Autonomy", autonomy(s, c).active >= 90],
    ["Executive authority selected", s.ai.authority >= 3],
    ["Five completed strategic programmes", s.ai.stats.completed >= 5],
    ["Project Mammal resolved by the chairman", !!s.events.project_mammal],
  ];
}
const build = (s, id, c) => ({
  type: "build",
  id,
  target: (s.owned[id] || 0) + 1,
  work: 45,
  money: cost(s, id, c),
  science: 0,
  label: c.buildings.find((b) => b.id === id).name,
});
const research = (t) => ({
  type: "research",
  id: t.id,
  target: 1,
  work: 15,
  money: 0,
  science: t.cost,
  label: t.name,
});
export function plan(s, id, c) {
  const def = c.intelligence.programmes.find((p) => p.id === id);
  if (!def) return null;
  const tasks = [];
  let blocker = "";
  const add = (id) => {
    const b = c.buildings.find((b) => b.id === id);
    if (
      b &&
      available(s, b, c) &&
      s.owned[id] < (b.limit ?? c.economy.buildingLimit) &&
      !taskLocked(s, "build", id)
    )
      tasks.push(build(s, id, c));
  };
  const investigation = (discipline) =>
    c.research
      .filter(
        (t) =>
          t.era === 4 &&
          t.project &&
          eligible(s, t, c) &&
          !s.scientific.projects[t.id] &&
          !taskLocked(s, "research", t.id) &&
          (!discipline || t.discipline === discipline),
      )
      .sort(
        (a, b) =>
          Number(b.discipline === s.scientific.priority) -
            Number(a.discipline === s.scientific.priority) || a.cost - b.cost,
      )[0];
  if (!s.ai.active) blocker = "Activate the intelligence first.";
  else if (def.requires && !s.research.includes(def.requires))
    blocker =
      "Requires " + c.research.find((t) => t.id === def.requires).name + ".";
  else if (
    (def.once &&
      s.ai.programmes.some(
        (p) => p.template === id && p.status === "completed",
      )) ||
    (id === "planetary" && s.ai.stats.planetary)
  )
    blocker = "This objective is already complete.";
  else if (s.ai.programmes.some((p) => p.template === id && !terminal(p)))
    blocker = "A programme for this objective is already authorised.";
  else if (
    id === "planetary" &&
    planetaryRequirements(s, c).some(([, met]) => !met)
  )
    blocker = "Complete the planetary readiness checklist first.";
  if (!blocker) {
    if (id.startsWith("stellar_")) {
      const proposal = programmePlan(s, id, c);
      tasks.push(...proposal.tasks);
      blocker = proposal.blocker;
    }
    if (id === "compute")
      add(
        !s.owned.intelligence_directorate
          ? "intelligence_directorate"
          : s.research.includes("quantum_architecture") &&
              s.owned.data_centre >= 3
            ? "quantum_lab"
            : "data_centre",
      );
    if (id === "economy") {
      const candidates = c.buildings
        .filter(
          (b) =>
            b.era >= 3 &&
            b.rate > 0 &&
            available(s, b, c) &&
            s.owned[b.id] < (b.limit ?? c.economy.buildingLimit) &&
            !taskLocked(s, "build", b.id),
        )
        .sort(
          (a, b) =>
            cost(s, a.id, c) / unitRate(s, a, c) -
            cost(s, b.id, c) / unitRate(s, b, c),
        );
      if (candidates[0]) add(candidates[0].id);
    }
    if (id === "science") {
      const t = investigation();
      if (t) tasks.push(research(t));
    }
    if (id === "infrastructure") {
      add("energy_complex");
      if (
        s.research.includes("autonomous_logistics") &&
        !s.owned.robotic_logistics
      )
        add("robotic_logistics");
    }
    if (id === "manufacturing") {
      add("autonomous_fabricator");
      if (
        s.research.includes("autonomous_logistics") &&
        !s.owned.robotic_logistics
      )
        add("robotic_logistics");
    }
    if (id === "biology") {
      add("biological_institute");
      const t = investigation("biology");
      if (t) tasks.push(research(t));
    }
    if (id === "leisure") add("autonomous_residence");
    if (id === "space_study")
      tasks.push({
        type: "integrate",
        id: "orbital_study",
        target: 1,
        work: 600,
        money: 2000000,
        science: 200000,
        label: "Document orbital infrastructure requirements",
      });
    if (id === "planetary")
      tasks.push({
        type: "integrate",
        id: "planetary_validation",
        target: 1,
        work: 1800,
        money: 8000000,
        science: 1000000,
        label: "Validate and hand over planetary operations",
      });
    if (!tasks.length)
      blocker =
        "No eligible unmet task. Existing authorisations and completed work are respected.";
  }
  const money = tasks.reduce((n, t) => n + t.money, 0),
    science = tasks.reduce((n, t) => n + t.science, 0);
  const duration = tasks.reduce(
    (n, t) =>
      n +
      t.work +
      (t.type === "stellar" ? t.duration || 0 : 0) +
      (t.type === "research"
        ? c.research.find((r) => r.id === t.id).project.work
        : 0),
    0,
  );
  return {
    id,
    def,
    tasks,
    blocker,
    compute: computeDemand(s, def, c),
    money: Math.ceil(money * 1.15),
    science,
    seconds: duration,
  };
}
export function recommendations(s, c) {
  return c.intelligence.programmes
    .map((t) => plan(s, t.id, c))
    .filter((p) => {
      if (p.id.startsWith("stellar_") && !s.stellar.departed) return false;
      const decision = s.ai.decisions[p.id];
      return (
        !decision ||
        (decision.status === "deferred" && decision.until <= s.played)
      );
    })
    .sort((a, b) => {
      const score = (p) =>
        p.blocker
          ? -100
          : (s.stellar.departed
              ? {
                  stellar_survey: s.stellar.stats.surveys < 8 ? 6 : 2,
                  stellar_investigate:
                    s.stellar.stats.investigations < 3 ? 7 : 3,
                  stellar_logistics: 8,
                  stellar_relay: 6,
                  stellar_develop: 4,
                  stellar_node: 4,
                  stellar_validation: 12,
                }[p.id] || 0
              : 0) +
            (p.id === "compute" &&
            (computeState(s, c).available < 3 ||
              s.ai.programmes.some((x) => x.blocker.startsWith("Compute")))
              ? 10
              : 0) +
            (p.id === "science"
              ? s.ai.observations.curiosity > 0
                ? 3
                : 1
              : 0) +
            (p.id === "leisure" &&
            (s.ai.purpose === "warmth" || s.ai.observations.luxury > 0)
              ? 2
              : 0) +
            (p.id === "economy" &&
            (s.ai.purpose === "wealth" || s.events.founding === "expansion")
              ? 3
              : 0) +
            (p.id === "biology" && s.events.founding === "prosperity" ? 3 : 0);
      return score(b) - score(a);
    });
}

export const reviewSignature = (s, id, c) => {
  const p = plan(s, id, c);
  return JSON.stringify(
    p
      ? {
          authority: s.ai.authority,
          tasks: p.tasks,
          compute: p.compute,
          blocker: p.blocker,
        }
      : null,
  );
};
