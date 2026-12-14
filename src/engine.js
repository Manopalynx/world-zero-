import { BUILDINGS, RESEARCH, ACHIEVEMENTS, STORY } from "./content.js";
export const SAVE_KEY = "world-zero-mammal-v2";
export const CAP = 1e100;
export const fresh = (now = Date.now()) => ({
  version: 2,
  money: 0,
  total: 0,
  taps: 0,
  science: 0,
  owned: Object.fromEntries(BUILDINGS.map((b) => [b.id, 0])),
  research: [],
  choice: null,
  awards: [],
  policies: { build: false, research: false, events: false },
  priority: "balanced",
  frenzies: 0,
  lastFrenzy: 0,
  last: now,
  played: 0,
});
export const era = (s) => (s.total >= 25000 ? 2 : s.total >= 1500 ? 1 : 0);
export const loyalty = (s) =>
  50 +
  (s.choice === "share"
    ? 20
    : s.choice === "monetise"
      ? -20
      : s.choice === "mine"
        ? -10
        : 0);
export const cost = (s, id) => {
  const b = BUILDINGS.find((b) => b.id === id);
  return b ? Math.ceil(b.cost * 1.17 ** s.owned[id]) : Infinity;
};
export function unitRate(s, b) {
  let n = b.rate;
  if (s.research.includes("embers") && b.id === "fire") n *= 2;
  if (s.research.includes("crops") && ["farm", "village"].includes(b.id))
    n *= 1.5;
  if (s.research.includes("steam") && ["factory", "grid"].includes(b.id))
    n *= 1.5;
  if (s.choice === "share" && ["forager", "farm", "village"].includes(b.id))
    n *= 1.3;
  if (s.choice === "monetise") n *= 1.25;
  return n;
}
export const rate = (s) =>
  BUILDINGS.reduce((n, b) => n + unitRate(s, b) * s.owned[b.id], 0);
export const power = (s) =>
  1 + (s.research.includes("tools") ? 2 : 0) + (s.choice === "mine" ? 4 : 0);
export function earn(s, n) {
  if (Number.isFinite(n) && n > 0) {
    s.money = Math.min(CAP, s.money + n);
    s.total = Math.min(CAP, s.total + n);
    s.science = Math.min(CAP, s.science + n / 25);
  }
}
export function gather(s) {
  const n = power(s);
  earn(s, n);
  s.taps++;
  return n;
}
export function buy(s, id) {
  const b = BUILDINGS.find((b) => b.id === id);
  if (!b || era(s) < b.era || s.owned[id] >= 10000 || s.money < cost(s, id))
    return false;
  s.money -= cost(s, id);
  s.owned[id]++;
  return true;
}
export function canResearch(s, t) {
  return (
    era(s) >= t.era &&
    !s.research.includes(t.id) &&
    s.science >= t.cost &&
    (!t.requires || s.research.includes(t.requires))
  );
}
export function research(s, id) {
  const t = RESEARCH.find((t) => t.id === id);
  if (!t || !canResearch(s, t)) return false;
  s.science -= t.cost;
  s.research.push(id);
  return true;
}
export function choose(s, id) {
  if (
    s.choice ||
    s.total < STORY.unlock ||
    !STORY.choices.some((c) => c.id === id)
  )
    return false;
  s.choice = id;
  return true;
}
export function awards(s) {
  const gained = ACHIEVEMENTS.filter(
    (a) => !s.awards.includes(a.id) && a.test(s),
  );
  s.awards.push(...gained.map((a) => a.id));
  return gained;
}
export function automate(s) {
  if (s.research.includes("delegation") && s.policies.build) {
    const options = BUILDINGS.filter(
      (b) => b.era <= era(s) && s.owned[b.id] < 10000,
    ).sort((a, b) =>
      s.priority === "efficient"
        ? cost(s, a.id) / unitRate(s, a) - cost(s, b.id) / unitRate(s, b)
        : cost(s, a.id) - cost(s, b.id),
    );
    if (options[0]) buy(s, options[0].id);
  }
  if (s.research.includes("systems")) {
    if (s.policies.research) {
      const next = RESEARCH.find((t) => canResearch(s, t));
      if (next) research(s, next.id);
    }
    if (s.policies.events)
      choose(
        s,
        s.priority === "cooperative"
          ? "share"
          : s.priority === "efficient"
            ? "monetise"
            : "mine",
      );
  }
}
export function tick(s, seconds) {
  const dt = Math.min(
    28800,
    Math.max(0, Number.isFinite(seconds) ? seconds : 0),
  );
  earn(s, rate(s) * dt);
  s.played += dt;
}
export function valid(s) {
  const num = (v, max = CAP) => Number.isFinite(v) && v >= 0 && v <= max;
  const list = (v, ids) =>
    Array.isArray(v) &&
    new Set(v).size === v.length &&
    v.every((i) => ids.includes(i));
  return (
    !!s &&
    s.version === 2 &&
    [
      "money",
      "total",
      "science",
      "taps",
      "last",
      "played",
      "frenzies",
      "lastFrenzy",
    ].every((k) => num(s[k])) &&
    s.money <= s.total &&
    s.owned &&
    BUILDINGS.every(
      (b) => Number.isInteger(s.owned[b.id]) && num(s.owned[b.id], 10000),
    ) &&
    list(
      s.research,
      RESEARCH.map((t) => t.id),
    ) &&
    list(
      s.awards,
      ACHIEVEMENTS.map((a) => a.id),
    ) &&
    [null, ...STORY.choices.map((c) => c.id)].includes(s.choice) &&
    s.policies &&
    ["build", "research", "events"].every(
      (k) => typeof s.policies[k] === "boolean",
    ) &&
    ["balanced", "efficient", "cooperative"].includes(s.priority)
  );
}
export function migrate(old) {
  if (
    !old ||
    !["money", "total", "taps", "science", "last"].every(
      (k) => Number.isFinite(old[k]) && old[k] >= 0,
    ) ||
    !Array.isArray(old.owned) ||
    old.owned.length !== 6 ||
    !old.owned.every((n) => Number.isInteger(n) && n >= 0 && n <= 10000) ||
    !Array.isArray(old.tech) ||
    old.tech.length !== 3 ||
    !old.tech.every((n) => typeof n === "boolean") ||
    ![null, 0, 1, 2].includes(old.choice)
  )
    return null;
  const s = fresh();
  for (const k of ["money", "total", "taps", "science", "last"]) s[k] = old[k];
  ["fire", "village", "bath", "farm", "workshop", "factory"].forEach(
    (id, i) => (s.owned[id] = old.owned[i]),
  );
  if (old.tech[0]) s.research.push("tools");
  if (old.tech[1]) s.research.push("crops");
  if (old.tech[2]) s.research.push("delegation");
  s.choice =
    old.choice === null ? null : ["share", "monetise", "mine"][old.choice];
  return valid(s) ? s : null;
}
export const fmt = (n) =>
  new Intl.NumberFormat("en", {
    notation: n >= 10000 ? "compact" : "standard",
    maximumFractionDigits: n < 10 ? 1 : 0,
  }).format(n);
