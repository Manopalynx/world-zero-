const safeId = (id) =>
  typeof id === "string" &&
  /^[a-z][a-z0-9_-]*$/.test(id) &&
  !["constructor", "prototype", "__proto__"].includes(id);
export function assertCatalog(c) {
  const fail = (message) => {
    throw new Error("Invalid content: " + message);
  };
  const finite = (n, label, positive = false) => {
    if (!Number.isFinite(n) || n < (positive ? Number.MIN_VALUE : 0))
      fail(label);
  };
  const collections = [
    "eras",
    "buildings",
    "research",
    "events",
    "achievements",
    "challenges",
    "policies",
    "priorities",
    "disciplines",
    "cosmetics",
    "activities",
  ];
  for (const key of collections) {
    if (
      !Array.isArray(c[key]) ||
      new Set(c[key].map((x) => x.id)).size !== c[key].length ||
      c[key].some((x) => !safeId(x.id))
    )
      fail(key + " needs unique stable IDs");
  }
  if (
    !Number.isInteger(c.revision) ||
    c.revision < 1 ||
    !c.eras.length ||
    !c.priorities.length
  )
    fail("revision / initial era / priority");
  if (
    !c.experience ||
    !Array.isArray(c.experience.decor) ||
    !Array.isArray(c.experience.conversations)
  )
    fail("experience registry");
  for (const [key, items] of Object.entries(c.experience)) {
    if (
      !Array.isArray(items) ||
      new Set(items.map((x) => x.id)).size !== items.length ||
      items.some((x) => !safeId(x.id))
    )
      fail("experience IDs: " + key);
  }
  for (const t of c.experience.conversations) {
    if (
      typeof t.title !== "string" ||
      typeof t.intro !== "string" ||
      !Array.isArray(t.choices) ||
      !t.choices.length ||
      new Set(t.choices.map((x) => x[0])).size !== t.choices.length ||
      t.choices.some(
        (x) =>
          !Array.isArray(x) ||
          x.length !== 3 ||
          !safeId(x[0]) ||
          x.some((v) => typeof v !== "string"),
      )
    )
      fail("conversation choices");
  }
  const has = (key, id) => c[key].some((x) => x.id === id);
  function rule(r) {
    if (!r) return;
    if (r.all || r.any) {
      const list = r.all || r.any;
      if (!Array.isArray(list) || !list.length) fail("empty condition");
      list.forEach(rule);
      return;
    }
    if (r.not) {
      rule(r.not);
      return;
    }
    if (r.conversation) {
      if (
        !c.experience.conversations.some(
          (t) =>
            t.id === r.conversation && t.choices.some((x) => x[0] === r.choice),
        )
      )
        fail("conversation condition");
      return;
    }
    if (r.observation) {
      if (
        ![
          "manual",
          "curiosity",
          "luxury",
          "expansion",
          "delegated",
          "approved",
          "rejected",
        ].includes(r.observation)
      )
        fail("observation condition");
      finite(r.gte, "observation threshold");
      return;
    }
    if (r.signal) {
      if (
        ![
          "decorated",
          "luxuryHeavy",
          "researchNeglected",
          "computeBlocked",
        ].includes(r.signal)
      )
        fail("executive signal");
      return;
    }
    if (r.research) {
      if (!has("research", r.research)) fail("research condition");
      return;
    }
    if (r.policy) {
      if (!has("policies", r.policy)) fail("policy condition");
      return;
    }
    if (r.event) {
      const e = c.events.find((e) => e.id === r.event);
      if (!e || (r.choice && !e.choices.some((x) => x.id === r.choice)))
        fail("event condition");
      return;
    }
    if (r.department) {
      if (!["operations", "research", "commerce"].includes(r.department))
        fail("department condition");
      finite(r.gte, "department level");
      return;
    }
    if (r.owned) {
      if (!has("buildings", r.owned)) fail("building condition");
    } else if (r.challenge) {
      if (!has("challenges", r.challenge)) fail("challenge condition");
    } else if (
      ![
        "intelligence",
        "aiCompleted",
        "aiSaturated",
        "aiResumed",
        "aiAuthority",
        "planetary",
        "interstellar",
        "stellarSurveys",
        "stellarInvestigations",
        "stellarColonies",
        "stellarDeliveries",
        "stellarContacts",
        "stellarComplete",
        "autonomy",
        "departmentCount",
        "residence",
        "total",
        "money",
        "taps",
        "science",
        "played",
        "buildingCount",
      ].includes(r.stat)
    )
      fail("condition stat");
    finite(r.gte, "condition threshold");
  }
  function effects(list = []) {
    for (const e of list) {
      if (
        ![
          "production",
          "click",
          "loyalty",
          "knowledge",
          "researchSpeed",
        ].includes(e.stat)
      )
        fail("effect stat");
      if (e.add !== undefined && !Number.isFinite(e.add))
        fail("effect addition");
      if (e.multiply !== undefined)
        finite(e.multiply, "effect multiplier", true);
      if (
        e.buildings &&
        (!Array.isArray(e.buildings) ||
          e.buildings.some((id) => !has("buildings", id)))
      )
        fail("effect building");
    }
  }
  const checkBase = (d) => {
    if (
      d.era !== undefined &&
      (!Number.isInteger(d.era) || d.era < 0 || d.era >= c.eras.length)
    )
      fail("era reference");
    rule(d.when);
  };
  for (const d of c.experience.decor) {
    checkBase(d);
    finite(d.cost, "decoration price", true);
    finite(d.comfort, "decoration comfort");
    if (
      ![
        "hearth",
        "plant",
        "garden",
        "bath",
        "aquarium",
        "coconut",
        "seat",
        "telescope",
        "artefact",
      ].includes(d.kind)
    )
      fail("decoration artwork");
  }
  c.eras.forEach((e) => {
    if (!e.future) rule(e.unlock);
  });
  c.buildings.forEach((b) => {
    checkBase(b);
    finite(b.cost, "building cost", true);
    finite(b.rate, "building rate");
    if (b.compute !== undefined) finite(b.compute, "building Compute");
    if (b.comfort !== undefined) finite(b.comfort, "building Comfort");
    if (b.knowledge !== undefined) finite(b.knowledge, "knowledge rate");
    if (b.growth !== undefined) finite(b.growth, "cost growth", true);
    if (
      b.introduced !== undefined &&
      (!Number.isInteger(b.introduced) ||
        b.introduced < 1 ||
        b.introduced > c.revision)
    )
      fail("content revision");
  });
  c.research.forEach((t) => {
    checkBase(t);
    finite(t.cost, "research cost");
    effects(t.effects);
    if (t.prerequisites && !Array.isArray(t.prerequisites))
      fail("prerequisite list");
    if (
      t.capacity !== undefined &&
      (!Number.isInteger(t.capacity) || t.capacity < 0 || t.capacity > 10)
    )
      fail("project capacity");
    for (const id of t.prerequisites || [])
      if (!has("research", id)) fail("cross-disciplinary prerequisite");
    if (t.compute !== undefined) finite(t.compute, "research Compute");
    if (
      t.computeDiscount !== undefined &&
      (!Number.isInteger(t.computeDiscount) ||
        t.computeDiscount < 0 ||
        t.computeDiscount > 8)
    )
      fail("Compute efficiency");
    if (t.project) finite(t.project.work, "project work", true);
    if (t.discipline && !c.disciplines.some((d) => d.id === t.discipline))
      fail("research discipline");
    if (t.requires && !has("research", t.requires)) fail("research dependency");
    const seen = new Set([t.id]);
    let next = t.requires;
    while (next) {
      if (seen.has(next)) fail("research dependency cycle");
      seen.add(next);
      next = c.research.find((x) => x.id === next)?.requires;
    }
  });
  const visit = (id, path = new Set()) => {
    if (path.has(id)) fail("research branch cycle");
    const t = c.research.find((t) => t.id === id);
    const next = new Set([...path, id]);
    for (const dep of [
      ...(t.requires ? [t.requires] : []),
      ...(t.prerequisites || []),
    ])
      visit(dep, next);
  };
  c.research.forEach((t) => visit(t.id));
  c.events.forEach((e) => {
    checkBase(e);
    rule(e.unlock);
    if (
      !e.choices?.length ||
      new Set(e.choices.map((x) => x.id)).size !== e.choices.length
    )
      fail("event choices");
    e.choices.forEach((x) => {
      if (!safeId(x.id)) fail("choice ID");
      effects(x.effects);
    });
  });
  c.cosmetics.forEach((item) => {
    checkBase(item);
    finite(item.cost, "cosmetic cost", true);
    finite(item.comfort, "comfort");
    if (!["robe", "accessory", "bath", "drink"].includes(item.slot))
      fail("cosmetic slot");
  });
  c.activities.forEach((activity) => {
    checkBase(activity);
    if (!["patterns", "circuits"].includes(activity.kind))
      fail("activity kind");
    finite(activity.cooldown, "activity cooldown", true);
    finite(activity.reward.cap, "activity reward cap", true);
    for (const [key, value] of Object.entries(activity.reward))
      finite(value, "activity reward " + key);
  });
  if (
    !Array.isArray(c.patterns) ||
    !c.patterns.length ||
    c.patterns.some(
      (q) =>
        !Array.isArray(q.answers) ||
        q.answers.length < 2 ||
        !Number.isInteger(q.correct) ||
        q.correct < 0 ||
        q.correct >= q.answers.length,
    )
  )
    fail("scientific patterns");
  c.challenges.forEach((x) => {
    checkBase(x);
    if (!safeId(x.kind) || !Number.isInteger(x.target) || x.target < 1)
      fail("challenge target");
    finite(x.durationSeconds, "challenge duration", true);
    finite(x.cooldownSeconds, "challenge cooldown");
    finite(x.reward.minimum, "challenge minimum");
    finite(x.reward.productionSeconds, "challenge production reward");
  });
  c.achievements.forEach((a) => rule(a.when));
  c.policies.forEach((p) => {
    if (
      !["build", "research", "events"].includes(p.action) ||
      (p.requires && !has("research", p.requires))
    )
      fail("policy action / dependency");
  });
  c.priorities.forEach((p) => {
    if (!["cheapest", "efficient"].includes(p.construction))
      fail("construction priority");
  });
  if (typeof c.prestige.enabled !== "boolean") fail("prestige switch");
  if (c.prestige.enabled) {
    rule(c.prestige.unlock);
    if (
      !c.prestige.gain ||
      !["total", "money", "science"].includes(c.prestige.gain.stat)
    )
      fail("ascension gain");
    finite(c.prestige.gain.per, "ascension conversion", true);
  }
  const upgrades = c.prestige.upgrades;
  if (
    !Array.isArray(upgrades) ||
    new Set(upgrades.map((u) => u.id)).size !== upgrades.length
  )
    fail("ascension upgrades");
  upgrades.forEach((u) => {
    if (
      !safeId(u.id) ||
      (u.requires && !upgrades.some((v) => v.id === u.requires))
    )
      fail("ascension upgrade");
    finite(u.cost, "upgrade cost");
    effects(u.effects);
  });
  for (const key of [
    "baseClick",
    "researchPerResource",
    "costGrowth",
    "buildingLimit",
    "offlineSeconds",
    "cap",
  ])
    finite(c.economy[key], key, true);
  if (c.corporate) {
    for (const p of c.corporate.proposals) {
      rule(p.when);
      effects(p.effects);
      finite(p.cost, "proposal cost", true);
      if (!c.corporate.departments.some((d) => d.id === p.department))
        fail("proposal department");
    }
    if (
      new Set(c.corporate.proposals.map((p) => p.id)).size !==
      c.corporate.proposals.length
    )
      fail("proposal IDs");
  }
  if (
    !c.intelligence ||
    new Set(c.intelligence.programmes.map((t) => t.id)).size !==
      c.intelligence.programmes.length
  )
    fail("intelligence registry");
  for (const t of c.intelligence.programmes) {
    if (
      !safeId(t.id) ||
      !["operations", "research", "commerce"].includes(t.department) ||
      (t.requires && !has("research", t.requires))
    )
      fail("programme references");
    finite(t.compute, "programme Compute", true);
  }
  for (const d of c.intelligence.dialogue) {
    if (!safeId(d.id) || typeof d.text !== "string") fail("AI dialogue");
    rule(d.when);
  }
  return c;
}
