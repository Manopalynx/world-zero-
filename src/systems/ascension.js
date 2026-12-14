import { meets } from "./rules.js";
export function ascensionGain(s, c) {
  const p = c.prestige;
  if (!p.enabled || !p.gain || !meets(s, p.unlock)) return 0;
  return Math.max(0, Math.floor(s[p.gain.stat] / p.gain.per));
}
export function ascend(s, c, createState, now) {
  const gain = ascensionGain(s, c);
  if (!gain) return false;
  const previousHistory = structuredClone(s.chronicle);
  const next = createState(c, now);
  next.chronicle = previousHistory;
  next.ascension = {
    ...structuredClone(s.ascension),
    count: Math.min(Number.MAX_SAFE_INTEGER, s.ascension.count + 1),
    points: Math.min(c.economy.cap, s.ascension.points + gain),
    totalPoints: Math.min(c.economy.cap, s.ascension.totalPoints + gain),
    totalResources: Math.min(
      c.economy.cap,
      s.ascension.totalResources + s.total,
    ),
  };
  Object.keys(s).forEach((k) => delete s[k]);
  Object.assign(s, next);
  return true;
}
export function buyAscension(s, id, c) {
  const u = c.prestige.upgrades.find((u) => u.id === id);
  if (
    !c.prestige.enabled ||
    !u ||
    s.ascension.upgrades.includes(id) ||
    s.ascension.points < u.cost ||
    (u.requires && !s.ascension.upgrades.includes(u.requires))
  )
    return false;
  s.ascension.points -= u.cost;
  s.ascension.upgrades.push(id);
  return true;
}
