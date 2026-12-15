import { SPECIALISATIONS } from "../data/interstellar.js";
export const MAX_BUDGET = 1e15;
export const aiDefaults = () => ({
  active: false,
  name: "Mara",
  purpose: null,
  authority: 0,
  unlocked: 0,
  clock: 0,
  serial: 0,
  programmes: [],
  decisions: {},
  nextAssessment: 0,
  initiative: null,
  stats: {
    completed: 0,
    assistantDone: 0,
    resumed: 0,
    saturated: false,
    saturationSeconds: 0,
    planetary: false,
  },
  observations: {
    manual: 0,
    curiosity: 0,
    luxury: 0,
    expansion: 0,
    delegated: 0,
    approved: 0,
    rejected: 0,
  },
  dialogueUses: {},
  messages: [],
  lastSpoke: -120,
});
export const terminal = (p) => ["completed", "cancelled"].includes(p.status);
export function taskLocked(s, type, id) {
  return (
    !!s.ai?.active &&
    s.ai.programmes.some(
      (p) =>
        !terminal(p) &&
        p.tasks.slice(p.index).some((t) => t.type === type && t.id === id),
    )
  );
}
export function validAI(a, c, num, played, stellar) {
  const obj = (v) =>
    v &&
    typeof v === "object" &&
    !Array.isArray(v) &&
    Object.getPrototypeOf(v) === Object.prototype;
  const integer = (n, max = 1e9) => Number.isInteger(n) && n >= 0 && n <= max;
  const money = (x) =>
    obj(x) &&
    [x.money, x.science].every(
      (n) => Number.isSafeInteger(n) && n >= 0 && n <= MAX_BUDGET,
    );
  if (
    !obj(a) ||
    typeof a.active !== "boolean" ||
    typeof a.name !== "string" ||
    a.name.length < 1 ||
    a.name.length > 24 ||
    /[\u0000-\u001f\u007f]/.test(a.name) ||
    ![null, "wealth", "labour", "warmth", "existence"].includes(a.purpose) ||
    a.active !== !!a.purpose ||
    !integer(a.authority, 4) ||
    !integer(a.unlocked, 4) ||
    a.authority > a.unlocked ||
    !num(a.clock) ||
    a.clock >= 1 ||
    !integer(a.serial) ||
    !num(a.nextAssessment) ||
    !Number.isFinite(a.lastSpoke) ||
    a.lastSpoke < -120 ||
    a.lastSpoke > played ||
    !obj(a.stats) ||
    !obj(a.observations) ||
    !obj(a.dialogueUses) ||
    !obj(a.decisions)
  )
    return false;
  if (
    !["completed", "assistantDone", "resumed", "saturationSeconds"].every((k) =>
      integer(a.stats[k]),
    ) ||
    !["saturated", "planetary"].every((k) => typeof a.stats[k] === "boolean") ||
    ![
      "manual",
      "curiosity",
      "luxury",
      "expansion",
      "delegated",
      "approved",
      "rejected",
    ].every((k) => num(a.observations[k]))
  )
    return false;
  if (
    Object.entries(a.dialogueUses).some(
      ([id, n]) =>
        !c.intelligence.dialogue.some((d) => d.id === id) || !integer(n),
    )
  )
    return false;
  if (
    Object.entries(a.decisions).some(
      ([id, d]) =>
        !c.intelligence.programmes.some((p) => p.id === id) ||
        !obj(d) ||
        !["declined", "deferred"].includes(d.status) ||
        !num(d.until),
    )
  )
    return false;
  if (
    a.initiative !== null &&
    (!obj(a.initiative) ||
      typeof a.initiative.text !== "string" ||
      a.initiative.text.length > 500 ||
      !c.intelligence.programmes.some((p) => p.id === a.initiative.template))
  )
    return false;
  if (
    !Array.isArray(a.messages) ||
    a.messages.length > 16 ||
    a.messages.some(
      (m) =>
        !obj(m) ||
        !["ai", "mammal"].includes(m.speaker) ||
        typeof m.text !== "string" ||
        m.text.length > 800 ||
        !num(m.time) ||
        m.time > played,
    )
  )
    return false;
  if (
    !Array.isArray(a.programmes) ||
    a.programmes.length > 64 ||
    new Set(a.programmes.map((p) => p.id)).size !== a.programmes.length
  )
    return false;
  if (
    !a.active &&
    (a.authority ||
      a.unlocked ||
      a.serial ||
      a.programmes.length ||
      a.messages.length)
  )
    return false;
  for (const p of a.programmes) {
    const template = c.intelligence.programmes.find((t) => t.id === p.template);
    if (
      !obj(p) ||
      !template ||
      !integer(p.id) ||
      p.id < 1 ||
      p.id > a.serial ||
      !["task", "programme", "standing"].includes(p.kind) ||
      ![
        "queued",
        "running",
        "waiting",
        "suspended",
        "completed",
        "cancelled",
      ].includes(p.status) ||
      !integer(p.priority, 2) ||
      typeof p.shareBudget !== "boolean" ||
      (p.kind === "standing" && (!template.standing || p.shareBudget)) ||
      typeof p.resumePending !== "boolean" ||
      !num(p.progress) ||
      p.progress > 3600 ||
      !integer(p.index) ||
      !integer(p.cycles, 10) ||
      !integer(p.maxCycles, 10) ||
      p.maxCycles < 1 ||
      p.cycles > p.maxCycles ||
      !num(p.created) ||
      p.created > played ||
      typeof p.blocker !== "string" ||
      p.blocker.length > 300
    )
      return false;
    if (
      ![
        "funded",
        "remaining",
        "spent",
        "refunded",
        "transferIn",
        "transferOut",
      ].every((k) => money(p[k]))
    )
      return false;
    for (const key of ["money", "science"])
      if (
        p.funded[key] + p.transferIn[key] > MAX_BUDGET ||
        Math.abs(
          p.funded[key] +
            p.transferIn[key] -
            p.transferOut[key] -
            p.remaining[key] -
            p.spent[key] -
            p.refunded[key],
        ) > Math.max(0.001, p.funded[key] * 1e-12)
      )
        return false;
    if (
      !Array.isArray(p.tasks) ||
      !p.tasks.length ||
      p.tasks.length > 5 ||
      p.index > p.tasks.length ||
      !Array.isArray(p.receipts) ||
      p.receipts.length > 100
    )
      return false;
    for (const t of p.tasks)
      if (
        !obj(t) ||
        !["build", "research", "integrate", "stellar"].includes(t.type) ||
        typeof t.label !== "string" ||
        t.label.length > 200 ||
        !num(t.work) ||
        t.work < 1 ||
        t.work > 3600 ||
        !num(t.money) ||
        !num(t.science) ||
        !integer(t.target, 10000) ||
        t.target < 1 ||
        (t.type === "build" && !c.buildings.some((b) => b.id === t.id)) ||
        (t.type === "research" && !c.research.some((r) => r.id === t.id)) ||
        (t.type === "stellar" &&
          (!obj(t.stellar) ||
            !/^stellar_[a-z_-]+-s[0-9]+$/.test(t.id) ||
            ![
              "survey",
              "investigate",
              "colonise",
              "develop",
              "relay",
              "node",
              "route",
              "validation",
            ].includes(t.stellar.kind) ||
            !/^s([0-9]|1[0-5])$/.test(t.stellar.system) ||
            !num(t.duration) ||
            t.duration > 28800 ||
            (["survey", "investigate", "colonise", "route"].includes(
              t.stellar.kind,
            ) &&
              (!integer(t.stellar.fleet) ||
                !Array.isArray(stellar?.fleets) ||
                !stellar.fleets.some(
                  (f) => f.id === t.stellar.fleet && f.owner === "player",
                ))) ||
            (t.stellar.kind === "develop" &&
              (!integer(t.stellar.target, 4) ||
                t.stellar.target < 2 ||
                !SPECIALISATIONS.some(
                  (v) => v.id === t.stellar.specialisation,
                ))) ||
            (t.stellar.kind === "route" &&
              (!integer(t.stellar.amount, 1000) ||
                t.stellar.amount < 1 ||
                !integer(t.stellar.trips, 10) ||
                t.stellar.trips < 1 ||
                !/^s([0-9]|1[0-5])$/.test(t.stellar.from))))) ||
        (t.type === "integrate" &&
          !["orbital_study", "planetary_validation"].includes(t.id))
      )
        return false;
    for (const key of ["money", "science"])
      if (p.receipts.reduce((n, r) => n + r[key], 0) !== p.spent[key])
        return false;
    for (const r of p.receipts)
      if (
        !obj(r) ||
        typeof r.label !== "string" ||
        r.label.length > 250 ||
        !integer(r.cycle, 9) ||
        !["build", "research", "integrate", "stellar", "satisfied"].includes(
          r.type,
        ) ||
        typeof r.id !== "string" ||
        r.id.length > 80 ||
        !num(r.money) ||
        !num(r.science) ||
        !num(r.time) ||
        r.time > played
      )
        return false;
  }
  return true;
}
