import { engine as e } from "../src/engine.js";
export function planetary({ completeScience = false } = {}) {
  const s = e.fresh(100000);
  s.money = s.total = 1e10;
  s.science = 1e9;
  s.research = e.catalog.research
    .filter((t) => completeScience || t.era <= 4)
    .map((t) => t.id);
  Object.assign(s.owned, {
    chalk_hq: 1,
    research_lab: 4,
    communications: 3,
    robotics_lab: 1,
    automated_factory: 2,
    intelligence_directorate: 1,
    data_centre: 4,
    quantum_lab: 2,
    energy_complex: 2,
    autonomous_fabricator: 3,
    biological_institute: 1,
    robotic_logistics: 2,
    orbital_yard: 1,
    orbital_foundry: 2,
    orbital_relay: 1,
  });
  for (const d of Object.values(s.corporate.departments)) d.level = 3;
  for (const key in s.policies) s.policies[key] = true;
  s.events.soup = "share";
  s.events.founding = "innovation";
  s.events.project_mammal = "garlic";
  e.activateAI(s, "Mara", "warmth");
  s.ai.stats.completed = 5;
  s.ai.stats.planetary = true;
  e.aiAuthority(s, 4);
  e.stellarInitialise(s);
  s.scientific.seenEras = e.catalog.eras.slice(0, 5).map((v) => v.id);
  return s;
}
export function depart(s = planetary({ completeScience: true })) {
  const w = s.stellar.worlds.s0;
  w.materials += 10000;
  s.stellar.stats.materialProduced += 10000;
  const o = e.stellarIssue(s, {
    kind: "vessel",
    vessel: "explorer",
    system: "s0",
  });
  if (!o) throw Error("Vessel issue failed");
  e.tick(s, 120);
  if (
    !e.stellarDeparture(s, {
      identity: "federation",
      homeName: "Chalk Prime",
      name: "The Warm Federation",
      title: "Chairman",
    })
  )
    throw Error("Departure failed");
  e.tick(s, 600);
  return s;
}
