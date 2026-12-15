import { meets } from "./rules.js";
import { STELLAR_CONVERSATIONS } from "../data/interstellar.js";
const TOPICS = [...CONVERSATIONS, ...STELLAR_CONVERSATIONS];
import { DECOR, CONVERSATIONS } from "../data/experience.js";
import { available } from "./progression.js";
import { spend } from "./statistics.js";
import { record } from "./history.js";
export const PANELS = [
  "dashboard",
  "automation",
  "investments",
  "achievements",
  "proposals",
  "ascension",
  "chairman",
  "chronicle",
  "directorate",
  "residence",
  "statistics",
  "conversations",
  "stellar",
];
export const experienceDefaults = () => ({
  build: {
    query: "",
    sort: "era",
    affordable: false,
    unlocked: false,
    quantity: "1",
    collapsed: [],
  },
  panel: "dashboard",
  scroll: {},
  audio: { ambience: 25, effects: 35, muted: true },
  residence: {
    owned: [],
    placements: { left: "none", centre: "none", right: "none" },
    bath: "auto",
    layout: "terrace",
    trophy: "none",
  },
  conversations: {},
});
export function validExperience(x, s) {
  const object = (o) =>
    !!o &&
    typeof o === "object" &&
    !Array.isArray(o) &&
    Object.getPrototypeOf(o) === Object.prototype;
  if (
    !object(x) ||
    !object(x.build) ||
    !object(x.scroll) ||
    !object(x.audio) ||
    !object(x.residence) ||
    !object(x.conversations)
  )
    return false;
  const b = x.build,
    r = x.residence,
    a = x.audio;
  if (
    typeof b.query !== "string" ||
    b.query.length > 100 ||
    !["era", "price", "production", "efficiency"].includes(b.sort) ||
    !["1", "10", "max"].includes(b.quantity) ||
    typeof b.affordable !== "boolean" ||
    typeof b.unlocked !== "boolean" ||
    !Array.isArray(b.collapsed) ||
    new Set(b.collapsed).size !== b.collapsed.length ||
    b.collapsed.some((i) => !Number.isInteger(i) || i < 0 || i > 5) ||
    !PANELS.includes(x.panel) ||
    Object.entries(x.scroll).some(
      ([k, v]) =>
        !["world", "build", "research", "story", ...PANELS].includes(k) ||
        !Number.isFinite(v) ||
        v < 0 ||
        v > 1e7,
    ) ||
    typeof a.muted !== "boolean" ||
    ![a.ambience, a.effects].every(
      (v) => Number.isFinite(v) && v >= 0 && v <= 100,
    )
  )
    return false;
  if (
    !Array.isArray(r.owned) ||
    new Set(r.owned).size !== r.owned.length ||
    r.owned.some((id) => !DECOR.some((d) => d.id === id)) ||
    !object(r.placements) ||
    !["terrace", "courtyard", "conservatory"].includes(r.layout) ||
    !["none", "soup", "science", "planetary"].includes(r.trophy) ||
    (r.trophy === "soup" && !s.events.soup) ||
    (r.trophy === "science" && !s.research.includes("intelligent_systems")) ||
    (r.trophy === "planetary" && !s.ai.stats.planetary) ||
    (r.bath !== "auto" &&
      !DECOR.some(
        (d) => d.id === r.bath && d.kind === "bath" && r.owned.includes(d.id),
      ))
  )
    return false;
  const positions = ["left", "centre", "right"];
  if (
    Object.keys(r.placements).length !== 3 ||
    positions.some(
      (k) =>
        r.placements[k] !== "none" &&
        !DECOR.some(
          (d) =>
            d.id === r.placements[k] &&
            d.kind !== "bath" &&
            r.owned.includes(d.id),
        ),
    ) ||
    new Set(Object.values(r.placements).filter((id) => id !== "none")).size !==
      Object.values(r.placements).filter((id) => id !== "none").length
  )
    return false;
  return Object.entries(x.conversations).every(
    ([id, v]) =>
      object(v) &&
      TOPICS.some(
        (t) => t.id === id && t.choices.some((c) => c[0] === v.choice),
      ) &&
      Number.isFinite(v.time) &&
      v.time >= 0 &&
      v.time <= s.played,
  );
}
export const residenceComfort = (s) =>
  DECOR.filter((d) => s.experience.residence.owned.includes(d.id)).reduce(
    (n, d) => n + d.comfort,
    0,
  );
export function buyDecor(s, id, c) {
  const d = DECOR.find((d) => d.id === id),
    r = s.experience.residence;
  if (
    !d ||
    !available(s, d, c) ||
    r.owned.includes(id) ||
    s.money - d.cost < s.corporate.reserve ||
    s.money - (s.money - d.cost) !== d.cost
  )
    return false;
  s.money -= d.cost;
  r.owned.push(id);
  spend(s, "luxury", d.cost);
  if (d.kind === "bath") r.bath = id;
  else {
    const slot = Object.keys(r.placements).find(
      (k) => r.placements[k] === "none",
    );
    if (slot) r.placements[slot] = id;
  }
  record(s, "decoration", id, "Acquired " + d.name, d.desc);
  return true;
}
export function customise(s, slot, value) {
  const r = s.experience.residence;
  if (["left", "centre", "right"].includes(slot)) {
    if (
      value !== "none" &&
      !r.owned.some(
        (id) =>
          id === value && DECOR.some((d) => d.id === id && d.kind !== "bath"),
      )
    )
      return false;
    for (const k of ["left", "centre", "right"])
      if (r.placements[k] === value) r.placements[k] = "none";
    r.placements[slot] = value;
    return true;
  }
  if (
    slot === "bath" &&
    (value === "auto" ||
      r.owned.some(
        (id) =>
          id === value && DECOR.some((d) => d.id === id && d.kind === "bath"),
      ))
  ) {
    r.bath = value;
    return true;
  }
  if (
    slot === "layout" &&
    ["terrace", "courtyard", "conservatory"].includes(value)
  ) {
    r.layout = value;
    return true;
  }
  if (
    slot === "trophy" &&
    (value === "none" ||
      (value === "soup" && s.events.soup) ||
      (value === "science" && s.research.includes("intelligent_systems")) ||
      (value === "planetary" && s.ai.stats.planetary))
  ) {
    r.trophy = value;
    return true;
  }
  return false;
}
export function converse(s, id, choice, c) {
  if (
    !s.ai.active ||
    s.experience.conversations[id] ||
    (STELLAR_CONVERSATIONS.some((t) => t.id === id) && !s.stellar.departed)
  )
    return false;
  const t = TOPICS.find((t) => t.id === id),
    response = t?.choices.find((x) => x[0] === choice);
  if (!response || !meets(s, t.when, c)) return false;
  s.experience.conversations[id] = { choice, time: s.played };
  s.ai.messages.push(
    { speaker: "mammal", text: response[1], time: s.played },
    { speaker: "ai", text: response[2], time: s.played },
  );
  s.ai.messages = s.ai.messages.slice(-16);
  s.ai.lastSpoke = s.played;
  record(
    s,
    "conversation",
    id,
    "Discussed " + t.title,
    response[1] + " " + response[2],
  );
  return true;
}
