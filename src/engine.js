import * as stellar from "./systems/interstellar.js";
import * as construction from "./systems/construction.js";
import * as experience from "./systems/experience.js";
import {
  statisticsReport as reportStatistics,
  add,
} from "./systems/statistics.js";
import * as intelligence from "./systems/intelligence.js";
import * as planner from "./systems/planner.js";
import * as simulation from "./systems/simulation.js";
import * as science from "./systems/science.js";
import * as leisure from "./systems/leisure.js";
import {
  synchronise,
  exportChronicle as historyText,
} from "./systems/history.js";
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
  const api = {
    catalog: c,
    stellarChart: stellar.chart,
    stellarInitialise: stellar.initialise,
    stellarQuote: (s, q) => stellar.quote(s, q, c),
    stellarIssue: (s, q, o) => stellar.issue(s, q, c, o),
    stellarReadiness: (s) => stellar.readiness(s, c),
    stellarDeparture: (s, o) => stellar.departure(s, o, c),
    stellarRequirements: stellar.sovereignRequirements,
    stellarDecide: (s, id, choice) => stellar.decideDiscovery(s, id, choice, c),
    stellarDiplomacy: (s, id, action) => stellar.diplomacy(s, id, action, c),
    stellarPersonal: (s, action, id) => stellar.personal(s, action, id, c),
    stellarRename: stellar.rename,
    stellarReserve: stellar.reserve,
    stellarCancelRoute: stellar.cancelRoute,
    stellarRates: stellar.rates,
    stellarRegional: stellar.regionalCompute,
    fresh: (now) => state.fresh(c, now),
    valid: (s) => state.valid(s, c),
    decodeSave: (input) => state.decodeSave(input, c),
    migrate: (old) => state.migrateV1(old, c),
    era: (s) => eraIndex(s, c),
    available: (s, d) => isAvailable(s, d, c),
    cost: (s, id) => economy.cost(s, id, c),
    unitRate: (s, b) => economy.unitRate(s, b, c),
    rate: (s) => economy.rate(s, c) + stellar.aggregateRates(s).resources,
    knowledgeRate: (s) =>
      economy.knowledgeRate(s, c) + stellar.aggregateRates(s).knowledge,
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
    quote: (s, id, quantity) => construction.quote(s, id, quantity, c),
    buyMany: (s, id, quantity) => construction.buyMany(s, id, quantity, c),
    buyDecor: (s, id) => experience.buyDecor(s, id, c),
    customise: experience.customise,
    converse: (s, id, choice) => experience.converse(s, id, choice, c),
    statisticsReport: reportStatistics,
    tick: (s, seconds) => simulation.advance(s, seconds, c),
    offline: (s, now = Date.now()) => simulation.offline(s, now, c),
    gather(s, now = Date.now()) {
      const n = economy.power(s, c);
      economy.earn(s, n, c, "manual");
      add(s.statistics, "manualActions", 1);
      s.taps = Math.min(Number.MAX_SAFE_INTEGER, s.taps + 1);
      return n;
    },
    canResearch: (s, t) =>
      t?.project ? science.canStart(s, t, c) : technology.canResearch(s, t, c),
    research: (s, id) =>
      c.research.find((t) => t.id === id)?.project
        ? science.start(s, id, c)
        : technology.research(s, id, c),
    aiRequirements: (s) => planner.activationRequirements(s, c),
    activateAI: (s, name, purpose) =>
      intelligence.activate(s, name, purpose, c),
    compute: (s) => planner.computeState(s, c),
    aiPlan: (s, id) => planner.plan(s, id, c),
    aiQuote: (s, id) => planner.reviewSignature(s, id, c),
    aiRecommendations: (s) => planner.recommendations(s, c),
    aiAuthority: (s, level) => intelligence.setAuthority(s, level, c),
    aiRefresh: (s) => intelligence.refreshAuthority(s, c),
    aiApprove: (s, id, options) => intelligence.approve(s, id, options, c),
    aiControl: (s, id, action) => intelligence.control(s, id, action, c),
    aiConfigure: intelligence.configureProgramme,
    aiBudget: (s, id, money, science) =>
      intelligence.addBudget(s, id, money, science, c),
    aiDecide: (s, id, decision) => intelligence.decide(s, id, decision, c),
    aiAssess: (s) => intelligence.assess(s, c),
    aiChat: (s) => intelligence.chat(s, c),
    planetaryRequirements: (s) => planner.planetaryRequirements(s, c),
    capacity: (s) => science.capacity(s, c),
    assigned: science.assigned,
    projectRates: (s) => science.projectRates(s, c),
    configureProject: (s, id, allocation, paused) =>
      science.configure(s, id, allocation, paused, c),
    comfort: (s) => leisure.comfort(s, c),
    buyCosmetic: (s, id) => leisure.buyCosmetic(s, id, c),
    equipCosmetic: (s, id) => leisure.equip(s, id, c),
    startActivity: (s, id) => leisure.startActivity(s, id, c),
    activityMove: (s, value) => leisure.activityMove(s, value, c),
    activityQuestion: (s) => leisure.activityQuestion(s, c),
    syncChronicle: (s) => synchronise(s, c),
    exportChronicle: historyText,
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
  for (const key of [
    "activateAI",
    "aiApprove",
    "aiControl",
    "buy",
    "tick",
    "offline",
    "gather",
    "research",
    "choose",
    "develop",
    "resolveProposal",
    "upgradeResidence",
    "automate",
    "awards",
    "buyCosmetic",
    "buyDecor",
    "buyMany",
    "converse",
    "activityMove",
    "ascend",
  ]) {
    const original = api[key];
    api[key] = (s, ...args) => {
      const result = original(s, ...args);
      if (result !== false) {
        if (key === "gather") {
          intelligence.bump(s, "manual");
          if (s.ai.observations.manual && s.ai.observations.manual % 20 === 0)
            intelligence.say(s, "manual", c);
        }
        if (key === "choose")
          intelligence.reactDecision(s, args[1] || c.events[0]?.id, c);
        if (key === "research") intelligence.bump(s, "curiosity");
        if (key === "buyMany") {
          const b = c.buildings.find((b) => b.id === args[0]);
          intelligence.bump(
            s,
            b.comfort ? "luxury" : "expansion",
            b.comfort ? result.spent : result.count,
          );
          if (b.comfort) intelligence.say(s, "luxury", c);
        }
        if (key === "buyDecor") {
          intelligence.bump(
            s,
            "luxury",
            c.experience.decor.find((d) => d.id === args[0]).cost,
          );
          intelligence.say(s, "luxury", c);
        }
        if (key === "buyCosmetic") {
          intelligence.bump(
            s,
            "luxury",
            c.cosmetics.find((x) => x.id === args[0]).cost,
          );
          intelligence.say(s, "luxury", c);
        }
        if (key === "buy") {
          const b = c.buildings.find((x) => x.id === args[0]);
          intelligence.bump(
            s,
            b.comfort ? "luxury" : "expansion",
            b.comfort ? b.cost : 1,
          );
          if (b.comfort) intelligence.say(s, "luxury", c);
        }
        stellar.initialise(s);
        synchronise(s, c);
      }
      return result;
    };
  }
  return api;
}
export const engine = createEngine();
export const {
  stellarChart,
  stellarInitialise,
  stellarQuote,
  stellarIssue,
  stellarReadiness,
  stellarDeparture,
  stellarRequirements,
  stellarDecide,
  stellarDiplomacy,
  stellarPersonal,
  stellarRename,
  stellarReserve,
  stellarCancelRoute,
  stellarRates,
  stellarRegional,
  quote,
  buyMany,
  buyDecor,
  customise,
  converse,
  statisticsReport,
  aiRequirements,
  activateAI,
  compute,
  aiPlan,
  aiQuote,
  aiRecommendations,
  aiAuthority,
  aiRefresh,
  aiApprove,
  aiControl,
  aiConfigure,
  aiBudget,
  aiDecide,
  aiAssess,
  aiChat,
  planetaryRequirements,
  capacity,
  assigned,
  projectRates,
  configureProject,
  comfort,
  buyCosmetic,
  equipCosmetic,
  startActivity,
  activityMove,
  activityQuestion,
  syncChronicle,
  exportChronicle,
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
  Number.isFinite(n) && n >= 1e15
    ? n
        .toExponential(2)
        .replace(/\.?0+e/, "e")
        .replace("e+", "e")
    : new Intl.NumberFormat("en", {
        notation: n >= 10000 ? "compact" : "standard",
        maximumFractionDigits: n < 10 ? 1 : 0,
      }).format(n);
