import { spend } from "./statistics.js";
import { POLICIES } from "../data/automation.js";
import { RESEARCH } from "../data/research.js";
import { CORPORATE } from "../data/corporate.js";
export const DEPARTMENT_IDS = ["operations", "research", "commerce"];
export function corporateDefaults() {
  return {
    departments: Object.fromEntries(
      DEPARTMENT_IDS.map((id) => [id, { level: 0, active: true }]),
    ),
    reserve: 0,
    scienceReserve: 0,
    buildTarget: "balanced",
    researchPriority: "catalog",
    residence: 0,
    officeSeconds: 0,
    nextProposalAt: 0,
    proposals: {},
  };
}
export function autonomy(
  s,
  c = { policies: POLICIES, research: RESEARCH, corporate: CORPORATE },
) {
  const org = s.corporate;
  const delegated = (id) => {
    if (!s.ai?.active || s.ai.authority < 1) return false;
    if (s.ai.authority >= 3) return true;
    return s.ai.programmes.some(
      (p) =>
        !["completed", "cancelled", "suspended"].includes(p.status) &&
        s.ai.authority >= (p.kind === "task" ? 1 : 2) &&
        p.tasks
          .slice(p.index)
          .some((t) =>
            id === "build"
              ? t.type === "build"
              : id === "research"
                ? t.type === "research"
                : false,
          ),
    );
  };
  let capable = 0,
    active = 0;
  for (const p of c.policies) {
    if (p.requires && !s.research.includes(p.requires)) continue;
    capable += 10;
    const dept = c.corporate?.departments.find((d) => d.policy === p.id);
    if (
      (s.policies[p.id] || delegated(p.id)) &&
      (!dept ||
        !org?.departments[dept.id]?.level ||
        org.departments[dept.id].active)
    )
      active += 10;
  }
  for (const d of c.corporate?.departments || []) {
    const r = org?.departments[d.id],
      points = (r?.level || 0) * 5;
    capable += points;
    if (r?.active && (s.policies[d.policy] || delegated(d.policy)))
      active += points;
  }
  const discoveries = c.research
    .filter((t) => s.research.includes(t.id))
    .reduce((n, t) => n + (t.autonomy || 0), 0);
  capable += discoveries;
  if (active > 0) active += discoveries;
  return {
    active: Math.min(100, active),
    capable: Math.min(100, capable),
    visible: s.research.includes("delegation") || !!s.owned.chalk_hq,
  };
}
export function departmentDiscount(s, id) {
  const doctrine = {
    operations: "expansion",
    research: "innovation",
    commerce: "prosperity",
  };
  const soup = { operations: "mine", research: "share", commerce: "monetise" };
  return (
    (s.events.founding === doctrine[id] ? 0.85 : 1) *
    (s.events.soup === soup[id] ? 0.85 : 1)
  );
}

export const departmentCost = (s, id, c) => {
  const d = c.corporate?.departments.find((d) => d.id === id);
  return d
    ? Math.ceil(
        d.baseCost *
          3 ** s.corporate.departments[id].level *
          departmentDiscount(s, id),
      )
    : Infinity;
};
export function canDevelop(s, id, c) {
  const d = s.corporate?.departments[id];
  if (!d || !s.owned.chalk_hq || d.level >= 3) return false;
  if (d.level >= 1 && !s.owned.communications) return false;
  if (d.level >= 2 && (!s.owned.robotics_lab || autonomy(s, c).active < 60))
    return false;
  return s.money >= departmentCost(s, id, c);
}
export function develop(s, id, c) {
  if (!canDevelop(s, id, c)) return false;
  const price = departmentCost(s, id, c);
  s.money -= price;
  spend(s, "organisation", price);
  s.corporate.departments[id].level++;
  return true;
}
export const running = (s, id) =>
  s.corporate?.departments[id]?.active ? s.corporate.departments[id].level : 0;
export const efficiency = (s) =>
  1 + 0.05 * Math.min(5, s.owned.communications || 0);
export function organisationFactor(s, stat) {
  if (stat === "production")
    return (
      1 +
      efficiency(s) *
        (0.04 * running(s, "operations") + 0.03 * running(s, "commerce"))
    );
  if (stat === "knowledge")
    return 1 + efficiency(s) * 0.15 * running(s, "research");
  if (stat === "cost")
    return 1 - Math.max(0, running(s, "operations") - 1) * 0.05 * efficiency(s);
  return 1;
}
