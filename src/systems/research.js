import { spend } from "./statistics.js";
import { eligible } from "./science.js";
export const canResearch = (s, t, c) =>
  eligible(s, t, c) && !s.scientific.projects[t.id] && s.science >= t.cost;
export function research(s, id, c, origin = "manual") {
  const t = c.research.find((t) => t.id === id);
  if (!canResearch(s, t, c) || t.project) return false;
  s.science -= t.cost;
  spend(s, "knowledge", t.cost, origin);
  s.research.push(id);
  return true;
}
