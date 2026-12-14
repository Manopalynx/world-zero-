import { computeDemand, computeTotal } from "./planner.js";
import { tick as productionTick } from "./economy.js";
import { pulse, bump, refreshAuthority } from "./intelligence.js";
import { rate, knowledgeRate } from "./economy.js";
import { projectRates } from "./science.js";
import { terminal } from "./intelligence-state.js";
export function advance(s, seconds, c) {
  let remaining = Math.min(
    c.economy.offlineSeconds,
    Math.max(0, Number.isFinite(seconds) ? seconds : 0),
  );
  const result = { reward: 0, knowledge: 0, research: 0, completed: [] };
  const collect = (dt) => {
    const r = productionTick(s, dt, c);
    for (const key of ["reward", "knowledge", "research"])
      result[key] += r[key];
    result.completed.push(...r.completed);
    bump(s, "curiosity", r.completed.length);
  };
  if (!s.ai.active) {
    collect(remaining);
    return result;
  }
  while (remaining > 1e-9) {
    const live = s.ai.programmes.some(
      (p) => !terminal(p) && p.status !== "suspended",
    );
    if (!live) {
      collect(remaining);
      s.ai.clock = (s.ai.clock + remaining) % 1;
      s.ai.stats.saturationSeconds = 0;
      remaining = 0;
      refreshAuthority(s, c);
      break;
    }
    const step = Math.min(remaining, 1 - s.ai.clock);
    collect(step);
    s.ai.clock += step;
    remaining -= step;
    if (s.ai.clock >= 1 - 1e-8) {
      s.ai.clock = 0;
      pulse(s, c);
      const blocked = s.ai.programmes.every(
        (p) =>
          terminal(p) ||
          p.status === "suspended" ||
          p.status === "waiting" ||
          (p.status === "queued" &&
            p.blocker.startsWith("Compute shortage") &&
            computeDemand(
              s,
              c.intelligence.programmes.find((t) => t.id === p.template),
              c,
            ) > computeTotal(s, c)),
      );
      if (remaining >= 1 && blocked) {
        let wake = Infinity;
        const rates = projectRates(s, c);
        for (const [id, speed] of Object.entries(rates))
          if (speed > 0) {
            const t = c.research.find((t) => t.id === id);
            wake = Math.min(
              wake,
              (t.project.work - s.scientific.projects[id].progress) / speed,
            );
          }
        const income = rate(s, c),
          knowledge =
            knowledgeRate(s, c) + income * c.economy.researchPerResource;
        if (s.money < s.corporate.reserve && income > 0)
          wake = Math.min(wake, (s.corporate.reserve - s.money) / income);
        if (s.science < s.corporate.scienceReserve && knowledge > 0)
          wake = Math.min(
            wake,
            (s.corporate.scienceReserve - s.science) / knowledge,
          );
        const skip = Math.min(
          Math.floor(remaining),
          Math.max(0, Math.ceil(wake) - 1),
        );
        if (skip > 0) {
          collect(skip);
          remaining -= skip;
          refreshAuthority(s, c);
        }
      }
    }
  }
  return result;
}
export function offline(s, now, c) {
  const seconds = Math.min(
    c.economy.offlineSeconds,
    Math.max(0, (now - s.last) / 1000),
  );
  const before = s.ai.programmes.flatMap((p) =>
      p.receipts.map((r, i) => p.id + ":" + i),
    ),
    seen = new Set(before),
    spent = { money: 0, science: 0 };
  const oldDone = s.ai.stats.completed;
  const result = advance(s, seconds, c);
  s.last = Math.max(s.last, now);
  const receipts = s.ai.programmes
    .flatMap((p) => p.receipts.map((r, i) => ({ ...r, key: p.id + ":" + i })))
    .filter((r) => !seen.has(r.key));
  for (const r of receipts) {
    spent.money += r.money;
    spent.science += r.science;
  }
  return {
    seconds,
    ...result,
    ai: {
      programmes: s.ai.stats.completed - oldDone,
      receipts: receipts.map(({ key, ...r }) => r),
      spent,
      blockers: s.ai.programmes
        .filter((p) => !terminal(p) && p.blocker)
        .map((p) => ({ id: p.id, template: p.template, text: p.blocker })),
      active: s.ai.active,
    },
  };
}
