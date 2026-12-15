// Cumulative, bounded telemetry. Wallet transfers and reservations are never income/spending.
const CAP = 1e100;
export function statisticsDefaults(s = null) {
  return {
    legacy: !!s,
    since: s?.played || 0,
    baseline: { resources: s?.total || 0, taps: s?.taps || 0 },
    resources: 0,
    knowledge: 0,
    manual: 0,
    other: 0,
    production: [0, 0, 0, 0, 0, 0],
    purchases: { manual: 0, department: 0, ai: 0 },
    research: { manual: 0, department: 0, ai: 0 },
    spending: {
      construction: 0,
      knowledge: 0,
      organisation: 0,
      investments: 0,
      luxury: 0,
      programmes: 0,
      interstellar: 0,
    },
    projects: 0,
    programmes: 0,
    manualActions: 0,
    eraSeconds: [0, 0, 0, 0, 0, 0],
    peaks: { production: 0, knowledge: 0, autonomy: 0 },
    samples: [],
    interval: 300,
    nextAt: (s?.played || 0) + 300,
  };
}
export function add(target, key, amount) {
  if (Number.isFinite(amount) && amount > 0)
    target[key] = Math.min(CAP, target[key] + amount);
}
export function income(
  s,
  amount,
  knowledge,
  source = "other",
  portions = null,
) {
  const h = s.statistics;
  if (!h) return;
  add(h, "resources", amount);
  add(h, "knowledge", knowledge);
  if (source === "production" && portions) {
    const sum = portions.reduce((a, b) => a + b, 0);
    portions.forEach((v, i) =>
      add(h.production, i, sum ? (amount * v) / sum : 0),
    );
  } else add(h, source === "manual" ? "manual" : "other", amount);
}
export function spend(s, category, amount, origin = null, units = 1) {
  const h = s.statistics;
  if (!h) return;
  add(h.spending, category, amount);
  if (origin)
    add(category === "knowledge" ? h.research : h.purchases, origin, units);
}
export function sampleStep(s, seconds, era, production, knowledge, autonomy) {
  const h = s.statistics;
  if (!h) return;
  add(h.eraSeconds, era, seconds);
  h.peaks.production = Math.max(h.peaks.production, production);
  h.peaks.knowledge = Math.max(h.peaks.knowledge, knowledge);
  h.peaks.autonomy = Math.max(h.peaks.autonomy, autonomy);
  if (s.played + 1e-7 < h.nextAt) return;
  h.samples.push({
    time: s.played,
    manual: h.manual,
    other: h.other,
    production: [...h.production],
  });
  if (h.samples.length >= 256) {
    h.samples = h.samples.filter((_, i) => i % 2 === 1);
    h.interval *= 2;
  }
  h.nextAt = s.played + h.interval;
}
export function validStatistics(h, s) {
  const num = (n) => Number.isFinite(n) && n >= 0 && n <= CAP;
  const obj = (o, keys) => !!o && keys.every((k) => num(o[k]));
  if (
    !h ||
    typeof h.legacy !== "boolean" ||
    !num(h.since) ||
    h.since > s.played ||
    !obj(h.baseline, ["resources", "taps"]) ||
    !obj(h, [
      "resources",
      "knowledge",
      "manual",
      "other",
      "projects",
      "programmes",
      "manualActions",
      "interval",
      "nextAt",
    ]) ||
    h.interval < 300 ||
    h.nextAt < s.played - 1e-6 ||
    !obj(h.purchases, ["manual", "department", "ai"]) ||
    !obj(h.research, ["manual", "department", "ai"]) ||
    !obj(h.spending, [
      "construction",
      "knowledge",
      "organisation",
      "investments",
      "luxury",
      "programmes",
      "interstellar",
    ]) ||
    !obj(h.peaks, ["production", "knowledge", "autonomy"]) ||
    h.peaks.autonomy > 100 ||
    ![h.production, h.eraSeconds].every(
      (a) => Array.isArray(a) && a.length === 6 && a.every(num),
    ) ||
    !Array.isArray(h.samples) ||
    h.samples.length > 255
  )
    return false;
  let last = h.since,
    previous = { manual: 0, other: 0, production: [0, 0, 0, 0, 0, 0] };
  for (const p of h.samples) {
    if (
      !obj(p, ["time", "manual", "other"]) ||
      p.time < last ||
      p.time > s.played + 1e-6 ||
      p.manual < previous.manual ||
      p.manual > h.manual ||
      p.other < previous.other ||
      p.other > h.other ||
      !Array.isArray(p.production) ||
      p.production.length !== 6 ||
      p.production.some(
        (n, i) => !num(n) || n < previous.production[i] || n > h.production[i],
      )
    )
      return false;
    last = p.time;
    previous = p;
  }
  return true;
}
export function statisticsReport(s) {
  return JSON.stringify(
    {
      title: "Chalk Industries — statistical report",
      recordedFromCivilisationSecond: s.statistics.since,
      historicalCoverage: s.statistics.legacy
        ? "Source breakdowns begin at v0.7.0. Earlier sources and knowledge generation are unknown."
        : "Recorded since civilisation began.",
      lifetimeResources: s.total,
      lifetimeGatheringActions: s.taps,
      statistics: s.statistics,
    },
    null,
    2,
  );
}
