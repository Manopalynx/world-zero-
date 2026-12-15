import { autonomy, organisationFactor } from "./organisation.js";
export function meets(s, rule, c) {
  if (!rule) return true;
  if (rule.all) return rule.all.every((r) => meets(s, r, c));
  if (rule.any) return rule.any.some((r) => meets(s, r, c));
  if (rule.not) return !meets(s, rule.not, c);
  if (rule.conversation)
    return (
      s.experience?.conversations[rule.conversation]?.choice === rule.choice
    );
  if (rule.observation)
    return (s.ai?.observations[rule.observation] || 0) >= rule.gte;
  if (rule.signal) {
    const h = s.statistics;
    return (
      {
        decorated: !!s.experience?.residence.owned.length,
        luxuryHeavy:
          h?.spending.luxury > Math.max(1e6, (h?.spending.knowledge || 0) * 25),
        researchNeglected:
          !!h &&
          s.played - h.since > 1800 &&
          h.knowledge > 10000 &&
          h.spending.knowledge < h.knowledge * 0.05 &&
          !Object.keys(s.scientific.projects).length,
        computeBlocked: s.ai?.programmes.some(
          (p) =>
            !["completed", "cancelled", "suspended"].includes(p.status) &&
            /compute shortage/i.test(p.blocker),
        ),
      }[rule.signal] === true
    );
  }
  if (rule.research) return s.research.includes(rule.research);
  if (rule.event)
    return rule.choice
      ? s.events[rule.event] === rule.choice
      : !!s.events[rule.event];
  if (rule.department)
    return (s.corporate?.departments[rule.department]?.level || 0) >= rule.gte;
  if (rule.policy) return !!s.policies[rule.policy];
  const aiStats = {
    intelligence: s.ai?.active ? 1 : 0,
    aiCompleted: s.ai?.stats.completed || 0,
    aiSaturated: s.ai?.stats.saturated ? 1 : 0,
    aiResumed: s.ai?.stats.resumed || 0,
    aiAuthority: s.ai?.unlocked || 0,
    planetary: s.ai?.stats.planetary ? 1 : 0,
    interstellar: s.stellar?.departed ? 1 : 0,
    stellarSurveys: s.stellar?.stats.surveys || 0,
    stellarInvestigations: s.stellar?.stats.investigations || 0,
    stellarColonies: s.stellar?.stats.colonies || 0,
    stellarDeliveries: s.stellar?.stats.deliveries || 0,
    stellarContacts: s.stellar?.stats.contacts || 0,
    stellarComplete: s.stellar?.stats.complete ? 1 : 0,
  };
  const value =
    rule.stat in aiStats
      ? aiStats[rule.stat]
      : rule.owned
        ? s.owned[rule.owned] || 0
        : rule.challenge
          ? s.challenges[rule.challenge]?.completed || 0
          : rule.stat === "autonomy"
            ? autonomy(s, c).active
            : rule.stat === "departmentCount"
              ? Object.values(s.corporate?.departments || {}).filter(
                  (d) => d.level > 0,
                ).length
              : rule.stat === "residence"
                ? s.corporate?.residence || 0
                : rule.stat === "buildingCount"
                  ? Object.values(s.owned).reduce((a, b) => a + b, 0)
                  : s[rule.stat];
  return Number.isFinite(value) && value >= rule.gte;
}
export function activeEffects(s, c) {
  return [
    ...c.research
      .filter((t) => s.research.includes(t.id))
      .flatMap((t) => t.effects || []),
    ...c.events.flatMap(
      (e) => e.choices.find((x) => x.id === s.events[e.id])?.effects || [],
    ),
    ...(c.corporate?.proposals || [])
      .filter((p) => s.corporate?.proposals[p.id]?.status === "approved")
      .flatMap((p) => p.effects || []),
    ...c.prestige.upgrades
      .filter((u) => s.ascension.upgrades.includes(u.id))
      .flatMap((u) => u.effects || []),
  ];
}
export function modified(s, c, stat, base, building) {
  const effects = activeEffects(s, c).filter(
    (e) => e.stat === stat && (!e.buildings || e.buildings.includes(building)),
  );
  return (
    organisationFactor(s, stat) *
    effects.reduce(
      (n, e) => n * (e.multiply ?? 1),
      base + effects.reduce((n, e) => n + (e.add || 0), 0),
    )
  );
}
