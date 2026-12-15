import { personalComfort } from "./interstellar.js";
import { residenceComfort } from "./experience.js";
import { spend, income } from "./statistics.js";
import { available } from "./progression.js";
import { record } from "./history.js";
import { rate, knowledgeRate, earn } from "./economy.js";
export const chairmanDefaults = () => ({
  owned: [],
  equipped: { robe: "auto", accessory: "none", bath: "none", drink: "coconut" },
});
export const activitiesDefaults = () => ({
  records: {},
  active: null,
  feedback: "",
});
export const comfort = (s, c) =>
  personalComfort(s) +
  residenceComfort(s) +
  ([0, 25, 60][s.corporate.residence] || 0) +
  c.buildings.reduce((n, b) => n + (b.comfort || 0) * (s.owned[b.id] || 0), 0) +
  (c.cosmetics || [])
    .filter((x) => s.chairman.owned.includes(x.id))
    .reduce((n, x) => n + x.comfort, 0);
export function buyCosmetic(s, id, c) {
  const item = c.cosmetics.find((x) => x.id === id);
  if (
    !available(s, item, c) ||
    s.chairman.owned.includes(id) ||
    s.money < item.cost
  )
    return false;
  s.money -= item.cost;
  spend(s, "luxury", item.cost);
  s.chairman.owned.push(id);
  s.chairman.equipped[item.slot] = id;
  record(s, "comfort", id, "Acquired " + item.name, item.desc);
  return true;
}
export function equip(s, id, c) {
  if (!s.chairman.owned.includes(id)) return false;
  const item = c.cosmetics.find((x) => x.id === id);
  s.chairman.equipped[item.slot] = id;
  return true;
}
export function startActivity(s, id, c) {
  const def = c.activities.find((a) => a.id === id),
    previous = s.activities.records[id];
  if (
    s.activities.active ||
    !available(s, def, c) ||
    (previous && s.played - previous.last < def.cooldown)
  )
    return false;
  const variant = previous?.completed || 0;
  s.activities.active = {
    id,
    step: 0,
    lamps: [
      [0, 1],
      [0, 2, 4],
      [1, 3],
      [0, 1, 3],
      [1, 2, 5],
      [0, 3, 4],
    ][variant % 6].reduce((state, i) => state ^ [35, 7, 14, 28, 56, 49][i], 63),
  };
  s.activities.feedback = "";
  return true;
}
export function activityQuestion(s, c) {
  const a = s.activities.active;
  if (!a || a.id !== "patterns") return null;
  const completed = s.activities.records[a.id]?.completed || 0;
  return c.patterns[(completed * 3 + a.step) % c.patterns.length];
}
export function activityMove(s, value, c) {
  const active = s.activities.active;
  if (!active || !Number.isInteger(value)) return false;
  const def = c.activities.find((x) => x.id === active.id);
  let complete = false;
  if (def.kind === "patterns") {
    const q = activityQuestion(s, c);
    if (value < 0 || value >= q.answers.length) return false;
    if (value !== q.correct) {
      s.activities.feedback = "Try again. " + q.explanation;
      return false;
    }
    active.step++;
    s.activities.feedback = "Correct. " + q.explanation;
    complete = active.step >= 3;
  }
  if (def.kind === "circuits") {
    if (value < 0 || value > 5) return false;
    active.lamps ^= [35, 7, 14, 28, 56, 49][value];
    s.activities.feedback =
      active.lamps === 63
        ? "The training network is stable. No real production was interrupted."
        : "The switch flips its lamp and its two neighbours. Aim for all six lit.";
    complete = active.lamps === 63;
  }
  if (!complete) return false;
  const reward = def.reward;
  let amount;
  if (reward.science) {
    amount = Math.min(
      reward.cap,
      Math.max(reward.science, knowledgeRate(s, c) * reward.knowledgeSeconds),
    );
    const before = s.science;
    s.science = Math.min(c.economy.cap, s.science + amount);
    amount = s.science - before;
    income(s, 0, amount);
  } else {
    amount = Math.min(
      reward.cap,
      Math.max(reward.resources, rate(s, c) * reward.productionSeconds),
    );
    const before = s.money;
    earn(s, amount, c);
    amount = s.money - before;
  }
  const old = s.activities.records[def.id]?.completed || 0;
  s.activities.records[def.id] = {
    completed: Math.min(Number.MAX_SAFE_INTEGER, old + 1),
    last: s.played,
  };
  s.activities.active = null;
  s.activities.feedback = `${def.name} completed. +${Math.floor(amount)} ${reward.science ? "knowledge" : "resources"}.`;
  record(
    s,
    "activity",
    def.id,
    "Completed " + def.name,
    "Optional scientific fieldwork; no production was put at risk.",
  );
  return true;
}
