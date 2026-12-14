import { organisationFactor } from "./organisation.js";
import { modified } from "./rules.js";
import { available } from "./progression.js";
export const cost = (s, id, c) => {
  const b = c.buildings.find((b) => b.id === id);
  return b
    ? Math.ceil(
        b.cost *
          (b.growth ?? c.economy.costGrowth) ** (s.owned[id] || 0) *
          organisationFactor(s, "cost"),
      )
    : Infinity;
};
export const unitRate = (s, b, c) => modified(s, c, "production", b.rate, b.id);
export const rate = (s, c) =>
  c.buildings.reduce((n, b) => n + unitRate(s, b, c) * (s.owned[b.id] || 0), 0);
export const knowledgeRate = (s, c) =>
  c.buildings.reduce(
    (n, b) =>
      n +
      modified(s, c, "knowledge", b.knowledge || 0, b.id) *
        (s.owned[b.id] || 0),
    0,
  );
export const power = (s, c) => modified(s, c, "click", c.economy.baseClick);
export const loyalty = (s, c) =>
  Math.max(0, Math.min(100, modified(s, c, "loyalty", c.economy.baseLoyalty)));
export function earn(s, n, c) {
  if (Number.isFinite(n) && n > 0) {
    s.money = Math.min(c.economy.cap, s.money + n);
    s.total = Math.min(c.economy.cap, s.total + n);
    s.science = Math.min(
      c.economy.cap,
      s.science + n * c.economy.researchPerResource,
    );
  }
}
export function buy(s, id, c) {
  const b = c.buildings.find((b) => b.id === id);
  if (
    !available(s, b, c) ||
    (s.owned[id] || 0) >= (b.limit ?? c.economy.buildingLimit) ||
    s.money < cost(s, id, c)
  )
    return false;
  s.money -= cost(s, id, c);
  s.owned[id] = (s.owned[id] || 0) + 1;
  return true;
}
export function tick(s, seconds, c) {
  const dt = Math.min(
    c.economy.offlineSeconds,
    Math.max(0, Number.isFinite(seconds) ? seconds : 0),
  );
  earn(s, rate(s, c) * dt, c);
  s.science = Math.min(c.economy.cap, s.science + knowledgeRate(s, c) * dt);
  s.played = Math.min(c.economy.cap, s.played + dt);
}
export function offline(s, now, c) {
  const seconds = Math.min(
    c.economy.offlineSeconds,
    Math.max(0, (now - s.last) / 1000),
  );
  const reward = rate(s, c) * seconds;
  const knowledge = knowledgeRate(s, c) * seconds;
  const research = reward * c.economy.researchPerResource + knowledge;
  tick(s, seconds, c);
  s.last = Math.max(s.last, now);
  return { seconds, reward, knowledge, research };
}
