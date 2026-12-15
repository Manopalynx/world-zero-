import assert from "node:assert/strict";
import { engine as e } from "../src/engine.js";
import { planetary } from "../tests/stellar-fixtures.js";
function run(step, identity) {
  const s = planetary();
  s.money = s.total = 5e8;
  s.science = 3e6;
  s.research = s.research.filter(
    (id) => e.catalog.research.find((t) => t.id === id).introduced !== 6,
  );
  for (const b of e.catalog.buildings.filter((b) => b.introduced === 6))
    s.owned[b.id] = 0;
  // The fixture's untouched initial galaxy has no production, routes or orders. Reset it for this from-planetary simulation.
  const clean = e.fresh(s.last);
  s.stellar = clean.stellar;
  let elapsed = 0,
    departureAt = null;
  const milestones = [];
  const funded = [];
  const programme = (id) => {
    const p = e.aiPlan(s, id);
    if (!p?.blocker) {
      const result = e.aiApprove(s, id);
      if (result) funded.push(result);
      return result;
    }
    return false;
  };
  const request = (q) => {
    const quote = e.stellarQuote(s, q);
    if (
      !quote.blocker &&
      s.money - quote.money >= s.corporate.reserve &&
      s.science - quote.science >= s.corporate.scienceReserve
    )
      return e.stellarIssue(s, q);
    return false;
  };
  while (elapsed < 12 * 3600 && !s.stellar.stats.complete) {
    // Explicit executive check-ins: fund only visible eligible projects, construction and programmes.
    for (const t of e.catalog.research.filter((t) => t.introduced === 6))
      if (e.canResearch(s, t)) e.research(s, t.id);
    for (const [id, target] of [
      ["orbital_yard", 1],
      ["orbital_foundry", 4],
      ["orbital_relay", 1],
    ])
      while (
        (s.owned[id] || 0) < target &&
        e.available(
          s,
          e.catalog.buildings.find((b) => b.id === id),
        ) &&
        s.money >= e.cost(s, id)
      )
        e.buy(s, id);
    if (s.stellar.initialised) {
      const x = s.stellar,
        ships = x.fleets.filter((f) => f.owner === "player"),
        inYard = x.orders.some(
          (o) => o.kind === "vessel" && o.status !== "complete",
        );
      if (!inYard) {
        const type =
          ships.filter((f) => f.type === "explorer").length < 2
            ? "explorer"
            : s.research.includes("extraterrestrial_habitation") &&
                ships.filter((f) => f.type === "colony").length < 3
              ? "colony"
              : s.research.includes("cargo_transport") &&
                  ships.filter((f) => f.type === "logistics").length < 2
                ? "logistics"
                : null;
        if (type) request({ kind: "vessel", system: "s0", vessel: type });
      }
      if (!x.departed && e.stellarReadiness(s).every(([, met]) => met)) {
        assert.ok(
          e.stellarDeparture(s, {
            identity,
            name: "Simulation " + identity,
            homeName: "Chalk Prime",
            title: "Chairman",
          }),
        );
        departureAt = elapsed;
      }
      if (x.departed) {
        const investigations =
          x.stats.investigations < 3 ? programme("stellar_investigate") : false;
        if (x.stats.surveys < 10) programme("stellar_survey");
        if (x.stats.colonies < 3) programme("stellar_colonise");
        const colonies = Object.entries(x.worlds).filter(([id]) => id !== "s0");
        for (const [index, [id, w]] of colonies.entries())
          if (w.stage === 1)
            request({
              kind: "develop",
              system: id,
              specialisation: ["industry", "science", "logistics"][index % 3],
            });
        programme("stellar_relay");
        programme("stellar_node");
        programme("stellar_develop");
        programme("stellar_logistics");
        for (const n of x.npcs)
          if (n.contacted && !n.contact) {
            e.stellarDiplomacy(s, n.id, "exchange");
            e.stellarDiplomacy(s, n.id, "nonaggression");
          }
        for (const [id, r] of Object.entries(x.systems))
          if (r.anomaly === "decision") e.stellarDecide(s, id, "preserve");
        if (e.stellarRequirements(s).every(([, met]) => met))
          programme("stellar_validation");
        for (const p of x.orders.filter((o) => o.status === "complete"))
          if (!milestones.includes(p.id)) milestones.push(p.id);
      }
    }
    e.tick(s, step);
    elapsed += step;
    assert.ok(e.valid(s), "Invalid simulation save at " + elapsed);
  }
  const x = s.stellar;
  const materialStock =
    Object.values(x.worlds)
      .filter((w) => w.owner === "player")
      .reduce((n, w) => n + w.materials, 0) +
    x.fleets
      .filter((f) => f.owner === "player")
      .reduce((n, f) => n + f.cargo, 0);
  assert.ok(
    Math.abs(
      materialStock +
        x.stats.materialConsumed -
        x.stats.materialProduced -
        x.stats.materialsGifted,
    ) < 1e-5,
  );
  if (!x.stats.complete) {
    console.log(e.stellarRequirements(s));
    console.log(
      s.ai.programmes
        .filter((p) => !["completed", "cancelled"].includes(p.status))
        .map((p) => [p.template, p.blocker, p.remaining]),
    );
    throw Error("Simulation did not achieve sovereignty");
  }
  return {
    style: step === 30 ? "active check-ins" : "ten-minute idle check-ins",
    identity,
    departureMinutes: departureAt / 60,
    sovereigntyMinutes: elapsed / 60,
    surveys: x.stats.surveys,
    colonies: x.stats.colonies,
    deliveries: x.stats.deliveries,
    programmes: x.stats.programmes,
    materialsProduced: Math.round(x.stats.materialProduced),
    finalResources: Math.round(s.money),
    knowledge: Math.round(s.science),
  };
}
const result = [run(30, "federation"), run(600, "commonwealth")];
console.table(result);
console.log(
  "Representatives start at completed planetary civilisation. Scripted check-ins explicitly authorise each action; the interval between them uses the same deterministic engine as offline play.",
);
