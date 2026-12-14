import assert from "node:assert/strict";
import { engine as e } from "../src/engine.js";
const rows = [];
for (const index of [0, 1, 2, 3, 4]) {
  const s = e.fresh(1000);
  s.total = s.money = [1000, 20000, 900000, 1e8, 1e9][index];
  s.science = 1e8;
  s.research = e.catalog.research
    .filter((t) => t.era <= Math.min(3, index))
    .map((t) => t.id);
  if (index >= 1) s.owned.fire = 10;
  if (index >= 2) s.owned.farm = 5;
  if (index >= 3) {
    s.owned.factory = 5;
    s.owned.grid = 1;
  }
  if (index === 4) {
    s.owned.chalk_hq = 1;
    s.owned.research_lab = 2;
    s.owned.communications = 2;
    s.owned.robotics_lab = 1;
    for (const d of Object.values(s.corporate.departments)) d.level = 3;
    for (const k in s.policies) s.policies[k] = true;
    assert.ok(e.activateAI(s, "Mara", "warmth"));
    s.owned.intelligence_directorate = 1;
    s.owned.automated_factory = 2;
  }
  s.corporate.reserve = s.money * 0.1;
  const id = ["fire", "farm", "factory", "chalk_hq", "data_centre"][index],
    individual = structuredClone(s),
    q = e.quote(s, id, "10");
  assert.ok(q.count > 0);
  assert.ok(e.buyMany(s, id, "10"));
  for (let i = 0; i < q.count; i++) assert.ok(e.buy(individual, id));
  assert.equal(s.money, individual.money);
  assert.equal(e.rate(s), e.rate(individual));
  const active = structuredClone(s),
    idle = structuredClone(s),
    start = s.money;
  for (let i = 0; i < 480; i++) e.tick(active, 60);
  const r = e.offline(idle, idle.last + 12 * 3600 * 1000);
  assert.equal(r.seconds, 28800);
  assert.ok(
    Math.abs(active.money - idle.money) < Math.max(1e-6, idle.money * 1e-10),
  );
  const decor = e.catalog.experience.decor.filter((d) => d.era === index)[0],
    before = e.rate(s),
    funds = s.money;
  const bought = e.buyDecor(s, decor.id);
  assert.equal(e.rate(s), before);
  rows.push({
    era: e.catalog.eras[index].short,
    quantity: q.count,
    infrastructure: id,
    spent: q.spent,
    rate: e.rate(s),
    eightHourResources: idle.money - start,
    luxury: decor.id,
    luxuryAffordable: bought,
    luxuryShareOfWallet: bought
      ? ((funds - s.money) / funds).toFixed(4)
      : "not purchased",
  });
}
console.table(rows);
console.log(
  "Bulk matches individual economics in all five eras; active/idle production agrees at the eight-hour cap; luxuries do not change production.",
);
