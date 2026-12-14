export function meets(s, rule) {
  if (!rule) return true;
  if (rule.all) return rule.all.every((r) => meets(s, r));
  if (rule.any) return rule.any.some((r) => meets(s, r));
  if (rule.not) return !meets(s, rule.not);
  if (rule.research) return s.research.includes(rule.research);
  if (rule.event)
    return rule.choice
      ? s.events[rule.event] === rule.choice
      : !!s.events[rule.event];
  if (rule.policy) return !!s.policies[rule.policy];
  const value = rule.owned
    ? s.owned[rule.owned] || 0
    : rule.challenge
      ? s.challenges[rule.challenge]?.completed || 0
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
    ...c.prestige.upgrades
      .filter((u) => s.ascension.upgrades.includes(u.id))
      .flatMap((u) => u.effects || []),
  ];
}
export function modified(s, c, stat, base, building) {
  const effects = activeEffects(s, c).filter(
    (e) => e.stat === stat && (!e.buildings || e.buildings.includes(building)),
  );
  return effects.reduce(
    (n, e) => n * (e.multiply ?? 1),
    base + effects.reduce((n, e) => n + (e.add || 0), 0),
  );
}
