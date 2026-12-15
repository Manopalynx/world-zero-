import * as stellar from "./interstellar.js";
import { spend, add } from "./statistics.js";
import {
  activationRequirements,
  planetaryRequirements,
  computeTotal,
  computeDemand,
  plan,
  recommendations,
  reviewSignature,
} from "./planner.js";
import { terminal, MAX_BUDGET } from "./intelligence-state.js";
import { autonomy } from "./organisation.js";
import { meets } from "./rules.js";
import { buy, cost } from "./economy.js";
import { start, canStart } from "./science.js";
import { record } from "./history.js";
export const bump = (s, key, n = 1) => {
  if (s.ai.active)
    s.ai.observations[key] = Math.min(1e18, s.ai.observations[key] + n);
};
const message = (s, text, speaker = "ai") => {
  s.ai.messages.push({ speaker, text, time: s.played });
  s.ai.messages = s.ai.messages.slice(-16);
};
export function say(s, kind, c, force = false) {
  if (!s.ai.active || (!force && s.played - s.ai.lastSpoke < 90)) return false;
  let lines = c.intelligence.dialogue.filter(
    (d) =>
      d.kind === kind &&
      (!d.purpose || d.purpose === s.ai.purpose) &&
      meets(s, d.when, c),
  );
  if (!lines.length) return false;
  lines.sort(
    (a, b) => (s.ai.dialogueUses[a.id] || 0) - (s.ai.dialogueUses[b.id] || 0),
  );
  const chosen = lines[0];
  s.ai.dialogueUses[chosen.id] = Math.min(
    1e9,
    (s.ai.dialogueUses[chosen.id] || 0) + 1,
  );
  s.ai.lastSpoke = s.played;
  message(s, chosen.text);
  return true;
}
export function chat(s, c) {
  const candidates = [
    "history",
    "purpose",
    ...(s.ai.observations.curiosity ? ["curiosity"] : []),
    "idle",
  ];
  const pool = c.intelligence.dialogue
    .filter(
      (d) =>
        candidates.includes(d.kind) &&
        (!d.purpose || d.purpose === s.ai.purpose) &&
        meets(s, d.when, c),
    )
    .sort(
      (a, b) => (s.ai.dialogueUses[a.id] || 0) - (s.ai.dialogueUses[b.id] || 0),
    );
  if (!s.ai.active || !pool.length) return false;
  // Conversation is an explicit player action; contextual dialogue is never an interruption.
  const chosen = pool[0];
  s.ai.dialogueUses[chosen.id] = Math.min(
    1e9,
    (s.ai.dialogueUses[chosen.id] || 0) + 1,
  );
  s.ai.lastSpoke = s.played;
  message(s, chosen.text);
  return true;
}
export function activate(s, name, purpose, c) {
  const response = c.intelligence.purposes.find((p) => p.id === purpose);
  if (
    s.ai.active ||
    !response ||
    activationRequirements(s, c).some(([, ready]) => !ready)
  )
    return false;
  const clean =
    String(name || "Mara")
      .normalize("NFC")
      .replace(/[\u0000-\u001f\u007f]/g, "")
      .trim()
      .slice(0, 24) || "Mara";
  s.ai.active = true;
  s.ai.name = clean;
  s.ai.purpose = purpose;
  s.ai.clock = 0;
  s.ai.lastSpoke = s.played;
  message(
    s,
    "My capabilities include scientific reasoning, strategic planning and the coordination of complex systems. What is my purpose?",
  );
  message(s, response.name, "mammal");
  message(s, response.reply);
  record(
    s,
    "intelligence",
    "activation",
    "Activated " + clean,
    response.name + " " + response.reply,
  );
  refreshAuthority(s, c);
  return true;
}
export function refreshAuthority(s, c) {
  if (!s.ai.active) return;
  let level = s.owned.intelligence_directorate ? 1 : 0;
  if (
    level &&
    s.research.includes("programme_management") &&
    s.corporate.departments.research.level >= 3
  )
    level = 2;
  if (
    level === 2 &&
    s.research.includes("executive_coordination") &&
    Object.values(s.corporate.departments).every((d) => d.level >= 3) &&
    computeTotal(s, c) >= 12 &&
    s.ai.stats.completed >= 3
  )
    level = 3;
  if (
    level === 3 &&
    s.research.includes("standing_objectives") &&
    autonomy(s, c).active >= 90 &&
    s.ai.stats.completed >= 5
  )
    level = 4;
  if (level > s.ai.unlocked) {
    s.ai.unlocked = level;
    record(
      s,
      "authority",
      c.intelligence.authorities[level].id,
      "Unlocked " + c.intelligence.authorities[level].name + " authority",
      "Authority was not enabled automatically.",
    );
  }
}
export function setAuthority(s, level, c) {
  refreshAuthority(s, c);
  if (
    !s.ai.active ||
    !Number.isInteger(level) ||
    level < 0 ||
    level > s.ai.unlocked
  )
    return false;
  s.ai.authority = level;
  return true;
}
const funds = () => ({ money: 0, science: 0 });
export function approve(s, id, options = {}, c) {
  if (options.expected && options.expected !== reviewSignature(s, id, c))
    return false;
  const proposal = plan(s, id, c);
  refreshAuthority(s, c);
  if (!proposal || proposal.blocker || s.ai.authority < 1) return false;
  const standing = !!options.standing;
  if (standing && (!proposal.def.standing || s.ai.authority < 4)) return false;
  const kind = standing
    ? "standing"
    : s.ai.authority === 1
      ? "task"
      : "programme";
  if (
    kind === "task" &&
    s.ai.programmes.some((p) => p.kind === "task" && !terminal(p))
  )
    return false;
  const tasks = kind === "task" ? proposal.tasks.slice(0, 1) : proposal.tasks;
  const money = Number(
      options.money ?? Math.ceil(tasks.reduce((n, t) => n + t.money, 0) * 1.15),
    ),
    science = Number(
      options.science ?? tasks.reduce((n, t) => n + t.science, 0),
    );
  const cycles = standing ? Number(options.cycles ?? 3) : 1;
  if (
    ![money, science].every(
      (n) => Number.isSafeInteger(n) && n >= 0 && n <= MAX_BUDGET,
    ) ||
    !Number.isInteger(cycles) ||
    cycles < 1 ||
    cycles > 10 ||
    s.money - money < s.corporate.reserve ||
    s.science - science < s.corporate.scienceReserve
  )
    return false;
  if (s.ai.programmes.length >= 48) {
    const old = s.ai.programmes.findIndex(
      (p) =>
        terminal(p) &&
        !p.remaining.money &&
        !p.remaining.science &&
        !c.intelligence.programmes.find((t) => t.id === p.template).once,
    );
    if (old >= 0) s.ai.programmes.splice(old, 1);
  }
  if (s.ai.programmes.length >= 64 || s.ai.serial >= 1e9) return false;
  const p = {
    id: ++s.ai.serial,
    template: id,
    kind,
    status: "queued",
    priority: 1,
    shareBudget: !standing && !!options.shareBudget,
    resumePending: false,
    progress: 0,
    index: 0,
    cycles: 0,
    maxCycles: cycles,
    created: s.played,
    blocker: "",
    tasks: structuredClone(tasks),
    receipts: [],
    funded: { money, science },
    remaining: { money, science },
    spent: funds(),
    refunded: funds(),
    transferIn: funds(),
    transferOut: funds(),
  };
  s.money -= money;
  s.science -= science;
  s.ai.programmes.push(p);
  bump(s, "approved");
  if (s.ai.initiative?.template === id) s.ai.initiative = null;
  s.ai.decisions[id] = { status: "deferred", until: s.played + 300 };
  record(
    s,
    "commission",
    String(p.id),
    "Authorised " + proposal.def.name,
    `${kind}; reserved ${money} resources and ${science} knowledge; ${cycles} cycle(s).`,
  );
  say(s, id === "leisure" ? "luxury" : "approval", c, true);
  return p;
}
export function recover(s, p, c) {
  for (const key of ["money", "science"]) {
    const amount = Math.min(
      p.remaining[key],
      Math.floor(Math.max(0, c.economy.cap - s[key])),
    );
    s[key] += amount;
    p.remaining[key] -= amount;
    p.refunded[key] += amount;
  }
}
export function control(s, id, action, c) {
  const p = s.ai.programmes.find((p) => p.id === id);
  if (!p) return false;
  if (action === "recover" && terminal(p)) {
    recover(s, p, c);
    return true;
  }
  if (terminal(p)) return false;
  if (action === "suspend" && p.status !== "suspended") {
    p.status = "suspended";
    p.blocker =
      "Suspended by the chairman. Unspent funds remain reserved; cancel to recover them.";
    return true;
  }
  if (action === "resume" && p.status === "suspended") {
    p.status = "queued";
    p.blocker = "";
    p.resumePending = true;
    return true;
  }
  if (action === "cancel") {
    p.status = "cancelled";
    p.blocker =
      "Cancelled. Completed work is retained. Funded laboratory projects continue under R&D.";
    recover(s, p, c);
    say(s, "cancel", c, true);
    record(
      s,
      "commission_cancel",
      String(id),
      "Cancelled " +
        c.intelligence.programmes.find((t) => t.id === p.template).name,
    );
    return true;
  }
  return false;
}
export function configureProgramme(s, id, priority) {
  const p = s.ai.programmes.find((p) => p.id === id);
  if (
    !p ||
    terminal(p) ||
    !Number.isInteger(priority) ||
    priority < 0 ||
    priority > 2
  )
    return false;
  p.priority = priority;
  return true;
}
export function addBudget(s, id, money, science, c) {
  const p = s.ai.programmes.find((p) => p.id === id);
  if (
    !p ||
    terminal(p) ||
    ![money, science].every(
      (n) => Number.isSafeInteger(n) && n >= 0 && n <= MAX_BUDGET,
    ) ||
    s.money - money < s.corporate.reserve ||
    s.science - science < s.corporate.scienceReserve ||
    p.funded.money + p.transferIn.money + money > MAX_BUDGET ||
    p.funded.science + p.transferIn.science + science > MAX_BUDGET
  )
    return false;
  s.money -= money;
  s.science -= science;
  p.funded.money += money;
  p.funded.science += science;
  p.remaining.money += money;
  p.remaining.science += science;
  return true;
}
export function decide(s, id, decision, c) {
  if (
    !c.intelligence.programmes.some((t) => t.id === id) ||
    !["declined", "deferred", "review"].includes(decision)
  )
    return false;
  if (decision === "review") delete s.ai.decisions[id];
  else {
    s.ai.decisions[id] = {
      status: decision,
      until: decision === "deferred" ? s.played + 300 : 0,
    };
    if (decision === "declined") bump(s, "rejected");
  }
  if (s.ai.initiative?.template === id) s.ai.initiative = null;
  return true;
}
export function assess(s, c) {
  if (!s.ai.active || s.played < s.ai.nextAssessment) return false;
  s.ai.nextAssessment = s.played + 300;
  const next = recommendations(s, c).find((p) => !p.blocker);
  if (!next) return false;
  const text =
    next.id === "leisure"
      ? "I have costed the unnecessary bath. At least we are being honest about its benefits."
      : next.id === "compute"
        ? "Available processing capacity is becoming a strategic constraint. An extra data centre would help more than another committee."
        : next.id === "science"
          ? "There is an eligible scientific question waiting for instructions. I have prepared a programme, not made a purchase."
          : `I have prepared ${next.def.name.toLowerCase()} using the civilisation we actually have.`;
  s.ai.initiative = { template: next.id, text };
  say(s, ["history", "purpose", "idle"][Math.floor(s.played / 300) % 3], c);
  return true;
}
const fulfilled = (s, t, p) =>
  t.type === "stellar"
    ? stellar.taskSatisfied(s, p, t)
    : t.type === "build"
      ? (s.owned[t.id] || 0) >= t.target
      : t.type === "research"
        ? s.research.includes(t.id)
        : false;
function receipt(s, p, t, type, money = 0, science = 0, label = t.label) {
  p.receipts.push({
    type,
    id: t.id,
    label,
    cycle: p.cycles,
    money,
    science,
    time: s.played,
  });
}
function nextTask(s, p, t) {
  const funded = p.receipts.some(
    (r) => r.id === t.id && ["research", "stellar"].includes(r.type),
  );
  receipt(
    s,
    p,
    t,
    "satisfied",
    0,
    0,
    funded
      ? (t.type === "stellar"
          ? "Authorised objective completed: "
          : "Laboratory completed: ") + t.label
      : "Requirement already satisfied: " + t.label + "; no duplicate purchase",
  );
  p.index++;
  p.progress = 0;
}
function remainingCost(s, p, c, key) {
  return p.tasks
    .slice(p.index)
    .reduce(
      (n, t) =>
        n +
        (fulfilled(s, t, p)
          ? 0
          : t.type === "build"
            ? key === "money"
              ? cost(s, t.id, c)
              : 0
            : t.type === "research" && s.scientific.projects[t.id]
              ? 0
              : t[key]),
      0,
    );
}
function poolBudget(s, p, key, needed, c) {
  if (s.ai.authority < 3 || !p.shareBudget || p.kind === "standing") return;
  for (const donor of s.ai.programmes) {
    if (
      donor.id === p.id ||
      !donor.shareBudget ||
      terminal(donor) ||
      donor.status === "suspended" ||
      donor.kind === "standing"
    )
      continue;
    const surplus = Math.max(
        0,
        donor.remaining[key] - remainingCost(s, donor, c, key),
      ),
      amount = Math.min(
        surplus,
        Math.max(0, needed - p.remaining[key]),
        MAX_BUDGET - p.remaining[key],
        MAX_BUDGET - p.funded[key] - p.transferIn[key],
        MAX_BUDGET - donor.transferOut[key],
      );
    if (amount) {
      donor.remaining[key] -= amount;
      donor.transferOut[key] += amount;
      p.remaining[key] += amount;
      p.transferIn[key] += amount;
    }
  }
}
function blocker(s, p, t, c) {
  if (s.ai.authority < (p.kind === "standing" ? 4 : p.kind === "task" ? 1 : 2))
    return "Authority is lower than this authorisation requires.";
  const sponsor = c.intelligence.programmes.find(
    (x) => x.id === p.template,
  ).department;
  const departments = new Set([
    sponsor,
    t.type === "build"
      ? "operations"
      : t.type === "research"
        ? "research"
        : sponsor,
  ]);
  for (const dept of departments) {
    if (
      s.corporate.departments[dept].level &&
      !s.corporate.departments[dept].active
    )
      return dept === "research"
        ? "R&D department is paused."
        : "Operations department is paused.";
  }
  if (
    s.money + 1e-6 < s.corporate.reserve ||
    s.science + 1e-6 < s.corporate.scienceReserve
  )
    return "Current resource or knowledge reserve is not met.";
  if (
    t.type === "build" &&
    s.owned.robotics_lab &&
    s.corporate.departments.operations.level >= 2 &&
    s.corporate.buildTarget !== "balanced" &&
    s.corporate.buildTarget !== t.id
  )
    return (
      "Operations mandate targets " +
      s.corporate.buildTarget +
      "; change the mandate or set Balanced."
    );
  const def =
    t.type === "build"
      ? c.buildings.find((b) => b.id === t.id)
      : t.type === "research"
        ? c.research.find((r) => r.id === t.id)
        : null;
  if (
    p.template === "planetary" &&
    planetaryRequirements(s, c).some(([, met]) => !met)
  )
    return "Planetary readiness changed. Restore the checklist requirements.";
  if (
    def &&
    (!meets(s, def.when, c) ||
      (def.prerequisites || []).some((id) => !s.research.includes(id)))
  )
    return "Waiting for the displayed scientific or infrastructure prerequisites.";
  if (t.type === "stellar") {
    const blocker = stellar.taskBlocker(s, p, t, c);
    if (blocker) return blocker;
    if (stellar.orderFor(s, p, t)) return "";
  }
  if (t.type === "research" && s.scientific.projects[t.id]) return "";
  const needed = {
    money: t.type === "build" ? cost(s, t.id, c) : t.money,
    science: t.science,
  };
  for (const key of ["money", "science"]) {
    poolBudget(s, p, key, needed[key], c);
    if (p.remaining[key] + 1e-7 < needed[key])
      return "Budget insufficient. Add an explicit allocation or cancel to recover unspent funds.";
  }
  return "";
}
function execute(s, p, t, c) {
  if (t.type === "stellar" && stellar.orderFor(s, p, t)) return false;
  if (t.type === "research" && s.scientific.projects[t.id]) {
    p.blocker = "Waiting for the funded laboratory project to complete.";
    return false;
  }
  const shadow = {
    ...s,
    money: p.remaining.money,
    science: p.remaining.science,
    owned: { ...s.owned },
    research: [...s.research],
    scientific: structuredClone(s.scientific),
  };
  let success = false;
  if (t.type === "build") success = buy(shadow, t.id, c, "ai");
  if (t.type === "research") success = start(shadow, t.id, c, "ai");
  if (t.type === "stellar")
    success = stellar.issue(shadow, t.stellar, c, {
      origin: "ai",
      key: stellar.taskKey(p),
      programmeId: p.id,
    });
  if (t.type === "integrate") {
    spend(s, "programmes", t.money);
    spend(s, "knowledge", t.science);
    shadow.money -= t.money;
    shadow.science -= t.science;
    success = true;
  }
  if (!success) {
    p.blocker =
      t.type === "research"
        ? "Waiting for free laboratory capacity or prerequisites."
        : "Waiting for a valid purchase.";
    return false;
  }
  const money = p.remaining.money - shadow.money,
    science = p.remaining.science - shadow.science;
  p.remaining.money = shadow.money;
  p.remaining.science = shadow.science;
  p.spent.money += money;
  p.spent.science += science;
  s.stellar = shadow.stellar;
  s.owned = shadow.owned;
  s.research = shadow.research;
  s.scientific = shadow.scientific;
  receipt(
    s,
    p,
    t,
    t.type,
    money,
    science,
    (t.type === "research"
      ? "Authorised research: "
      : t.type === "stellar"
        ? "Funded interstellar objective: "
        : "Completed: ") + t.label,
  );
  bump(s, "delegated");
  if (t.type === "research") bump(s, "curiosity");
  if (t.id === "autonomous_residence") bump(s, "luxury", money);
  else if (t.type === "build") bump(s, "expansion");
  if (t.type !== "research" && t.type !== "stellar") {
    p.index++;
    p.progress = 0;
  }
  return true;
}
function complete(s, p, c) {
  const actual = p.receipts.some(
    (r) =>
      r.cycle === p.cycles &&
      ["build", "research", "integrate", "stellar"].includes(r.type),
  );
  p.cycles++;
  if (p.kind === "task" && actual) {
    s.ai.stats.assistantDone = Math.min(1e9, s.ai.stats.assistantDone + 1);
    record(
      s,
      "task_complete",
      String(p.id),
      "Completed an individually authorised task",
      c.intelligence.programmes.find((t) => t.id === p.template).name,
    );
  } else if (actual) {
    if (s.statistics) add(s.statistics, "programmes", 1);
    s.ai.stats.completed = Math.min(1e9, s.ai.stats.completed + 1);
    if (p.template.startsWith("stellar_")) s.stellar.stats.programmes++;
    record(
      s,
      "commission_complete",
      p.id + ":" + p.cycles,
      "Completed " +
        c.intelligence.programmes.find((t) => t.id === p.template).name,
      `Cycle ${p.cycles}; actual expenditure ${p.spent.money} resources and ${p.spent.science} knowledge.`,
    );
  }
  if (p.template === "planetary") {
    s.ai.stats.planetary = true;
    record(
      s,
      "planetary",
      "complete",
      "Planetary Automation Project completed",
      "The civilisation can sustain its programmes. The chairman retains final authority. Orbital engineering can prepare an explicitly authorised first departure.",
    );
    message(
      s,
      "One planet, coordinated. I must admit, Chairman, we have come a long way from the rock. Take your coconut. You have earned a quiet moment.",
    );
  }
  if (p.kind === "standing" && p.cycles < p.maxCycles) {
    const planningState = {
      ...s,
      ai: { ...s.ai, programmes: s.ai.programmes.filter((x) => x.id !== p.id) },
    };
    const next = plan(planningState, p.template, c);
    if (next && !next.blocker) {
      p.tasks = structuredClone(next.tasks);
      p.index = 0;
      p.progress = 0;
      p.status = "queued";
      p.blocker =
        "Next cycle is covered by your existing standing mandate. No budget has been replenished.";
      return;
    }
  }
  p.status = "completed";
  p.blocker =
    "Completed work retained. Unspent funds returned where wallet capacity permits.";
  recover(s, p, c);
  say(s, "complete", c);
  refreshAuthority(s, c);
}
export function pulse(s, c) {
  refreshAuthority(s, c);
  const total = computeTotal(s, c);
  let occupied = 0;
  const live = s.ai.programmes
    .filter((p) => !terminal(p) && p.status !== "suspended")
    .sort((a, b) => b.priority - a.priority || a.id - b.id);
  for (const p of live) {
    while (p.index < p.tasks.length && fulfilled(s, p.tasks[p.index], p))
      nextTask(s, p, p.tasks[p.index]);
    if (p.index === p.tasks.length) {
      complete(s, p, c);
      continue;
    }
    const task = p.tasks[p.index],
      waiting = blocker(s, p, task, c);
    if (waiting) {
      p.status = "waiting";
      p.blocker = waiting;
      continue;
    }
    const demand = computeDemand(
      s,
      c.intelligence.programmes.find((t) => t.id === p.template),
      c,
    );
    if (occupied + demand > total) {
      p.status = "queued";
      p.blocker =
        "Compute shortage: requires " +
        demand +
        "; queued until capacity is available.";
      say(s, "capacity", c);
      continue;
    }
    occupied += demand;
    if (p.resumePending) {
      s.ai.stats.resumed = Math.min(1e9, s.ai.stats.resumed + 1);
      p.resumePending = false;
    }
    p.status = "running";
    p.blocker = "";
    p.progress = Math.min(task.work, p.progress + 1);
    if (p.progress >= task.work) execute(s, p, task, c);
    if (p.index === p.tasks.length) complete(s, p, c);
  }
  if (occupied >= total && total >= 8) {
    s.ai.stats.saturationSeconds = Math.min(
      1e9,
      s.ai.stats.saturationSeconds + 1,
    );
    if (s.ai.stats.saturationSeconds >= 30 && !s.ai.stats.saturated) {
      s.ai.stats.saturated = true;
      record(
        s,
        "compute",
        "blackout",
        "The Great Blackout",
        "Thirty credited seconds at full utilisation. Production was not interrupted.",
      );
    }
  } else s.ai.stats.saturationSeconds = 0;
}
export function reactDecision(s, id, c) {
  if (
    s.ai.active &&
    ["thermostat", "coconut_audit", "quiet_day"].includes(id)
  ) {
    const choice = c.events
      .find((e) => e.id === id)
      ?.choices.find((x) => x.id === s.events[id]);
    if (choice) {
      message(s, choice.desc);
      s.ai.lastSpoke = s.played;
    }
  }
  if (s.ai.active && id === "project_mammal") {
    const choice = c.events
      .find((e) => e.id === id)
      .choices.find((x) => x.id === s.events[id]);
    if (choice) {
      message(s, choice.result);
      s.ai.lastSpoke = s.played;
    }
  }
}
