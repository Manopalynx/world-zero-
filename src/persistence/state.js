import { stellarDefaults, validStellar } from "../systems/stellar-state.js";
import { experienceDefaults, validExperience } from "../systems/experience.js";
import { statisticsDefaults, validStatistics } from "../systems/statistics.js";
import { aiDefaults, validAI } from "../systems/intelligence-state.js";
import { scientificDefaults } from "../systems/science.js";
import { chairmanDefaults, activitiesDefaults } from "../systems/leisure.js";
import { synchronise } from "../systems/history.js";
import { eraIndex } from "../systems/progression.js";
import {
  autonomy,
  corporateDefaults,
  DEPARTMENT_IDS,
} from "../systems/organisation.js";
export const SAVE_VERSION = 8;
export const SAVE_KEY = "world-zero-mammal";
export const LEGACY_KEYS = ["world-zero-mammal-v2", "world-zero-mammal-v1"];
export function fresh(c, now = Date.now()) {
  return {
    version: SAVE_VERSION,
    contentVersion: c.revision,
    stellar: stellarDefaults(now),
    experience: experienceDefaults(),
    statistics: statisticsDefaults(),
    ai: aiDefaults(),
    scientific: scientificDefaults(),
    chairman: chairmanDefaults(),
    activities: activitiesDefaults(),
    chronicle: [],
    corporate: corporateDefaults(),
    money: 0,
    total: 0,
    taps: 0,
    science: 0,
    owned: Object.fromEntries(c.buildings.map((b) => [b.id, 0])),
    research: [],
    events: {},
    awards: [],
    policies: Object.fromEntries(c.policies.map((p) => [p.id, false])),
    priority: c.priorities[0].id,
    challenges: Object.fromEntries(
      c.challenges.map((x) => [x.id, { completed: 0, lastStarted: null }]),
    ),
    activeChallenge: null,
    ascension: {
      count: 0,
      points: 0,
      totalPoints: 0,
      totalResources: 0,
      upgrades: [],
    },
    last: now,
    played: 0,
  };
}
const record = (v) =>
  !!v &&
  typeof v === "object" &&
  !Array.isArray(v) &&
  Object.getPrototypeOf(v) === Object.prototype;
const list = (v, ids) =>
  Array.isArray(v) &&
  new Set(v).size === v.length &&
  v.every((id) => ids.includes(id));
export function valid(s, c) {
  const num = (n, max = c.economy.cap) =>
    Number.isFinite(n) && n >= 0 && n <= max;
  const count = (n) => Number.isSafeInteger(n) && n >= 0;
  const ids = (key) => c[key].map((x) => x.id);
  if (
    !record(s) ||
    s.version !== SAVE_VERSION ||
    !Number.isInteger(s.contentVersion) ||
    s.contentVersion < 1 ||
    s.contentVersion > c.revision
  )
    return false;
  if (
    !["money", "total", "science", "played"].every((k) => num(s[k])) ||
    s.money > s.total ||
    !count(s.taps) ||
    !count(s.last)
  )
    return false;
  if (
    !record(s.owned) ||
    Object.keys(s.owned).some((id) => !ids("buildings").includes(id)) ||
    c.buildings.some(
      (b) => !(b.id in s.owned) && (b.introduced || 1) <= s.contentVersion,
    ) ||
    Object.values(s.owned).some((n) => !count(n) || n > c.economy.buildingLimit)
  )
    return false;
  if (
    !list(s.research, ids("research")) ||
    !list(s.awards, ids("achievements")) ||
    !record(s.events) ||
    Object.entries(s.events).some(
      ([id, choice]) =>
        !c.events
          .find((e) => e.id === id)
          ?.choices.some((x) => x.id === choice),
    )
  )
    return false;
  if (
    !record(s.policies) ||
    c.policies.some(
      (p) => !(p.id in s.policies) && (p.introduced || 1) <= s.contentVersion,
    ) ||
    Object.entries(s.policies).some(
      ([id, value]) =>
        !ids("policies").includes(id) || typeof value !== "boolean",
    ) ||
    !ids("priorities").includes(s.priority)
  )
    return false;
  if (
    !record(s.challenges) ||
    c.challenges.some(
      (x) => !(x.id in s.challenges) && (x.introduced || 1) <= s.contentVersion,
    ) ||
    Object.entries(s.challenges).some(
      ([id, value]) =>
        !ids("challenges").includes(id) ||
        !record(value) ||
        !count(value.completed) ||
        (value.lastStarted !== null && !count(value.lastStarted)),
    )
  )
    return false;
  if (s.activeChallenge !== null) {
    const a = s.activeChallenge,
      def = c.challenges.find((x) => x.id === a?.id);
    if (
      !record(a) ||
      !def ||
      !s.challenges[a.id] ||
      !count(a.progress) ||
      a.progress >= def.target ||
      !count(a.endsAt)
    )
      return false;
  }
  const p = s.ascension;
  if (
    !record(p) ||
    !count(p.count) ||
    !num(p.points) ||
    !num(p.totalPoints) ||
    p.points > p.totalPoints ||
    !num(p.totalResources) ||
    !list(
      p.upgrades,
      c.prestige.upgrades.map((u) => u.id),
    )
  )
    return false;
  const org = s.corporate;
  if (
    !record(org) ||
    !record(org.departments) ||
    Object.keys(org.departments).length !== 3 ||
    DEPARTMENT_IDS.some(
      (id) =>
        !record(org.departments[id]) ||
        !count(org.departments[id].level) ||
        org.departments[id].level > 3 ||
        typeof org.departments[id].active !== "boolean",
    ) ||
    ![
      org.reserve,
      org.scienceReserve,
      org.officeSeconds,
      org.nextProposalAt,
    ].every((x) => num(x)) ||
    !count(org.residence) ||
    org.residence > 2 ||
    !["catalog", "cheapest", "corporate"].includes(org.researchPriority) ||
    !(
      org.buildTarget === "balanced" ||
      ids("buildings").includes(org.buildTarget)
    ) ||
    !record(org.proposals)
  )
    return false;
  if (
    Object.entries(org.proposals).some(
      ([id, r]) =>
        !c.corporate?.proposals.some((p) => p.id === id) ||
        !record(r) ||
        !["pending", "deferred", "approved", "declined", "withdrawn"].includes(
          r.status,
        ) ||
        !num(r.until),
    )
  )
    return false;
  if (
    Object.values(org.proposals).filter((p) => p.status === "pending").length >
    1
  )
    return false;
  for (const group of new Set(c.corporate?.proposals.map((p) => p.group) || []))
    if (
      c.corporate.proposals.filter(
        (p) => p.group === group && org.proposals[p.id]?.status === "approved",
      ).length > 1
    )
      return false;
  const science = s.scientific,
    chairman = s.chairman,
    activities = s.activities;
  if (
    !record(science) ||
    ![0, 30, 60, 90].includes(science.autonomyBaseline) ||
    !["balanced", ...c.disciplines.map((d) => d.id)].includes(
      science.priority,
    ) ||
    !list(
      science.seenEras,
      c.eras.filter((e) => !e.future).map((e) => e.id),
    ) ||
    !record(science.projects)
  )
    return false;
  let allocation = 0;
  for (const [id, p] of Object.entries(science.projects)) {
    const t = c.research.find((t) => t.id === id);
    if (
      !t?.project ||
      s.research.includes(id) ||
      !record(p) ||
      !num(p.progress) ||
      p.progress >= t.project.work ||
      !count(p.allocation) ||
      p.allocation < 1 ||
      p.allocation > (s.ai?.active ? 10 : 6) ||
      typeof p.paused !== "boolean" ||
      !num(p.paid)
    )
      return false;
    if (!p.paused) allocation += p.allocation;
  }
  if (allocation > (s.ai?.active ? 10 : 6)) return false;
  if (
    !record(chairman) ||
    !list(
      chairman.owned,
      c.cosmetics.map((x) => x.id),
    ) ||
    !record(chairman.equipped)
  )
    return false;
  for (const [slot, defaultValue] of Object.entries({
    robe: "auto",
    accessory: "none",
    bath: "none",
    drink: "coconut",
  })) {
    const id = chairman.equipped[slot];
    if (
      id !== defaultValue &&
      !(
        chairman.owned.includes(id) &&
        c.cosmetics.some((x) => x.id === id && x.slot === slot)
      )
    )
      return false;
  }
  if (
    !record(activities) ||
    !record(activities.records) ||
    typeof activities.feedback !== "string" ||
    activities.feedback.length > 1000
  )
    return false;
  if (
    Object.entries(activities.records).some(
      ([id, r]) =>
        !c.activities.some((x) => x.id === id) ||
        !record(r) ||
        !count(r.completed) ||
        !num(r.last) ||
        r.last > s.played,
    )
  )
    return false;
  if (activities.active !== null) {
    const a = activities.active;
    if (
      !record(a) ||
      !c.activities.some((x) => x.id === a.id) ||
      !count(a.step) ||
      a.step > 2 ||
      !count(a.lamps) ||
      a.lamps > 63
    )
      return false;
  }
  if (
    !Array.isArray(s.chronicle) ||
    s.chronicle.length > 2000 ||
    new Set(s.chronicle.map((e) => e.id)).size !== s.chronicle.length ||
    s.chronicle.some(
      (e) =>
        !record(e) ||
        !count(e.run) ||
        e.run > s.ascension.count ||
        typeof e.id !== "string" ||
        e.id.length > 180 ||
        typeof e.kind !== "string" ||
        e.kind.length > 40 ||
        typeof e.subject !== "string" ||
        e.subject.length > 150 ||
        typeof e.text !== "string" ||
        e.text.length > 500 ||
        typeof e.detail !== "string" ||
        e.detail.length > 1000 ||
        typeof e.migrated !== "boolean" ||
        (e.elapsed !== null &&
          (!num(e.elapsed) ||
            (e.run === s.ascension.count && e.elapsed > s.played))),
    )
  )
    return false;
  return (
    validAI(s.ai, c, num, s.played, s.stellar) &&
    validExperience(s.experience, s) &&
    validStatistics(s.statistics, s) &&
    validStellar(s.stellar, s)
  );
}
export function normalise(s, c) {
  const n = fresh(c, s.last);
  for (const key of ["money", "total", "taps", "science", "played", "priority"])
    n[key] = s[key];
  Object.assign(n.owned, s.owned);
  n.stellar = structuredClone(s.stellar);
  n.experience = structuredClone(s.experience);
  n.statistics = structuredClone(s.statistics);
  n.ai = structuredClone(s.ai);
  n.corporate = structuredClone(s.corporate);
  n.scientific = structuredClone(s.scientific);
  n.chairman = structuredClone(s.chairman);
  n.activities = structuredClone(s.activities);
  n.chronicle = structuredClone(s.chronicle);
  n.research = [...s.research];
  n.events = { ...s.events };
  n.awards = [...s.awards];
  Object.assign(n.policies, s.policies);
  for (const [id, value] of Object.entries(s.challenges))
    n.challenges[id] = {
      completed: value.completed,
      lastStarted: value.lastStarted,
    };
  n.activeChallenge = s.activeChallenge
    ? {
        id: s.activeChallenge.id,
        progress: s.activeChallenge.progress,
        endsAt: s.activeChallenge.endsAt,
      }
    : null;
  n.ascension = { ...s.ascension, upgrades: [...s.ascension.upgrades] };
  return n;
}
export function migrateV2(old, c) {
  const n = fresh(c);
  for (const key of ["money", "total", "taps", "science", "last", "played"])
    n[key] = old[key];
  if (
    !record(old.owned) ||
    !Array.isArray(old.research) ||
    !Array.isArray(old.awards) ||
    !record(old.policies) ||
    ![null, "share", "monetise", "mine"].includes(old.choice) ||
    !Number.isSafeInteger(old.frenzies) ||
    old.frenzies < 0 ||
    !Number.isSafeInteger(old.lastFrenzy) ||
    old.lastFrenzy < 0
  )
    return null;
  if (
    c.buildings.some(
      (b) => (b.introduced || 1) === 1 && !(b.id in old.owned),
    ) ||
    c.policies.some((p) => (p.introduced || 1) === 1 && !(p.id in old.policies))
  )
    return null;
  Object.assign(n.owned, old.owned);
  n.research = [...old.research];
  n.awards = [...old.awards];
  Object.assign(n.policies, old.policies);
  n.priority = old.priority;
  if (old.choice !== null) n.events.soup = old.choice;
  n.challenges.frenzy = {
    completed: old.frenzies,
    lastStarted: old.lastFrenzy || null,
  };
  n.statistics = statisticsDefaults(n);
  seedHistory(n, c);
  return valid(n, c) ? normalise(n, c) : null;
}
export function migrateV1(old, c) {
  if (
    !old ||
    ![null, 0, 1, 2].includes(old.choice) ||
    !Array.isArray(old.owned) ||
    old.owned.length !== 6 ||
    !old.owned.every(
      (n) => Number.isInteger(n) && n >= 0 && n <= c.economy.buildingLimit,
    ) ||
    !Array.isArray(old.tech) ||
    old.tech.length !== 3 ||
    old.tech.some((v) => typeof v !== "boolean")
  )
    return null;
  const s = fresh(c);
  for (const k of ["money", "total", "taps", "science", "last"]) s[k] = old[k];
  ["fire", "village", "bath", "farm", "workshop", "factory"].forEach(
    (id, i) => (s.owned[id] = old.owned[i]),
  );
  if (old.tech[0]) s.research.push("tools");
  if (old.tech[1]) s.research.push("crops");
  if (old.tech[2]) s.research.push("delegation");
  if (old.choice !== null)
    s.events.soup = ["share", "monetise", "mine"][old.choice];
  s.statistics = statisticsDefaults(s);
  seedHistory(s, c);
  return valid(s, c) ? s : null;
}
export function decodeSave(input, c) {
  try {
    const old = typeof input === "string" ? JSON.parse(input) : input;
    if (old?.version > SAVE_VERSION)
      return { ok: false, error: "This save comes from a newer game version." };
    const state =
      old?.version === 7
        ? migrateV7(old, c)
        : old?.version === 6
          ? migrateV6(old, c)
          : old?.version === 5
            ? migrateV5(old, c)
            : old?.version === 4
              ? migrateV4(old, c)
              : old?.version === 3
                ? migrateV3(old, c)
                : old?.version === SAVE_VERSION
                  ? valid(old, c)
                    ? normalise(old, c)
                    : null
                  : old?.version === 2
                    ? migrateV2(old, c)
                    : old?.version === undefined
                      ? migrateV1(old, c)
                      : null;
    return state
      ? {
          ok: true,
          state,
          migrated:
            old.version !== SAVE_VERSION || old.contentVersion !== c.revision,
        }
      : {
          ok: false,
          error: "Save data is invalid or uses unsupported content.",
        };
  } catch {
    return { ok: false, error: "The save file is not valid JSON." };
  }
}

export function migrateV3(old, c) {
  const upgraded = { ...old, version: 4, corporate: corporateDefaults() };
  return migrateV4(upgraded, c);
}

export function seedHistory(s, c) {
  s.chronicle = [];
  s.scientific.autonomyBaseline =
    [90, 60, 30].find((value) => autonomy(s, c).active >= value) || 0;
  s.scientific.seenEras = c.eras.slice(0, eraIndex(s, c) + 1).map((e) => e.id);
  synchronise(s, c, true);
}
export function migrateV4(old, c) {
  const upgraded = {
    ...old,
    version: 5,
    scientific: scientificDefaults(),
    chairman: chairmanDefaults(),
    activities: activitiesDefaults(),
    chronicle: [],
  };
  seedHistory(upgraded, c);
  return migrateV5(upgraded, c);
}

export function migrateV5(old, c) {
  const upgraded = { ...old, version: 6, ai: aiDefaults() };
  return migrateV6(upgraded, c);
}

export function migrateV6(old, c) {
  const upgraded = {
    ...old,
    version: 7,
    experience: experienceDefaults(),
    statistics: statisticsDefaults(old),
  };
  upgraded.statistics.production.pop();
  upgraded.statistics.eraSeconds.pop();
  return migrateV7(upgraded, c);
}

export function migrateV7(old, c) {
  const upgraded = { ...old, version: 8, stellar: stellarDefaults(old.last) };
  if (!old.statistics) return null;
  upgraded.statistics = structuredClone(old.statistics);
  for (const key of ["production", "eraSeconds"]) {
    if (
      !Array.isArray(upgraded.statistics[key]) ||
      upgraded.statistics[key].length !== 5
    )
      return null;
    upgraded.statistics[key].push(0);
  }
  if (!Array.isArray(upgraded.statistics.samples)) return null;
  for (const p of upgraded.statistics.samples) {
    if (!Array.isArray(p.production) || p.production.length !== 5) return null;
    p.production.push(0);
  }
  upgraded.statistics.spending.interstellar = 0;
  return valid(upgraded, c) ? normalise(upgraded, c) : null;
}
