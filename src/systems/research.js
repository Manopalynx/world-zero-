import { available } from "./progression.js";
export const canResearch = (s, t, c) =>
  available(s, t, c) &&
  !s.research.includes(t.id) &&
  s.science >= t.cost &&
  (!t.requires || s.research.includes(t.requires));
export function research(s, id, c) {
  const t = c.research.find((t) => t.id === id);
  if (!canResearch(s, t, c)) return false;
  s.science -= t.cost;
  s.research.push(id);
  return true;
}
