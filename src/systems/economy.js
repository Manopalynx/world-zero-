import { income, spend, sampleStep } from "./statistics.js";
import { autonomy } from "./organisation.js";
import { projectRates, finish } from "./science.js";
import { synchronise } from "./history.js";
import { eraIndex } from "./progression.js";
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
export function earn(s, n, c, source = "other", portions = null) {
  if (Number.isFinite(n) && n > 0) {
    const before = s.money,
      knowledgeBefore = s.science;
    s.money = Math.min(c.economy.cap, s.money + n);
    s.total = Math.min(c.economy.cap, s.total + n);
    s.science = Math.min(
      c.economy.cap,
      s.science + n * c.economy.researchPerResource,
    );
    income(s, s.money - before, s.science - knowledgeBefore, source, portions);
  }
}
export function buy(s, id, c, origin = "manual") {
  const b = c.buildings.find((b) => b.id === id);
  if (
    !available(s, b, c) ||
    (s.owned[id] || 0) >= (b.limit ?? c.economy.buildingLimit) ||
    s.money < cost(s, id, c)
  )
    return false;
  const price = cost(s, id, c);
  s.money -= price;
  spend(s, b.comfort ? "luxury" : "construction", price);
  if (s.statistics) s.statistics.purchases[origin]++;
  s.owned[id] = (s.owned[id] || 0) + 1;
  return true;
}
export function tick(s, seconds, c) {
  let remaining = Math.min(
    c.economy.offlineSeconds,
    Math.max(0, Number.isFinite(seconds) ? seconds : 0),
  );
  let resources = 0,
    knowledge = 0,
    research = 0;
  const completed = [];
  while (remaining > 1e-8) {
    const rates = projectRates(s, c);
    let step = Math.min(
      remaining,
      Math.max(0, (s.statistics?.nextAt ?? Infinity) - s.played),
    );
    const priorEra = eraIndex(s, c);
    const next = c.eras[priorEra + 1],
      production = rate(s, c);
    if (
      next &&
      !next.future &&
      next.unlock?.stat === "total" &&
      next.unlock.gte > s.total &&
      production > 0
    )
      step = Math.min(step, (next.unlock.gte - s.total) / production);
    for (const [id, speed] of Object.entries(rates))
      if (speed > 0) {
        const t = c.research.find((t) => t.id === id);
        step = Math.min(
          step,
          Math.max(
            0,
            (t.project.work - s.scientific.projects[id].progress) / speed,
          ),
        );
      }
    const portions = [0, 0, 0, 0, 0, 0];
    for (const b of c.buildings)
      portions[b.era] += unitRate(s, b, c) * (s.owned[b.id] || 0);
    const resourceAmount = production * step,
      knowledgeAmount = knowledgeRate(s, c) * step;
    const before = s.money,
      scienceBefore = s.science;
    earn(s, resourceAmount, c, "production", portions);
    resources += s.money - before;
    const laboratoryBefore = s.science;
    s.science = Math.min(c.economy.cap, s.science + knowledgeAmount);
    income(s, 0, s.science - laboratoryBefore);
    knowledge += s.science - laboratoryBefore;
    research += s.science - scienceBefore;
    s.played = Math.min(c.economy.cap, s.played + step);
    for (const [id, speed] of Object.entries(rates))
      s.scientific.projects[id].progress += speed * step;
    let finished = 0;
    for (const id of Object.keys(s.scientific.projects).sort()) {
      const t = c.research.find((t) => t.id === id);
      if (s.scientific.projects[id].progress >= t.project.work - 1e-7) {
        if (finish(s, id, c)) completed.push(id);
        finished++;
      }
    }
    sampleStep(
      s,
      step,
      priorEra,
      production,
      knowledgeRate(s, c) + production * c.economy.researchPerResource,
      autonomy(s, c).active,
    );
    synchronise(s, c);
    remaining -= step;
    if (step < 1e-8 && !finished && eraIndex(s, c) === priorEra) break;
  }
  return { reward: resources, knowledge, research, completed };
}
export function offline(s, now, c) {
  const seconds = Math.min(
    c.economy.offlineSeconds,
    Math.max(0, (now - s.last) / 1000),
  );
  const report = tick(s, seconds, c);
  s.last = Math.max(s.last, now);
  return { seconds, ...report };
}
