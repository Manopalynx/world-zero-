import { available } from "./progression.js";
import { spend } from "./statistics.js";
// Quotes use the same individually rounded scaling as ordinary purchases.
export function quote(s, id, quantity, c) {
  const b = c.buildings.find((x) => x.id === id),
    owned = s.owned[id] || 0;
  const result = { count: 0, spent: 0, reason: "" };
  if (!b || !available(s, b, c))
    return { ...result, reason: "Infrastructure not unlocked." };
  let limit = Math.max(0, (b.limit ?? c.economy.buildingLimit) - owned);
  for (const p of s.ai.programmes) {
    if (["completed", "cancelled"].includes(p.status)) continue;
    for (const t of p.tasks.slice(p.index))
      if (t.type === "build" && t.id === id)
        limit = Math.min(limit, Math.max(0, t.target - owned));
  }
  limit = Math.min(
    limit,
    quantity === "max" ? c.economy.buildingLimit : Number(quantity),
  );
  if (!Number.isSafeInteger(limit) || limit < 0)
    return { ...result, reason: "Invalid quantity." };
  const funds = Math.max(0, s.money - s.corporate.reserve);
  const growth = b.growth ?? c.economy.costGrowth;
  // cost() rounds per unit, so calculate from the unrounded base.
  const factor = costFactor(s);
  for (let i = 0; i < limit; i++) {
    const next = Math.ceil(b.cost * growth ** (owned + i) * factor),
      sum = result.spent + next;
    if (!Number.isFinite(sum) || sum > funds) break;
    const delta = s.money - (s.money - sum);
    if (
      !Number.isFinite(delta) ||
      Math.abs(delta - sum) > Math.max(1e-6, sum * 1e-12) ||
      delta === 0
    ) {
      result.reason = "Purchase is below the safe precision of this balance.";
      break;
    }
    result.spent = sum;
    result.count++;
  }
  if (!result.count && !result.reason)
    result.reason =
      limit === 0
        ? "Ownership or approved programme target reached."
        : "Protected reserves or available funds prevent this purchase.";
  return result;
}
import { organisationFactor as costFactorFor } from "./organisation.js";
const costFactor = (s) => costFactorFor(s, "cost");
export function buyMany(s, id, quantity, c) {
  const q = quote(s, id, quantity, c);
  if (!q.count) return false;
  s.money -= q.spent;
  s.owned[id] = (s.owned[id] || 0) + q.count;
  const b = c.buildings.find((x) => x.id === id);
  spend(s, b.comfort ? "luxury" : "construction", q.spent);
  if (s.statistics)
    s.statistics.purchases.manual = Math.min(
      Number.MAX_SAFE_INTEGER,
      s.statistics.purchases.manual + q.count,
    );
  return q;
}
