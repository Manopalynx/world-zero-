import { spend, add } from "./statistics.js";
import { available } from "./progression.js";
import { modified } from "./rules.js";
import { record } from "./history.js";
export const prerequisites = (t) => [
  ...(t?.requires ? [t.requires] : []),
  ...(t?.prerequisites || []),
];
export const eligible = (s, t, c) =>
  available(s, t, c) &&
  !s.research.includes(t.id) &&
  prerequisites(t).every((id) => s.research.includes(id));
export function capacity(s, c) {
  if (!s.owned.research_lab) return 0;
  const discovery = c.research
      .filter((t) => s.research.includes(t.id))
      .reduce((n, t) => n + (t.capacity || 0), 0),
    choices = c.events.reduce(
      (n, e) =>
        n + (e.choices.find((x) => x.id === s.events[e.id])?.capacity || 0),
      0,
    );
  return Math.min(
    s.ai?.active ? 10 : 6,
    s.owned.research_lab +
      Math.max(0, s.corporate.departments.research.level - 1) +
      discovery +
      choices,
  );
}
export const assigned = (s) =>
  Object.values(s.scientific.projects)
    .filter((p) => !p.paused)
    .reduce((n, p) => n + p.allocation, 0);
export function canStart(s, t, c) {
  return (
    !!t?.project &&
    eligible(s, t, c) &&
    !s.scientific.projects[t.id] &&
    s.science >= t.cost &&
    capacity(s, c) > assigned(s)
  );
}
export function start(s, id, c, origin = "manual") {
  const t = c.research.find((t) => t.id === id);
  if (!canStart(s, t, c)) return false;
  s.science -= t.cost;
  spend(s, "knowledge", t.cost, origin);
  s.scientific.projects[id] = {
    progress: 0,
    allocation: 1,
    paused: false,
    paid: t.cost,
  };
  record(
    s,
    "project",
    id,
    "Authorised " + t.name,
    `${t.cost} knowledge funded; laboratory capacity allocated.`,
  );
  return true;
}
export function configure(s, id, allocation, paused, c) {
  const p = s.scientific.projects[id];
  if (
    !p ||
    !Number.isInteger(allocation) ||
    allocation < 1 ||
    allocation > capacity(s, c) ||
    typeof paused !== "boolean"
  )
    return false;
  const others = assigned(s) - (p.paused ? 0 : p.allocation);
  if (!paused && others + allocation > capacity(s, c)) return false;
  p.allocation = allocation;
  p.paused = paused;
  return true;
}
export function projectRates(s, c) {
  const entries = Object.entries(s.scientific.projects).filter(
    ([, p]) => !p.paused,
  );
  const rd = s.corporate.departments.research;
  if (rd.level && !rd.active) return {};
  const total = entries.reduce((n, [, p]) => n + p.allocation, 0),
    pool = Math.min(capacity(s, c), total);
  const weights = entries.map(
      ([id, p]) =>
        p.allocation *
        (s.scientific.priority ===
        c.research.find((t) => t.id === id)?.discipline
          ? 2
          : 1),
    ),
    sum = weights.reduce((a, b) => a + b, 0);
  const speed =
    modified(s, c, "researchSpeed", 1) * (1 + 0.1 * (rd.active ? rd.level : 0));
  return Object.fromEntries(
    entries.map(([id], i) => [
      id,
      sum ? ((pool * weights[i]) / sum) * speed : 0,
    ]),
  );
}
export function finish(s, id, c) {
  const t = c.research.find((t) => t.id === id);
  if (!t || s.research.includes(id)) {
    delete s.scientific.projects[id];
    return false;
  }
  s.research.push(id);
  if (s.statistics) add(s.statistics, "projects", 1);
  delete s.scientific.projects[id];
  record(s, "discovery", id, "Completed " + t.name, t.desc);
  return true;
}
export const scientificDefaults = () => ({
  priority: "balanced",
  autonomyBaseline: 0,
  projects: {},
  seenEras: ["primitive"],
});
