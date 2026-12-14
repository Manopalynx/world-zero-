import * as organisation from "./systems/organisation.js";
import * as executive from "./systems/executive.js";
import { CATALOG } from "./content.js";
import { assertCatalog } from "./catalog.js";
import * as state from "./persistence/state.js";
import * as economy from "./systems/economy.js";
import * as technology from "./systems/research.js";
import * as story from "./systems/story.js";
import * as challenges from "./systems/challenges.js";
import * as automation from "./systems/automation.js";
import * as ascension from "./systems/ascension.js";
import { eraIndex, available as isAvailable } from "./systems/progression.js";
import { awards as awardSystem } from "./systems/achievements.js";
export { SAVE_KEY, SAVE_VERSION, LEGACY_KEYS } from "./persistence/state.js";
export { meets } from "./systems/rules.js";
export function createEngine(c = CATALOG) {
  assertCatalog(c);
  return {
    catalog: c,
    fresh: (now) => state.fresh(c, now),
    valid: (s) => state.valid(s, c),
    decodeSave: (input) => state.decodeSave(input, c),
    migrate: (old) => state.migrateV1(old, c),
    era: (s) => eraIndex(s, c),
    available: (s, d) => isAvailable(s, d, c),
    cost: (s, id) => economy.cost(s, id, c),
    unitRate: (s, b) => economy.unitRate(s, b, c),
    rate: (s) => economy.rate(s, c),
    knowledgeRate: (s) => economy.knowledgeRate(s, c),
    autonomy: (s) => organisation.autonomy(s, c),
    departmentCost: (s, id) => organisation.departmentCost(s, id, c),
    canDevelop: (s, id) => organisation.canDevelop(s, id, c),
    develop: (s, id) => organisation.develop(s, id, c),
    executiveTick: (s, dt) => executive.executiveTick(s, dt, c),
    resolveProposal: (s, id, action) =>
      executive.resolveProposal(s, id, action, c),
    upgradeResidence: (s) => executive.upgradeResidence(s, c),
    residenceCost: (s) => executive.residenceCost(s, c),
    briefing: (s, away) => executive.briefing(s, away, c),
    eligibleProposals: (s) => executive.eligibleProposals(s, c),
    requestAlternative: (s, from, to) =>
      executive.requestAlternative(s, from, to, c),
    power: (s) => economy.power(s, c),
    loyalty: (s) => economy.loyalty(s, c),
    earn: (s, n) => economy.earn(s, n, c),
    buy: (s, id) => economy.buy(s, id, c),
    tick: (s, seconds) => economy.tick(s, seconds, c),
    offline: (s, now = Date.now()) => economy.offline(s, now, c),
    gather(s, now = Date.now()) {
      const n = economy.power(s, c);
      economy.earn(s, n, c);
      s.taps = Math.min(Number.MAX_SAFE_INTEGER, s.taps + 1);
      return n;
    },
    canResearch: (s, t) => technology.canResearch(s, t, c),
    research: (s, id) => technology.research(s, id, c),
    choose: (s, choice, id = c.events[0]?.id) => story.choose(s, choice, id, c),
    pendingEvents: (s) => story.pendingEvents(s, c),
    awards: (s) => awardSystem(s, c),
    policyUnlocked: (s, id) =>
      automation.policyUnlocked(
        s,
        c.policies.find((p) => p.id === id),
      ),
    automate: (s) => automation.automate(s, c),
    startChallenge: (s, id, now = Date.now()) =>
      challenges.startChallenge(s, id, now, c),
    challengeAction: (s, kind, now = Date.now()) =>
      challenges.challengeAction(s, kind, now, c),
    expireChallenge: challenges.expireChallenge,
    cooldown: (s, id, now = Date.now()) => challenges.cooldown(s, id, now, c),
    ascensionGain: (s) => ascension.ascensionGain(s, c),
    ascend: (s, now = Date.now()) => ascension.ascend(s, c, state.fresh, now),
    buyAscension: (s, id) => ascension.buyAscension(s, id, c),
  };
}
export const engine = createEngine();
export const {
  fresh,
  valid,
  decodeSave,
  migrate,
  era,
  available,
  cost,
  unitRate,
  rate,
  knowledgeRate,
  autonomy,
  departmentCost,
  canDevelop,
  develop,
  executiveTick,
  resolveProposal,
  upgradeResidence,
  residenceCost,
  briefing,
  eligibleProposals,
  requestAlternative,
  power,
  loyalty,
  earn,
  buy,
  tick,
  offline,
  gather,
  canResearch,
  research,
  choose,
  pendingEvents,
  awards,
  policyUnlocked,
  automate,
  startChallenge,
  challengeAction,
  expireChallenge,
  cooldown,
  ascensionGain,
  ascend,
  buyAscension,
} = engine;
export const fmt = (n) =>
  new Intl.NumberFormat("en", {
    notation: n >= 10000 ? "compact" : "standard",
    maximumFractionDigits: n < 10 ? 1 : 0,
  }).format(n);
