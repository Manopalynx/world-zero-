import {
  stellarView,
  stellarOverview,
  updateStellar,
  missionReview,
  discoveryView,
  treatyView,
  departureReview,
  stellarBriefing,
} from "./stellar-ui.js";
import {
  stellarInitialise,
  stellarIssue,
  stellarQuote,
  stellarDeparture,
  stellarReadiness,
  stellarRequirements,
  stellarDecide,
  stellarDiplomacy,
  stellarPersonal,
  stellarRename,
  stellarReserve,
  stellarCancelRoute,
} from "./engine.js";
import { Soundscape, soundControls } from "./audio.js";
import { PANELS } from "./systems/experience.js";
import {
  resourceDock,
  updateLedger,
  knowledgeVisible,
  resourceDetail,
  constructionView,
  dashboardView,
  residenceView,
  statisticsView,
  conversationsView,
} from "./executive-ui.js";
import {
  quote,
  buyMany,
  buyDecor,
  customise,
  converse,
  statisticsReport,
} from "./engine.js";
import {
  avatar,
  programmeProgress,
  aiWorld,
  birthView,
  activationView,
  directorateView,
  approvalView,
} from "./intelligence-ui.js";
import {
  researchView as programmeView,
  researchDetail,
  activitiesView,
  chairmanView,
  chronicleView,
  escapeText,
  duration,
} from "./discovery-ui.js";
import {
  ERAS,
  BUILDINGS,
  RESEARCH,
  EVENTS,
  CHALLENGES,
  POLICIES,
  PRIORITIES,
  CATALOG,
  ACHIEVEMENTS,
  LINES,
} from "./content.js";
import {
  aiRequirements,
  activateAI,
  compute,
  aiPlan,
  aiQuote,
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
  fresh,
  era,
  loyalty,
  cost,
  unitRate,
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
  rate,
  requestAlternative,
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
  power,
  gather,
  buy,
  research,
  canResearch,
  choose,
  awards,
  automate,
  tick,
  fmt,
  offline,
  pendingEvents,
  policyUnlocked,
  startChallenge,
  challengeAction,
  expireChallenge,
  cooldown,
  decodeSave,
  available,
  meets,
} from "./engine.js";
import {
  departments,
  executiveProposals,
  reserves,
  policyControl,
  briefingView,
} from "./corporate-ui.js";
import { world } from "./world.js";
import { icon } from "./icons.js";
import { createSaveStore } from "./persistence/store.js";
const $ = (id) => document.getElementById(id);
let browserStorage;
try {
  browserStorage = localStorage;
} catch {
  browserStorage = null;
}
const store = createSaveStore(browserStorage, CATALOG);
const loaded = store.load();
let s = loaded.state,
  storage = !loaded.unavailable && !loaded.blocked,
  view = "world",
  empirePanel = era(s) >= 3 ? s.experience.panel : "automation",
  lastTick = Date.now(),
  lastAuto = 0,
  saveAt = 0,
  line = 0,
  researchFilter = "all",
  showCompleted = false;
const sound = new Soundscape();
let ledgerShape = "";
const initialMessage = loaded.message;
stellarInitialise(s);
const away = offline(s, Date.now());
expireChallenge(s, Date.now());
const nav = [
  ["world", "world", "World"],
  ["build", "tool", "Build"],
  ["research", "research", "Research"],
  ["story", "story", "Story"],
  ["empire", "home", "Empire"],
];
const headings = {
  build: [
    "THE DEPARTMENT OF GETTING THINGS DONE",
    "Build your civilisation.",
    "Put resources to work. Every building has a place in your world.",
  ],
  empire: [
    "CHALK INDUSTRIES · ADMINISTRATION",
    "Your increasingly comfortable empire.",
    "Set policies, review achievements and plan what comes next.",
  ],
  research: [
    "THE DEPARTMENT OF BETTER IDEAS",
    "A little less effort.",
    "Scientific progress, driven entirely by a desire to avoid making dinner.",
  ],
  story: [
    "THE CHAIRMAN’S CHRONICLE",
    "History is mostly soup.",
    "Small decisions. Lasting consequences. Questionable meeting minutes.",
  ],
  automation: [
    "CHALK INDUSTRIES · CONTROL CENTRE",
    "Congratulations. You’re management.",
    "Build the systems that do the work. Then take a very long bath.",
  ],
  achievements: [
    "A RECORD OF UNREASONABLE PROGRESS",
    "Small wins. Enormous ego.",
    "Official recognition for a mammal doing the absolute minimum.",
  ],
  proposals: [
    "CHALK RESEARCH & DEVELOPMENT",
    "An idea worth getting out for.",
    "Pitch an improvement to the administration. The mammal will take full credit. Just kidding. Mostly.",
  ],
};
function toast(text) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = text;
  while ($("toasts").children.length >= 3)
    $("toasts").firstElementChild.remove();
  $("toasts").append(el);
  setTimeout(() => el.remove(), 4500);
}
function save() {
  s.last = Math.max(s.last, Date.now());
  try {
    store.save(s);
    storage = true;
  } catch {
    if (storage) toast("Saving failed. Export your progress in Settings.");
    storage = false;
  }
  updateSave();
}
function updateSave() {
  if ($("save-state"))
    $("save-state").textContent = storage
      ? "Progress saved locally"
      : store.blocked
        ? "Save recovery required"
        : "Saving unavailable";
}
function checkAwards() {
  const earned = awards(s);
  for (const a of earned) toast("Achievement · " + a.name);
}
function shell() {
  $("app").innerHTML =
    `<div class="shell"><aside class="sidebar"><a class="brand" href="./" aria-label="Mammal Clicker home"><span class="brand-symbol">${icon("head")}</span><span><b>MAMMAL</b><small>CLICKER</small></span></a><div class="nav-label">A modest little empire</div><nav aria-label="Main navigation">${nav.map(([id, i, label]) => `<button class="nav-btn" data-view="${id}">${icon(i)}<span>${label}</span>${id === "story" ? '<span class="dot dot-alert" id="story-dot" hidden></span>' : ""}</button>`).join("")}</nav><div class="sidebar-bottom"><div class="sidebar-quote">“From primordial soup to unlimited power.”<span>ONE VERY COMFORTABLE MAMMAL</span></div><div class="side-settings"><button data-action="settings">${icon("settings")} Settings</button><span class="version">v0.8</span></div></div></aside><main class="content"><div id="persistent-resources">${resourceDock(s)}</div><header class="topbar"><div class="breadcrumb"><span>WORLD ZERO</span><span>/</span><span>Mammal Clicker</span></div><div class="topbar-right"><span class="save-status"><i class="dot"></i><span id="save-state">Progress saved locally</span></span><span class="edition">The founding era</span><button class="round-btn" data-action="settings" aria-label="Open settings">${icon("settings")}</button></div></header><div class="page">${loaded.blocked ? `<aside class="save-recovery" id="save-recovery" role="alert"><p>${initialMessage}</p><button class="btn" data-action="settings">Recover saved progress</button></aside>` : ""}<div id="page-heading"></div><section class="stats" aria-label="Civilisation resources"><div class="stat"><span class="stat-icon">${icon("resource")}</span><div><span class="stat-label">Resource wallet</span><strong class="stat-number" id="money">0</strong></div><span class="stat-note">A humble fortune</span></div><div class="stat"><span class="stat-icon">${icon("leaf")}</span><div><span class="stat-label">Passive production</span><strong class="stat-number" id="rate">0</strong><span class="stat-unit">/ sec</span></div></div><div class="stat"><span class="stat-icon">${icon("research")}</span><div><span class="stat-label">Research points</span><strong class="stat-number" id="science">0</strong><span class="stat-unit">RP</span></div></div></section><div id="autonomy-strip"></div><div id="screen"></div><footer class="footer"><span>A WORLD ZERO EXPERIMENT <span aria-hidden="true"> · </span> v0.8.0<br><a href="https://github.com/Manopalynx/world-zero-" target="_blank" rel="noopener">Made for the long game ↗</a></span><em id="incidental">${LINES[line]}</em></footer></div></main></div>`;
  render();
  updateSave();
}
function render() {
  const focused = document.activeElement?.id;
  const selection =
    focused === "construction-search"
      ? [
          document.activeElement.selectionStart,
          document.activeElement.selectionEnd,
        ]
      : null;
  aiRefresh(s);
  sound.preferences = { ...s.experience.audio };
  sound.environment(era(s), view === "empire" && empirePanel === "residence");
  sound.apply();
  const e = era(s);
  applyEraTheme(e);
  document.body.dataset.currentScreen = view;
  document.body.dataset.currentPanel = empirePanel;
  const d = ERAS[e],
    h =
      view === "world"
        ? [`ERA 0${e + 1} · ${d.name}`, d.title, d.description]
        : view === "empire" &&
            ["dashboard", "residence", "conversations", "statistics"].includes(
              empirePanel,
            )
          ? {
              dashboard: [
                "CHALK INDUSTRIES · EXECUTIVE OFFICE",
                "The executive desk.",
                "Review the work. Make a decision. Return to the soup.",
              ],
              residence: [
                "THE CHAIRMAN · PERSONAL TIME",
                "A place to do less.",
                "A few beautiful things, chosen simply because you want them.",
              ],
              conversations: [
                "INTELLIGENCE · OFF THE AGENDA",
                "A little conversation.",
                "An intelligence. A mammal. No meeting minutes required.",
              ],
              statistics: [
                "CHALK INDUSTRIES · CIVILISATION ANALYSIS",
                "A history of doing less.",
                "The measured transition from manual labour to an autonomous civilisation.",
              ],
            }[empirePanel]
          : headings[view];
  $("page-heading").innerHTML =
    `<div class="page-heading"><div><div class="eyebrow"><span class="line"></span>${h[0]}</div><h1>${h[1]}</h1><p class="subtitle">${h[2]}</p></div><span class="era-badge">${icon("leaf")} ${d.name}</span></div>`;
  document.querySelectorAll("[data-view]").forEach((b) => {
    b.classList.toggle("active", b.dataset.view === view);
    if (b.dataset.view === view) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  const screens = {
    world: worldView,
    research: researchView,
    story: storyView,
    build: buildView,
    empire: empireView,
  };
  $("screen").innerHTML = screens[view]();
  update();
  const strip = document.querySelector(".empire-tabs"),
    active = strip?.querySelector('[aria-pressed="true"]');
  if (active && strip.scrollWidth > strip.clientWidth)
    strip.scrollLeft = Math.max(0, active.offsetLeft - strip.offsetLeft - 8);
  const map = document.querySelector(".stellar-map-scroll");
  if (map) {
    const selected = document.querySelector(
      `.stellar-system[data-star-system="${s.stellar.selected}"]`,
    );
    if (selected) {
      const transform = selected.transform.baseVal.consolidate().matrix;
      const svg = map.querySelector("svg");
      map.scrollLeft = Math.max(
        0,
        (transform.e / 1220) * svg.getBoundingClientRect().width -
          map.clientWidth / 2,
      );
      map.scrollTop = Math.max(
        0,
        (transform.f / 760) * svg.getBoundingClientRect().height -
          map.clientHeight / 2,
      );
    }
  }
  if (selection && $(focused)) {
    $(focused).focus({ preventScroll: true });
    $(focused).setSelectionRange(...selection);
  }
}
function progress() {
  const d = ERAS[era(s)];
  return `<div class="card progress-card"><div class="progress-top"><strong id="progress-title">${d.goal ? "Next chapter · " + ERAS[era(s) + 1].name : "The corporate chapters are open"}</strong><span id="progress-pct"></span></div><div class="progress-track"><div class="progress-fill" id="progress-fill"></div></div><div class="progress-bottom"><span id="progress-total"></span><span id="progress-note">${d.goal ? "Lifetime resources" : "Age of Intelligence comes in a future release"}</span></div></div>`;
}
function worldView() {
  const e = era(s);
  return (
    (era(s) >= 3
      ? `<div class="world-executive-links"><button class="btn" data-goto="dashboard">Executive dashboard ↗</button><button class="btn secondary" data-goto="residence">Visit the residence ↗</button></div>`
      : `<div class="world-executive-links"><button class="btn secondary" data-goto="residence">A little personal comfort ↗</button></div>`) +
    stellarOverview(s) +
    aiWorld(s) +
    `<div class="world-grid"><section class="world-col" aria-label="Your living settlement"><div class="active-frenzy" id="frenzy-banner" ${!s.activeChallenge ? "hidden" : ""}><strong>${CHALLENGES.find((x) => x.id === s.activeChallenge?.id)?.name || "Challenge"}</strong><span id="frenzy-status"></span></div><div class="card world-card"><div class="world-top"><span class="world-label">${ERAS[e].world.label}</span><span class="world-weather">${icon("sun")} Pleasantly unproductive</span></div><div id="world-art">${world(s)}</div><details class="infrastructure-index"><summary>Inspect your infrastructure</summary><div>${
      BUILDINGS.filter((b) => s.owned[b.id] > 0)
        .map(
          (b) =>
            `<button class="btn secondary" data-inspect-building="${b.id}">${icon(b.icon)} ${b.name}</button>`,
        )
        .join("") ||
      `<p>No buildings yet. The mammal is considering a fire.</p>`
    }<button class="btn secondary" data-goto="chairman">${icon("bath")} Chairman & comfort</button></div></details><div class="world-foot"><span><i class="dot"></i><strong>${ERAS[e].world.status}</strong></span><span>${icon("home")}<span id="building-count"></span> buildings</span><span>${icon("bath")} Bath: operational</span></div></div><button class="gather" id="gather" aria-label="Gather resources">${icon("head")}<strong>Gather resources</strong><small id="tap-power">+1 per click</small></button><p class="gather-note">Click. Get resources. Eventually, convince someone else to do it.</p><div class="below-grid"><div class="card chronicle-card"><span class="log-icon">${icon("story")}</span><div><div class="eyebrow">The mammal’s inner monologue</div><p>${ERAS[e].quote}</p></div><button class="text-btn" data-goto="story">Story ${icon("arrow")}</button></div>${progress()}</div></section><aside aria-label="Civilisation overview"><div class="card"><div class="card-heading"><h2>${icon("home")} Your civilisation</h2></div><div class="overview-body">${
      BUILDINGS.filter((b) => s.owned[b.id])
        .map(
          (b) =>
            `<p><strong>${b.name} ×${s.owned[b.id]}</strong><span>+${fmt(unitRate(s, b) * s.owned[b.id])} resources / sec${b.knowledge ? " · +" + fmt(b.knowledge * s.owned[b.id]) + " base knowledge / sec" : ""}</span></p>`,
        )
        .join("") ||
      "<p>No buildings yet. Start with a controlled fire in Build.</p>"
    }<button class="btn" data-goto="build">Open Build ${icon("arrow")}</button></div></div><div class="hq-card"><div class="eyebrow">${icon("home")} Your headquarters</div><strong>${ERAS[e].hq}</strong><p>Comfort level: improving. Ambition level: concerning.</p></div></aside></div>`
  );
}
function researchView() {
  return programmeView(s, researchFilter, showCompleted);
}
function storyView() {
  return (
    `<div class="story-shortcuts"><button class="btn secondary" data-goto="chronicle">Open Civilisation Chronicle ${icon("story")}</button></div>` +
    activitiesView(s) +
    EVENTS.map((event) => {
      const choice = event.choices.find((c) => c.id === s.events[event.id]);
      return `<article class="card story-card" data-story="${event.id}"><span class="badge">${icon("story")} STORY EVENT</span><h2>${event.title}</h2><p>${event.text}</p>${!meets(s, event.unlock) || !available(s, event) ? `<p class="badge">${icon("lock")} ${event.unlockText || "Discover more to unlock this event."}</p>` : choice ? `<div class="choice-list"><div class="choice"><span><strong>${icon("check")} ${choice.name}</strong><small>${choice.result}</small><small>${choice.desc}</small></span><span class="badge">DECIDED</span></div><p class="form-note">Civilisation loyalty: ${loyalty(s)} / 100. Your path is saved with your empire.</p></div>` : `<div class="choice-list">${event.choices.map((c) => `<button class="choice" data-choice="${c.id}" data-event="${event.id}"><span><strong>${c.name}</strong><small>${c.desc}</small></span>${icon("arrow")}</button>`).join("")}</div><p class="form-note">Choose a direction for your civilisation. Decisions are permanent for this save.</p>`}</article>`;
    }).join("") +
    CHALLENGES.map(
      (def) =>
        `<article class="card challenge-card"><div><span class="eyebrow">Optional · A short burst of effort</span><h3>${def.name}</h3><p>${def.description}</p></div><button class="btn challenge-start" id="start-${def.id}" data-challenge="${def.id}">Start challenge</button></article>`,
    ).join("") +
    `<div class="card roadmap" aria-label="Civilisation roadmap">${ERAS.map((e, i) => `<div class="era-step"><small>ERA ${i === ERAS.length - 1 ? "∞" : "0" + (i + 1)}</small><strong>${e.short}</strong><span>${e.future ? "FUTURE CHAPTER" : i <= era(s) ? "DISCOVERED" : "UNDISCOVERED"}</span></div>`).join("")}</div>`
  );
}
function buildView() {
  return constructionView(s);
}
function empireView() {
  const panels = {
    dashboard: () => dashboardView(s) + stellarOverview(s),
    stellar: () => stellarView(s),
    residence: () => residenceView(s),
    statistics: () => statisticsView(s),
    conversations: () => conversationsView(s),
    automation: automationView,
    investments: () => executiveProposals(s),
    achievements: achievementsView,
    proposals: proposalsView,
    ascension: ascensionView,
    chairman: () => chairmanView(s),
    chronicle: () => chronicleView(s),
    directorate: () => directorateView(s),
  };
  return `<div class="empire-tabs" role="group" aria-label="Empire departments">${[
    ...(era(s) >= 3 ? [["dashboard", "Executive desk"]] : []),
    ...(s.ai.stats.planetary || s.stellar.initialised
      ? [["stellar", "Stellar administration"]]
      : []),
    ["automation", s.owned.chalk_hq ? "Departments" : "Automation"],
    ["investments", "Executive proposals"],
    ["achievements", "Achievements"],
    ["proposals", "R&D proposals"],
    ["residence", "Residence"],
    ["chairman", "The chairman"],
    ["statistics", "Statistics"],
    ...(s.ai.active ? [["conversations", "Conversations"]] : []),
    ["chronicle", "Chronicle"],
    ...(era(s) >= 3 ? [["directorate", "Intelligence Directorate"]] : []),
    ["ascension", "Ascension"],
  ]
    .map(
      ([id, name]) =>
        `<button class="btn ${id === empirePanel ? "" : "secondary"}" data-panel="${id}" aria-pressed="${id === empirePanel}">${name}</button>`,
    )
    .join("")}</div>${panels[empirePanel]()}`;
}
function ascensionView() {
  return `<article class="card story-card"><span class="badge">${icon("lock")} FUTURE CHAPTER</span><h2>Mammal Ascendant</h2><p>Prestige and ascension arrive in a future release. Your civilisation remains in this reality for now.</p></article>`;
}
function automationView() {
  return `${s.owned.chalk_hq ? departments(s) : `<p class="section-intro">Your existing policies remain available. Establish Chalk Industries Headquarters in the Corporate Era to create departments.</p><div class="card">${POLICIES.map((p) => policyControl(s, p)).join("")}</div>${reserves(s)}`}<div class="card budget-card"><div class="policy-select"><label for="priority">Construction & civilisation policy</label><select id="priority">${PRIORITIES.map((p) => `<option value="${p.id}" ${s.priority === p.id ? "selected" : ""}>${p.name}</option>`).join("")}</select></div></div><p class="form-note">Automation spends only while open. The eight-hour offline production cap remains in force. Founding decisions and executive investments always require your authority.</p>`;
}
function achievementsView() {
  return `<p class="section-intro">${s.awards.length} of ${ACHIEVEMENTS.length} achievements earned. No bonuses. Just the quiet satisfaction of an increasingly alarming résumé.</p><div class="tiles">${ACHIEVEMENTS.map((a) => `<article class="card achievement ${s.awards.includes(a.id) ? "" : "unearned"}"><span class="medal">${icon(s.awards.includes(a.id) ? "award" : "lock")}</span><div><h3>${a.name}</h3><p>${a.desc}</p><span class="form-note">${s.awards.includes(a.id) ? "EARNED" : "YET TO BE DISCOVERED"}</span></div></article>`).join("")}</div>`;
}
function proposalsView() {
  return `<form id="proposal-form" class="card proposal-form"><div class="field"><label for="proposal-type">Department</label><select id="proposal-type"><option>New building</option><option>Story event</option><option>Research & automation</option><option>General improvement</option><option>Bug report</option></select></div><div class="field"><label for="proposal-title">Give your proposal a name</label><input id="proposal-title" maxlength="100" placeholder="e.g. The interdimensional soup pipeline" required></div><div class="field"><label for="proposal-body">Convince the administration</label><textarea id="proposal-body" maxlength="6000" placeholder="What does it do? Why does the mammal need it? Is the bathtub involved?" required></textarea></div><button class="btn" type="submit">Prepare GitHub proposal ${icon("arrow")}</button><p class="form-note">Opens a prefilled GitHub Issue for you to review and submit. A GitHub account is required. Nothing is sent automatically. Accepted contributions can be credited in the game.</p></form>`;
}
function update() {
  updateStellar(s);
  const starConfirm = document.querySelector("[data-star-confirm]");
  if (starConfirm && pendingStellar) {
    const q = stellarQuote(s, pendingStellar);
    starConfirm.disabled =
      !!q.blocker ||
      s.money - q.money < s.corporate.reserve ||
      s.science - q.science < s.corporate.scienceReserve;
  }
  const shape = knowledgeVisible(s) + ":" + s.ai.active;
  if (shape !== ledgerShape) {
    $("persistent-resources").innerHTML = resourceDock(s);
    ledgerShape = shape;
  }
  updateLedger(s);
  document.querySelectorAll("[data-decor]").forEach((b) => {
    const d = CATALOG.experience.decor.find((d) => d.id === b.dataset.decor);
    b.disabled = !available(s, d) || s.money - d.cost < s.corporate.reserve;
  });
  const processing = compute(s);
  document
    .querySelectorAll("[data-ai-compute]")
    .forEach(
      (el) =>
        (el.textContent =
          processing.occupied +
          " occupied · " +
          processing.available +
          " available · " +
          processing.total +
          " total"),
    );
  document.querySelectorAll("[data-ai-progress]").forEach((el) => {
    const p = s.ai.programmes.find(
      (p) => p.id === Number(el.dataset.aiProgress),
    );
    if (p) el.style.width = programmeProgress(s, p) + "%";
  });
  document.querySelectorAll("[data-cosmetic]").forEach((button) => {
    const item = CATALOG.cosmetics.find(
      (item) => item.id === button.dataset.cosmetic,
    );
    button.disabled = !available(s, item) || s.money < item.cost;
  });
  document.querySelectorAll("[data-start-activity]").forEach((button) => {
    const activity = CATALOG.activities.find(
      (activity) => activity.id === button.dataset.startActivity,
    );
    const previous = s.activities.records[activity.id];
    const wait = previous
      ? Math.max(0, activity.cooldown - (s.played - previous.last))
      : 0;
    button.disabled = !available(s, activity) || wait > 0;
    if (available(s, activity))
      button.textContent =
        wait > 0 ? "Resting · " + duration(wait) : "Begin investigation";
  });
  const projectSpeeds = projectRates(s);
  document.querySelectorAll("[data-project-fill]").forEach((el) => {
    const id = el.dataset.projectFill,
      p = s.scientific.projects[id],
      t = RESEARCH.find((t) => t.id === id);
    if (p) el.style.width = (p.progress / t.project.work) * 100 + "%";
  });
  document.querySelectorAll("[data-project-eta]").forEach((el) => {
    const id = el.dataset.projectEta,
      p = s.scientific.projects[id],
      t = RESEARCH.find((t) => t.id === id);
    if (p)
      el.textContent =
        duration(
          projectSpeeds[id]
            ? (t.project.work - p.progress) / projectSpeeds[id]
            : Infinity,
        ) + " remaining";
  });
  if ($("science-capacity"))
    $("science-capacity").textContent =
      assigned(s) + " / " + capacity(s) + " laboratory capacity assigned";
  $("money").textContent = fmt(s.money);
  $("rate").textContent = fmt(rate(s));
  $("science").textContent = fmt(s.science);
  const autoState = autonomy(s);
  $("autonomy-strip").hidden = !autoState.visible;
  $("autonomy-strip").innerHTML = autoState.visible
    ? `<div class="autonomy-strip"><strong>${autoState.active}% <span>Autonomy</span></strong><span>${autoState.capable}% capability unlocked · Comfort ${comfort(s)} · ${fmt(knowledgeRate(s))} independent knowledge / sec</span><button class="text-btn" data-goto="automation">Manage delegation ${icon("arrow")}</button></div>`
    : "";
  if ($("knowledge-rate"))
    $("knowledge-rate").textContent = fmt(knowledgeRate(s)) + " / sec";
  document
    .querySelectorAll("[data-develop]")
    .forEach((b) => (b.disabled = !canDevelop(s, b.dataset.develop)));
  document
    .querySelectorAll('[data-invest][data-decision="approve"]')
    .forEach((b) => {
      const p = CATALOG.corporate.proposals.find(
        (p) => p.id === b.dataset.invest,
      );
      b.disabled = s.money < p.cost;
    });
  const residenceButton = document.querySelector(
    '[data-corporate="residence"]',
  );
  if (residenceButton)
    residenceButton.disabled =
      autoState.active <
        (CATALOG.corporate.residence[s.corporate.residence]?.autonomy ||
          Infinity) || s.money < residenceCost(s);
  $("story-dot").hidden = pendingEvents(s).length === 0;
  if ($("tap-power"))
    $("tap-power").textContent = "+" + fmt(power(s)) + " per click";
  if ($("building-count"))
    $("building-count").textContent = Object.values(s.owned).reduce(
      (a, b) => a + b,
      0,
    );
  for (const b of document.querySelectorAll("[data-buy]")) {
    const q = quote(s, b.dataset.buy, s.experience.build.quantity);
    b.disabled = !q.count;
    b.querySelector(".buy-quantity").textContent = q.count
      ? "Buy ×" + q.count
      : available(
            s,
            BUILDINGS.find((x) => x.id === b.dataset.buy),
          )
        ? "Unavailable"
        : "Locked";
    b.querySelector(".cost").textContent = fmt(
      q.count ? q.spent : cost(s, b.dataset.buy),
    );
    b.querySelector(".purchase-reason").textContent = q.reason;
  }
  for (const b of document.querySelectorAll("[data-tech]"))
    b.disabled = !canResearch(
      s,
      RESEARCH.find((t) => t.id === b.dataset.tech),
    );
  if ($("progress-fill")) {
    const d = ERAS[era(s)],
      pct = d.goal ? Math.min(100, (s.total / d.goal) * 100) : 100;
    $("progress-fill").style.width = pct + "%";
    $("progress-pct").textContent = Math.floor(pct) + "%";
    $("progress-total").textContent =
      fmt(s.total) + (d.goal ? " / " + fmt(d.goal) : " lifetime resources");
  }
  if ($("progress-fill") && era(s) === 3) {
    const count = Object.values(s.corporate.departments).filter(
        (d) => d.level > 0,
      ).length,
      a = autonomy(s).active;
    const milestone = !s.owned.chalk_hq
      ? {
          title: "Found Chalk Industries · build Headquarters",
          pct: 0,
          label: "Headquarters not yet built",
        }
      : count < 3
        ? {
            title: "Establish your corporate departments",
            pct: (count / 3) * 100,
            label: count + " / 3 departments established",
          }
        : {
            title:
              a >= 90
                ? "Corporate autonomy milestone achieved"
                : "Develop organisational independence",
            pct: Math.min(100, (a / 90) * 100),
            label: a + "% active autonomy · 90% milestone",
          };
    $("progress-title").textContent = milestone.title;
    $("progress-fill").style.width = milestone.pct + "%";
    $("progress-pct").textContent = Math.floor(milestone.pct) + "%";
    $("progress-total").textContent = milestone.label;
    $("progress-note").textContent =
      "Later civilisation eras remain undiscovered";
  }
  if ($("progress-note") && era(s) === 3)
    $("progress-note").textContent =
      "Intelligence requires science, readiness and your activation instruction";
  if ($("progress-note") && era(s) >= 4) {
    const rows = s.stellar.departed
        ? stellarRequirements(s)
        : planetaryRequirements(s),
      count = rows.filter(([, ok]) => ok).length;
    $("progress-title").textContent = s.stellar.departed
      ? s.stellar.stats.complete
        ? "Stellar Sovereignty complete"
        : "The Stellar Sovereignty Project"
      : s.ai.stats.planetary
        ? "Planetary Automation complete"
        : "The Planetary Automation Project";
    $("progress-fill").style.width =
      ((s.stellar.departed ? s.stellar.stats.complete : s.ai.stats.planetary)
        ? 100
        : (100 * count) / rows.length) + "%";
    $("progress-pct").textContent = (
      s.stellar.departed ? s.stellar.stats.complete : s.ai.stats.planetary
    )
      ? "COMPLETE"
      : count + " / " + rows.length;
    $("progress-total").textContent =
      "Scientific, computational and organisational readiness";
    $("progress-note").textContent = s.stellar.departed
      ? "Review the Stellar Sovereignty Project in stellar administration"
      : "Planetary completion opens orbital research and an explicitly authorised departure";
  }
  if ($("frenzy-banner")) {
    const active = s.activeChallenge;
    $("frenzy-banner").hidden = !active;
    if (active) {
      const def = CHALLENGES.find((x) => x.id === active.id);
      $("frenzy-status").textContent =
        `${active.progress} / ${def.target} · ${Math.max(0, Math.ceil((active.endsAt - Date.now()) / 1000))}s left`;
    }
  }
  document.querySelectorAll("[data-challenge]").forEach((b) => {
    const id = b.dataset.challenge,
      wait = Math.ceil(cooldown(s, id) / 1000);
    b.disabled =
      !s.activeChallenge &&
      (wait > 0 ||
        !available(
          s,
          CHALLENGES.find((x) => x.id === id),
        ));
    b.textContent = s.activeChallenge
      ? "Return to challenge"
      : wait > 0
        ? "Resting · " + wait + "s"
        : "Start challenge";
  });
}
function scrollKey() {
  return view === "empire" ? empirePanel : view;
}
function rememberScroll() {
  s.experience.scroll[scrollKey()] = Math.min(1e7, Math.max(0, window.scrollY));
}
function go(id) {
  rememberScroll();
  if (PANELS.includes(id)) {
    empirePanel = id;
    id = "empire";
  }
  if (!nav.some(([key]) => key === id)) return;
  s.experience.panel = empirePanel;
  view = id;
  render();
  window.scrollTo({
    top: s.experience.scroll[scrollKey()] || 0,
    behavior: "instant",
  });
}

function float(n, event) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const p = document.createElement("span");
  p.className = "float";
  p.textContent = "+" + fmt(n);
  const r = $("gather").getBoundingClientRect();
  p.style.left = (event.clientX || r.x + r.width / 2) + "px";
  p.style.top = (event.clientY || r.y) + "px";
  document.body.append(p);
  setTimeout(() => p.remove(), 850);
}
function openDialog(title, body) {
  $("dialog").innerHTML =
    `<div class="dialog-sticky"><div class="dialog-top"><h2>${title}</h2><button class="round-btn" data-action="close-dialog" aria-label="Close dialog">${icon("close")}</button></div>${resourceDock(s, true)}</div>${body}`;
  $("dialog").showModal();
  updateLedger(s);
}
function settings() {
  save();
  openDialog(
    "The administration",
    `<p class="dialog-copy">Your empire saves automatically in this browser. Keep a portable backup for another device, or whenever the mammal distrusts technology.</p><p class="dialog-copy">${storage ? "Local saving is available." : "Local saving is unavailable. Please export a backup."} Offline production is capped at 8 hours. Original and previous release saves are migrated automatically.</p><div class="dialog-actions">${store.blocked ? (store.recoveryData !== null ? `<button class="btn" data-action="export-original">Export preserved save</button>` : "") : `<button class="btn" data-action="export">Export save</button>`}<button class="btn secondary" data-action="import">Import save</button></div>${soundControls(s.experience.audio)}<div class="dialog-divider"><button class="text-btn" data-action="help">How to play ${icon("help")}</button></div><div class="dialog-divider"><button class="text-btn" data-action="reset">Begin a new civilisation</button><small>Erases this browser’s current progress after confirmation.</small></div>`,
  );
}
function exportSave() {
  save();
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(s, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download =
    "mammal-empire-" + new Date().toISOString().slice(0, 10) + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast("A portable empire. Save exported.");
}
function help() {
  if ($("dialog").open) $("dialog").close();
  openDialog(
    "A guide to doing less",
    `<p class="dialog-copy">1. Gather resources. Your first controlled fire costs 15 and produces resources automatically.</p><p class="dialog-copy">2. Buy buildings to grow your settlement. At 1,500 lifetime resources, agriculture unlocks. At 25,000, industry arrives.</p><p class="dialog-copy">3. Every 25 resources produces a research point. Research a better stick first, then pursue delegation.</p><p class="dialog-copy">4. Visit Story to decide who owns the soup, or try an optional frenzy for a boost.</p><p class="dialog-copy">5. Open Empire and configure the Control Centre to automate construction. Close the game whenever you like: buildings earn up to 8 hours of offline production.</p><p class="dialog-copy">6. Research branches across five disciplines. Establish a laboratory and R&D department to fund timed projects, assign capacity and choose a programme focus. Only projects you fund can progress offline; the programme never starts another project for you.</p><p class="dialog-copy">7. Inspect buildings in the world, visit the chairman for personal comforts, or open Story for voluntary puzzles and your exportable civilisation chronicle.</p><p class="dialog-copy">This release includes six eras. Planetary Automation opens orbital science and a manually authorised first departure. Materials travel aboard real vessels; colonies develop through strategic packages. Approved journeys, programmes and bounded routes progress offline within the eight-hour cap. Multiversal Monopoly and ascension remain disabled.</p>`,
  );
}
let pendingImport = null,
  pendingAIReview = null,
  pendingStellar = null,
  pendingStarQuote = null,
  pendingDeparture = null;
document.addEventListener("click", (event) => {
  const selected = event.target.closest("[data-star-system]");
  if (selected) {
    s.stellar.selected = selected.dataset.starSystem;
    save();
    render();
    return;
  }

  const infrastructure = event.target.closest("[data-world-building]");
  if (infrastructure) {
    inspectBuilding(infrastructure.dataset.worldBuilding);
    return;
  }
  const mammal = event.target.closest("[data-world-chairman]");
  if (mammal) {
    go("chairman");
    return;
  }
  const node = event.target.closest("[data-tech-inspect]");
  if (node) {
    const t = RESEARCH.find((t) => t.id === node.dataset.techInspect);
    if (t) openDialog("Discovery dossier", researchDetail(s, t));
    return;
  }
  const b = event.target.closest("button");
  if (!b || b.disabled) return;
  if (b.dataset.starTab) {
    if (b.hasAttribute("data-star-open")) go("stellar");
    s.stellar.tab = b.dataset.starTab;
    save();
    render();
    return;
  }
  if (b.dataset.starZoom) {
    s.stellar.zoom = Math.max(
      0.7,
      Math.min(2, s.stellar.zoom + Number(b.dataset.starZoom)),
    );
    save();
    render();
    return;
  }
  if (b.dataset.starReview) {
    const kind = b.dataset.starReview,
      system = b.dataset.system || s.stellar.selected;
    const type = {
      survey: "explorer",
      investigate: "explorer",
      colonise: "colony",
      route: "logistics",
    }[kind];
    const f = s.stellar.fleets.find(
      (f) =>
        f.owner === "player" &&
        f.status === "idle" &&
        !f.route &&
        (!type || f.type === type),
    );
    pendingStellar = {
      kind,
      system: kind === "vessel" ? "s0" : system,
      vessel: b.dataset.vessel || "explorer",
      fleet: Number(b.dataset.fleet || f?.id || 0),
      amount: 100,
      trips: 3,
      specialisation: s.stellar.worlds[system]?.specialisation || "industry",
    };
    showStellarReview();
    return;
  }
  if (b.hasAttribute("data-star-confirm")) {
    if (!pendingStellar) return;
    const current = stellarQuote(s, pendingStellar);
    if (starSignature(current) !== pendingStarQuote) {
      showStellarReview(
        "The current requirements changed. Please review this instruction again.",
      );
      return;
    }
    if (stellarIssue(s, pendingStellar)) {
      save();
      $("dialog").close();
      sound.effect("build");
      render();
      toast("Instruction funded. Actual work will be recorded.");
    } else
      toast(
        "Check reserves, local materials and the current mission requirements.",
      );
    return;
  }
  if (b.hasAttribute("data-star-departure-review")) {
    pendingDeparture = {
      homeName: $("stellar-home-name").value,
      name: $("stellar-civilisation-name").value,
      title: $("stellar-executive-title").value,
      identity: document.querySelector('[name="stellar-identity"]:checked')
        .value,
    };
    openDialog("The first departure", departureReview(s, pendingDeparture));
    return;
  }
  if (b.hasAttribute("data-star-confirm-departure")) {
    if (stellarDeparture(s, pendingDeparture)) {
      s.stellar.tab = "map";
      s.scientific.seenEras.push("interstellar");
      save();
      render();
      sound.effect("discovery");
      openDialog(
        "Machine and mammal, together.",
        `<div class="stellar-departure-image" aria-hidden="true">✦ ◇ ✧</div><h2>${escapeText(s.stellar.name)}</h2><p class="dialog-copy">${escapeText(s.ai.messages.at(-1).text)}</p><button class="btn" data-goto="stellar">Watch the first voyage</button>`,
      );
    } else
      toast("Readiness or available funds changed. Your civilisation is safe.");
    return;
  }
  if (b.dataset.starDiscovery) {
    openDialog(
      "A discovery beyond the homeworld",
      discoveryView(s, b.dataset.starDiscovery),
    );
    return;
  }
  if (b.dataset.starDecision) {
    if (stellarDecide(s, b.dataset.system, b.dataset.starDecision)) {
      save();
      $("dialog").close();
      render();
      sound.effect("story");
    }
    return;
  }
  if (b.dataset.starTreaty) {
    openDialog(
      "A diplomatic commitment",
      treatyView(s, b.dataset.faction, b.dataset.starTreaty),
    );
    return;
  }
  if (b.dataset.starDiplomacy) {
    if (stellarDiplomacy(s, b.dataset.faction, b.dataset.starDiplomacy)) {
      save();
      if ($("dialog").open) $("dialog").close();
      render();
    } else
      toast(
        "This agreement is unavailable, already recorded, or exceeds your protected funds.",
      );
    return;
  }
  if (b.dataset.starRename) {
    const kind = b.dataset.starRename,
      id = b.dataset.starId,
      current =
        kind === "fleet"
          ? s.stellar.fleets.find((f) => f.id === Number(id))?.name
          : kind === "world"
            ? s.stellar.worlds[id]?.name
            : s.stellar.systems[id]?.name;
    openDialog(
      "A name worth remembering",
      `<label class="ai-field">Name<input id="stellar-rename-value" maxlength="${kind === "fleet" ? 48 : 32}" value="${escapeText(current)}"></label><button class="btn" data-star-save-name="${kind}" data-star-id="${id}">Save name</button>`,
    );
    return;
  }
  if (b.dataset.starSaveName) {
    stellarRename(
      s,
      b.dataset.starSaveName,
      b.dataset.starId,
      $("stellar-rename-value").value,
    );
    save();
    $("dialog").close();
    render();
    return;
  }
  if (b.dataset.starSaveReserve) {
    if (
      stellarReserve(
        s,
        b.dataset.starSaveReserve,
        Number($("star-reserve-" + b.dataset.starSaveReserve).value),
      )
    ) {
      save();
      toast("Local material reserve saved.");
      render();
    }
    return;
  }
  if (b.dataset.starCancelRoute) {
    stellarCancelRoute(s, Number(b.dataset.starCancelRoute));
    save();
    render();
    return;
  }
  if (b.dataset.starPersonal) {
    if (stellarPersonal(s, b.dataset.starPersonal, b.dataset.starId)) {
      save();
      sound.effect("build");
      render();
    } else
      toast("Check your personal vessel, destination and unprotected funds.");
    return;
  }
  if (b.dataset.resource) {
    openDialog(
      b.dataset.resource === "compute"
        ? "Computational capacity"
        : b.dataset.resource === "money"
          ? "Resource ledger"
          : "Knowledge ledger",
      resourceDetail(s, b.dataset.resource),
    );
    return;
  }
  if (b.dataset.quantity) {
    s.experience.build.quantity = b.dataset.quantity;
    save();
    render();
    return;
  }
  if (b.dataset.decor) {
    if (buyDecor(s, b.dataset.decor)) {
      save();
      sound.effect("build");
      toast("A little more civilisation to enjoy.");
      render();
    }
    return;
  }
  if (b.dataset.conversation) {
    if (converse(s, b.dataset.conversation, b.dataset.response)) {
      save();
      sound.effect("story");
      render();
    }
    return;
  }
  if (b.hasAttribute("data-export-statistics")) {
    downloadText(
      statisticsReport(s),
      "mammal-statistics.json",
      "application/json",
    );
    return;
  }
  if (b.hasAttribute("data-sound-enable")) {
    s.experience.audio.muted = false;
    sound.gesture(s.experience.audio).then((ok) => {
      if ($("sound-status"))
        $("sound-status").textContent = ok
          ? "Sound enabled. A quieter kind of progress."
          : "Audio is unavailable in this browser.";
    });
    const mute = document.querySelector('[data-sound="muted"]');
    if (mute) mute.checked = false;
    save();
    return;
  }
  if (b.hasAttribute("data-ai-birth")) {
    openDialog("The birth of intelligence", birthView(s));
    return;
  }
  if (b.dataset.aiActivate) {
    if (activateAI(s, $("ai-name")?.value, b.dataset.aiActivate)) {
      $("dialog").close();
      save();
      render();
      openDialog("The first conversation", activationView(s));
    } else toast("Scientific and organisational readiness is still required.");
    return;
  }
  if (b.dataset.aiReview) {
    pendingAIReview = aiQuote(s, b.dataset.aiReview);
    openDialog(
      "Review a strategic instruction",
      approvalView(s, b.dataset.aiReview),
    );
    return;
  }
  if (b.dataset.aiAuthorise) {
    if (pendingAIReview !== aiQuote(s, b.dataset.aiAuthorise)) {
      pendingAIReview = aiQuote(s, b.dataset.aiAuthorise);
      openDialog(
        "Updated strategic instruction",
        `<p class="ai-blocker">The civilisation changed while this review was open. Please review the current tasks and budgets before authorising.</p>` +
          approvalView(s, b.dataset.aiAuthorise),
      );
      return;
    }
    const p = aiApprove(s, b.dataset.aiAuthorise, {
      expected: pendingAIReview,
      money: Number($("ai-money-budget").value),
      science: Number($("ai-science-budget").value),
      standing: !!$("ai-standing")?.checked,
      cycles: Number($("ai-cycles")?.value || 1),
      shareBudget: !!$("ai-share-budget")?.checked,
    });
    if (p) {
      $("dialog").close();
      save();
      render();
      toast(
        "Instructions approved. Budgets reserved; work will be reported honestly.",
      );
    } else
      toast(
        "Check authority, free funds after reserves and the programme requirements.",
      );
    return;
  }
  if (b.dataset.aiDecision) {
    aiDecide(s, b.dataset.aiTemplate, b.dataset.aiDecision);
    save();
    render();
    return;
  }
  if (b.hasAttribute("data-ai-review-dismissed")) {
    for (const id of Object.keys(s.ai.decisions)) aiDecide(s, id, "review");
    save();
    render();
    return;
  }
  if (b.hasAttribute("data-ai-chat")) {
    aiChat(s);
    save();
    render();
    return;
  }
  if (b.hasAttribute("data-ai-rename")) {
    openDialog(
      "Rename your intelligence",
      `<label class="ai-field">Name<input id="ai-new-name" maxlength="24" value="${escapeText(s.ai.name)}"></label><button class="btn" data-ai-save-name>Save name</button>`,
    );
    return;
  }
  if (b.hasAttribute("data-ai-save-name")) {
    s.ai.name =
      $("ai-new-name")
        .value.normalize("NFC")
        .replace(/[\u0000-\u001f\u007f]/g, "")
        .trim()
        .slice(0, 24) || "Mara";
    save();
    $("dialog").close();
    render();
    return;
  }
  if (b.dataset.aiControl) {
    aiControl(s, Number(b.dataset.aiId), b.dataset.aiControl);
    save();
    render();
    return;
  }
  if (b.dataset.aiCancel) {
    openDialog(
      "Cancel this authorisation?",
      `<p class="dialog-copy">Completed purchases remain yours. Unspent reserved funds will be returned, or remain recoverable if your wallet is full. Already funded laboratory projects continue under R&D; pause them in Research if desired.</p><button class="btn" data-ai-confirm-cancel="${Number(b.dataset.aiCancel)}">Cancel & recover unspent funds</button><button class="btn secondary" data-action="close-dialog">Keep programme</button>`,
    );
    return;
  }
  if (b.dataset.aiConfirmCancel) {
    aiControl(s, Number(b.dataset.aiConfirmCancel), "cancel");
    save();
    $("dialog").close();
    render();
    return;
  }
  if (b.dataset.aiBudget) {
    openDialog(
      "Add an explicit budget allocation",
      `<div class="ai-budget-fields"><label class="ai-field">Additional resources<input id="ai-add-money" type="number" min="0" value="0"></label><label class="ai-field">Additional knowledge<input id="ai-add-science" type="number" min="0" value="0"></label></div><p class="form-note">Only this allocation is added. Existing reserves remain protected.</p><button class="btn" data-ai-confirm-budget="${Number(b.dataset.aiBudget)}">Reserve additional funds</button>`,
    );
    return;
  }
  if (b.dataset.aiConfirmBudget) {
    if (
      aiBudget(
        s,
        Number(b.dataset.aiConfirmBudget),
        Number($("ai-add-money").value),
        Number($("ai-add-science").value),
      )
    ) {
      save();
      $("dialog").close();
      render();
    } else toast("The allocation would exceed available funds or reserves.");
    return;
  }
  if (b.dataset.inspectBuilding) {
    inspectBuilding(b.dataset.inspectBuilding);
    return;
  }
  if (b.dataset.panel) {
    go(b.dataset.panel);
    return;
  }
  if (b.dataset.view) {
    go(b.dataset.view);
    return;
  }
  if (b.dataset.goto) {
    if ($("dialog").open) $("dialog").close();
    go(b.dataset.goto);
    return;
  }
  let changed = false;
  if (b.hasAttribute("data-toggle-completed")) {
    showCompleted = !showCompleted;
    render();
    return;
  }
  if (b.dataset.discipline) {
    researchFilter = b.dataset.discipline;
    render();
    return;
  }
  if (b.dataset.projectPause) {
    const p = s.scientific.projects[b.dataset.projectPause];
    if (configureProject(s, b.dataset.projectPause, p.allocation, !p.paused)) {
      changed = true;
      render();
    } else toast("Free some laboratory capacity before resuming.");
  }
  if (b.dataset.startActivity) {
    if (startActivity(s, b.dataset.startActivity)) {
      changed = true;
      render();
    }
  }
  if (b.hasAttribute("data-abandon-activity")) {
    s.activities.active = null;
    s.activities.feedback = "Investigation left safely. No resources lost.";
    changed = true;
    render();
  }
  if (b.dataset.activityMove !== undefined) {
    activityMove(s, Number(b.dataset.activityMove));
    changed = true;
    render();
  }
  if (b.dataset.cosmetic && buyCosmetic(s, b.dataset.cosmetic)) {
    changed = true;
    toast("Personal comfort improved. No committee was consulted.");
    render();
  }
  if (b.dataset.equip && equipCosmetic(s, b.dataset.equip)) {
    changed = true;
    render();
  }
  if (b.hasAttribute("data-reset-outfit")) {
    s.chairman.equipped = {
      robe: "auto",
      accessory: "none",
      bath: "none",
      drink: "coconut",
    };
    changed = true;
    render();
  }
  if (b.hasAttribute("data-export-chronicle"))
    downloadText(exportChronicle(s), "mammal-chronicle.txt");
  if (b.hasAttribute("data-copy-chronicle")) {
    if (navigator.clipboard?.writeText)
      navigator.clipboard
        .writeText(exportChronicle(s))
        .then(() => toast("Chronicle copied."))
        .catch(() => {
          downloadText(exportChronicle(s), "mammal-chronicle.txt");
          toast("Chronicle downloaded instead.");
        });
    else {
      downloadText(exportChronicle(s), "mammal-chronicle.txt");
      toast("Chronicle downloaded instead.");
    }
  }
  if (b.hasAttribute("data-dismiss-era"))
    document.getElementById("era-announcement")?.remove();
  if (b.hasAttribute("data-budget-preset")) {
    s.corporate.reserve = Math.ceil(rate(s) * Number(b.dataset.budgetPreset));
    changed = true;
    render();
  }
  if (
    b.dataset.alternative &&
    requestAlternative(s, b.dataset.from, b.dataset.alternative)
  ) {
    changed = true;
    render();
  }
  if (b.dataset.develop && develop(s, b.dataset.develop)) {
    changed = true;
    render();
  }
  if (b.dataset.pause) {
    const d = s.corporate.departments[b.dataset.pause];
    d.active = !d.active;
    changed = true;
    render();
  }
  if (
    b.dataset.invest &&
    resolveProposal(s, b.dataset.invest, b.dataset.decision)
  ) {
    changed = true;
    render();
  }
  if (b.dataset.corporate === "residence" && upgradeResidence(s)) {
    changed = true;
    render();
  }
  if (b.dataset.corporate === "save-reserves") {
    const reserve = Number($("resource-reserve").value),
      science = Number($("science-reserve").value);
    if (
      [reserve, science].every(
        (n) => Number.isFinite(n) && n >= 0 && n <= CATALOG.economy.cap,
      )
    ) {
      s.corporate.reserve = reserve;
      s.corporate.scienceReserve = science;
      changed = true;
      toast("Executive reserves saved.");
    } else toast("Enter finite, non-negative reserves.");
  }
  const oldEra = era(s);
  if (b.id === "gather") {
    const n = gather(s);
    float(n, event);
    changed = true;
    rewardChallenge("gather");
  }

  if (b.dataset.buy) {
    const purchase = buyMany(s, b.dataset.buy, s.experience.build.quantity);
    if (purchase) {
      changed = true;
      for (let i = 0; i < purchase.count && s.activeChallenge; i++)
        rewardChallenge("build");
      sound.effect("build");
      render();
    }
  }
  if (b.dataset.tech && research(s, b.dataset.tech)) {
    changed = true;
    if (s.research.includes(b.dataset.tech)) rewardChallenge("research");
    sound.effect("discovery");
    toast(
      (s.scientific.projects[b.dataset.tech]
        ? "Project authorised. "
        : "Discovery completed. ") +
        RESEARCH.find((t) => t.id === b.dataset.tech).name +
        ".",
    );
    render();
  }
  if (b.dataset.choice && choose(s, b.dataset.choice, b.dataset.event)) {
    changed = true;
    toast(
      EVENTS.find((e) => e.id === b.dataset.event).choices.find(
        (c) => c.id === b.dataset.choice,
      ).result,
    );
    render();
  }
  if (b.dataset.policy) {
    const k = b.dataset.policy;
    if (policyUnlocked(s, k)) {
      s.policies[k] = !s.policies[k];
      changed = true;
      render();
    }
  }
  if (b.dataset.challenge) {
    if (startChallenge(s, b.dataset.challenge)) changed = true;
    go("world");
    $("gather").focus();
  }
  const action = b.dataset.action;
  if (action === "settings") settings();
  if (action === "close-dialog") $("dialog").close();
  if (action === "export") exportSave();
  if (action === "export-original") exportOriginal();
  if (action === "import") $("import").click();
  if (action === "help") help();
  if (action === "reset") {
    $("dialog").close();
    openDialog(
      "Return to the soup?",
      `<p class="dialog-copy">This will erase your current empire, including research, decisions and achievements. Export a save first if you would like to keep it.</p><div class="dialog-actions"><button class="btn danger" data-action="confirm-reset">Erase progress & restart</button><button class="btn secondary" data-action="close-dialog">Keep my empire</button></div>`,
    );
  }
  if (action === "confirm-reset") {
    s = fresh();
    lastTick = Date.now();
    replaceSave();
    $("dialog").close();
    go("world");
    toast("A fresh start. The bath remains a possibility.");
  }
  if (action === "confirm-import" && pendingImport) {
    s = pendingImport;
    pendingImport = null;
    lastTick = Date.now();
    replaceSave();
    $("dialog").close();
    go("world");
    toast("Empire restored. The mammal approves.");
  }
  if (oldEra !== era(s)) {
    observedEra = era(s);
    toast("New era · " + ERAS[era(s)].name);
    render();
  }
  if (changed) {
    checkAwards();
    update();
    save();
  }
});
let searchTimer;
document.addEventListener("input", (event) => {
  if (event.target.id === "construction-search") {
    s.experience.build.query = event.target.value.slice(0, 100);
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      save();
      render();
    }, 160);
  }
  if (event.target.dataset.sound && event.target.type === "range") {
    const key = event.target.dataset.sound;
    s.experience.audio[key] = Number(event.target.value);
    document.querySelector(`[data-volume="${key}"]`).textContent =
      event.target.value + "%";
    sound.gesture(s.experience.audio);
    save();
  }
});
document.addEventListener(
  "toggle",
  (event) => {
    const d = event.target;
    if (!d.matches?.("[data-category]")) return;
    const i = Number(d.dataset.category),
      p = s.experience.build;
    p.collapsed = p.collapsed.filter((n) => n !== i);
    if (!d.open) p.collapsed.push(i);
  },
  true,
);
document.addEventListener("change", (event) => {
  if (event.target.dataset.starField && pendingStellar) {
    const key = event.target.dataset.starField;
    pendingStellar[key] = ["fleet", "amount", "trips"].includes(key)
      ? Number(event.target.value)
      : event.target.value;
    if (key === "fleet") delete pendingStellar.from;
    showStellarReview();
    return;
  }

  const t = event.target;
  if (t.dataset.buildPref) {
    s.experience.build[t.dataset.buildPref] =
      t.type === "checkbox" ? t.checked : t.value;
    save();
    render();
    return;
  }
  if (t.dataset.residence) {
    customise(s, t.dataset.residence, t.value);
    save();
    render();
    return;
  }
  if (t.dataset.sound) {
    s.experience.audio[t.dataset.sound] =
      t.type === "checkbox" ? t.checked : Number(t.value);
    sound.gesture(s.experience.audio);
    save();
    return;
  }

  if (event.target.id === "ai-standing" && $("ai-share-budget")) {
    $("ai-share-budget").disabled = event.target.checked;
    if (event.target.checked) $("ai-share-budget").checked = false;
    return;
  }
  if (event.target.id === "ai-authority") {
    aiAuthority(s, Number(event.target.value));
    save();
    render();
    return;
  }
  if (event.target.dataset.aiPriority) {
    aiConfigure(
      s,
      Number(event.target.dataset.aiPriority),
      Number(event.target.value),
    );
    save();
    return;
  }
  if (event.target.id === "science-priority") {
    s.scientific.priority = event.target.value;
    save();
    update();
  }
  if (event.target.dataset.projectAllocation) {
    const id = event.target.dataset.projectAllocation,
      p = s.scientific.projects[id];
    if (!configureProject(s, id, Number(event.target.value), p.paused))
      toast("That allocation exceeds your laboratory capacity.");
    save();
    render();
  }
  if (event.target.id === "build-target") {
    s.corporate.buildTarget = event.target.value;
    save();
  }
  if (event.target.id === "research-priority") {
    s.corporate.researchPriority = event.target.value;
    save();
  }
  if (event.target.id === "priority") {
    s.priority = event.target.value;
    save();
  }
});
$("import").addEventListener("change", async (event) => {
  try {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > 1000000) throw Error();
    const decoded = decodeSave(await file.text());
    if (!decoded.ok) throw Error();
    const imported = decoded.state;
    pendingImport = imported;
    if ($("dialog").open) $("dialog").close();
    openDialog(
      "Restore this empire?",
      `<p class="dialog-copy">This backup contains ${fmt(imported.total)} lifetime resources and ${imported.research.length} discoveries. Importing replaces your current progress.</p><div class="dialog-actions"><button class="btn" data-action="confirm-import">Replace & restore</button><button class="btn secondary" data-action="close-dialog">Cancel</button></div>`,
    );
  } catch {
    toast("That save could not be read. Your current empire is safe.");
  }
  event.target.value = "";
});
document.addEventListener("submit", (event) => {
  if (event.target.id !== "proposal-form") return;
  event.preventDefault();
  const type = $("proposal-type").value,
    title = $("proposal-title").value.trim(),
    body = $("proposal-body").value.trim();
  if (!title || !body) return;
  const url = new URL("https://github.com/Manopalynx/world-zero-/issues/new");
  url.searchParams.set("title", `[${type}] ${title}`);
  url.searchParams.set(
    "body",
    `## Chalk R&D proposal\n\nDepartment: ${type}\n\n${body}\n\n---\nSubmitted from Mammal Clicker v0.8.0`,
  );
  window.open(url.href, "_blank", "noopener");
});
function aiStamp() {
  return JSON.stringify([
    s.ai.active,
    s.ai.unlocked,
    s.ai.stats.planetary,
    s.ai.initiative,
    s.ai.messages.at(-1)?.text,
    s.ai.programmes.map((p) => [
      p.id,
      p.status,
      p.index,
      p.cycles,
      p.remaining,
      p.blocker,
      p.receipts.length,
    ]),
  ]);
}
let observedStellar = s.stellar.sequence;
let observedEra = era(s),
  storyUnlocked = pendingEvents(s).length > 0;
setInterval(() => {
  if (document.hidden) return;
  const now = Date.now();
  const elapsedSeconds = (now - lastTick) / 1000;
  const aiBefore = aiStamp(),
    ownedBefore = JSON.stringify(s.owned),
    projectsBefore = Object.keys(s.scientific.projects).join();
  const scienceResult = tick(s, elapsedSeconds);
  if (scienceResult.completed.length) {
    toast(
      "Scientific project completed · " +
        scienceResult.completed
          .map((id) => RESEARCH.find((t) => t.id === id).name)
          .join(", "),
    );
    if (
      ["research", "world", "story"].includes(view) ||
      (view === "empire" && ["chairman", "chronicle"].includes(empirePanel))
    )
      render();
  }
  const beforeProposals = JSON.stringify(s.corporate.proposals);
  executiveTick(s, Math.min(1, Math.max(0, elapsedSeconds)));
  if (
    beforeProposals !== JSON.stringify(s.corporate.proposals) &&
    view === "empire" &&
    ["investments", "dashboard"].includes(empirePanel)
  )
    render();
  lastTick = now;
  let changed = false;
  if (now - lastAuto >= 1000) {
    const before = {
      buildings: JSON.stringify(s.owned),
      research: JSON.stringify(s.research),
      events: JSON.stringify(s.events),
    };
    automate(s);
    aiAssess(s);
    // Update only screens whose content changed; keep forms and open selects intact.
    changed =
      (["world", "build"].includes(view) &&
        (before.buildings !== JSON.stringify(s.owned) ||
          before.research !== JSON.stringify(s.research) ||
          before.events !== JSON.stringify(s.events))) ||
      (view === "research" && before.research !== JSON.stringify(s.research)) ||
      (view === "story" && before.events !== JSON.stringify(s.events));
    lastAuto = now;
  }
  if (expireChallenge(s, now))
    toast("Challenge finished. Nothing lost. A short rest, then try again.");
  if (era(s) !== observedEra) {
    observedEra = era(s);
    toast("New era · " + ERAS[observedEra].name);
    changed = true;
  }
  if (pendingEvents(s).length > 0 !== storyUnlocked) {
    storyUnlocked = pendingEvents(s).length > 0;
    if (storyUnlocked) toast("A decision awaits in Story.");
    if (view === "story") changed = true;
  }
  if (
    (aiBefore !== aiStamp() &&
      ((view === "empire" &&
        ["directorate", "chronicle", "chairman", "dashboard"].includes(
          empirePanel,
        )) ||
        view === "world")) ||
    (ownedBefore !== JSON.stringify(s.owned) &&
      ["world", "build"].includes(view)) ||
    (projectsBefore !== Object.keys(s.scientific.projects).join() &&
      view === "research")
  )
    render();
  if (s.stellar.sequence !== observedStellar) {
    observedStellar = s.stellar.sequence;
    if (
      view === "world" ||
      (view === "empire" &&
        ["stellar", "dashboard", "directorate", "chronicle"].includes(
          empirePanel,
        ))
    )
      render();
  }
  syncChronicle(s);
  maybeEraTransition();
  const newAwards = awards(s);
  for (const a of newAwards) {
    toast("Achievement · " + a.name);
    sound.effect("achievement");
  }
  if (
    (changed && view !== "empire") ||
    (newAwards.length && view === "empire" && empirePanel === "achievements")
  )
    render();
  else update();
  if (now - saveAt >= 5000) {
    save();
    saveAt = now;
  }
}, 200);
setInterval(() => {
  line = (line + 1) % LINES.length;
  $("incidental").textContent = LINES[line];
}, 20000);
document.addEventListener("visibilitychange", () => {
  sound.visibility(document.hidden);
  if (!document.hidden) {
    const now = Date.now(),
      report = offline(s, now);
    lastTick = now;
    expireChallenge(s, now);
    if (report.seconds >= 60 && !store.blocked)
      openDialog(
        "Your executive briefing",
        briefingView(briefing(s, report), s.ai.name) +
          stellarBriefing(report.stellar),
      );
    render();
    save();
    return;
  }
  if (document.hidden) {
    const now = Date.now();
    tick(s, (now - lastTick) / 1000);
    lastTick = now;
    save();
  }
});
window.addEventListener("pagehide", () => {
  rememberScroll();
  save();
  sound.visibility(true);
});
shell();
if (!loaded.blocked) save();
if (initialMessage) toast(initialMessage);
if (away.seconds >= 60 && !loaded.blocked)
  openDialog(
    "Your executive briefing",
    briefingView(briefing(s, away), s.ai.name) + stellarBriefing(away.stellar),
  );

function replaceSave() {
  try {
    s.last = Date.now();
    store.replace(s);
    storage = true;
    $("save-recovery")?.remove();
  } catch {
    storage = false;
    toast(
      "Browser saving is unavailable. Export a backup to keep your progress.",
    );
  }
  updateSave();
}

function rewardChallenge(kind) {
  const result = challengeAction(s, kind);
  if (result)
    toast(
      "Challenge complete · +" +
        fmt(result.reward) +
        " resources. Back to the bath.",
    );
}

function exportOriginal() {
  const raw = store.recoveryData;
  if (raw === null) return;
  const url = URL.createObjectURL(
    new Blob([raw], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "mammal-preserved-save.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadText(text, name, type = "text/plain") {
  const url = URL.createObjectURL(
    new Blob([text], { type: type + ";charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function inspectBuilding(id) {
  const b = BUILDINGS.find((b) => b.id === id);
  if (!b || !s.owned[id]) return;
  if (id.startsWith("orbital_")) {
    s.stellar.tab = id === "orbital_yard" ? "fleets" : "colonies";
    go("stellar");
    return;
  }
  if (id === "intelligence_directorate") {
    go("directorate");
    return;
  }
  if (id === "autonomous_residence") {
    go("chairman");
    return;
  }
  openDialog(
    b.name,
    `<p class="dialog-copy">${b.desc}</p>${["farm", "forager"].includes(id) && s.research.includes("botany") ? `<div class="field-notes"><h3>Botanical field notes</h3><p class="dialog-copy">${s.owned.farm || 0} cultivated plots · ${s.research.includes("irrigation") ? "Irrigation channels established." : "Irrigation remains an open scientific question."} ${s.research.includes("crop_rotation") ? "Crop rotation is in use." : "Crop rotation has not yet been discovered."}</p><button class="btn secondary" data-inspect-goto="research" data-inspect-discipline="biology">Review biology programme</button></div>` : ""}<p class="dialog-copy">Owned: ${s.owned[id]} · Current resource output: ${fmt(unitRate(s, b) * s.owned[id])} / sec${b.knowledge ? " · " + fmt(b.knowledge * s.owned[id]) + " base knowledge / sec" : ""}</p>${["research_lab", "robotics_lab", "quantum_lab", "biological_institute"].includes(id) ? `<p class="dialog-copy">Laboratory capacity: ${assigned(s)} / ${capacity(s)} assigned.</p><button class="btn" data-inspect-goto="research">Inspect scientific programme</button>` : id === "chalk_hq" ? '<button class="btn" data-inspect-goto="automation">Open departmental management</button>' : `<button class="btn" data-inspect-goto="build">Inspect construction</button>`}`,
  );
}
function applyEraTheme(index) {
  const id = ERAS[index].id;
  if (document.body.dataset.era === id) return;
  document.body.dataset.era = id;
  const colour = [
    "#263d2b",
    "#35472c",
    "#343d3e",
    "#101f26",
    "#0b1730",
    "#0b1022",
  ][index];
  document.querySelector('meta[name="theme-color"]').content = colour;
}
function maybeEraTransition() {
  const current = ERAS[era(s)];
  if (s.scientific.seenEras.includes(current.id) || $("dialog").open) return;
  for (const e of ERAS.slice(0, era(s) + 1))
    if (!s.scientific.seenEras.includes(e.id)) s.scientific.seenEras.push(e.id);
  document.getElementById("era-announcement")?.remove();
  const panel = document.createElement("aside");
  panel.id = "era-announcement";
  panel.className = "era-announcement";
  panel.setAttribute("aria-live", "polite");
  panel.innerHTML = `<span class="eyebrow">A NEW CIVILISATION · ERA 0${era(s) + 1}</span><h2>${current.name}</h2><p>${current.description}</p><button class="btn" data-dismiss-era>Continue discovery</button>`;
  document.body.append(panel);
  document.body.classList.add("era-shifting");
  setTimeout(() => document.body.classList.remove("era-shifting"), 900);
  setTimeout(() => panel.remove(), 10000);
  save();
}
document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-inspect-goto]");
  if (target) {
    $("dialog").close();
    if (target.dataset.inspectDiscipline)
      researchFilter = target.dataset.inspectDiscipline;
    go(target.dataset.inspectGoto);
  }
});
document.addEventListener("keydown", (event) => {
  if (
    (event.key === "Enter" || event.key === " ") &&
    event.target.matches(
      "[data-world-building],[data-world-chairman],[data-tech-inspect]",
    )
  ) {
    event.preventDefault();
    event.target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  }
});

function starSignature(q) {
  return JSON.stringify({
    kind: q.kind,
    system: q.system,
    money: q.money,
    science: q.science,
    materials: q.materials,
    seconds: q.seconds,
    path: q.path,
    blocker: q.blocker,
    specialisation: q.specialisation,
  });
}
function showStellarReview(message = "") {
  const q = stellarQuote(s, pendingStellar);
  pendingStarQuote = starSignature(q);
  openDialog(
    "An interstellar instruction",
    (message ? `<p class="stellar-blocker">${escapeText(message)}</p>` : "") +
      missionReview(s, pendingStellar),
  );
}
document.addEventListener("keydown", (event) => {
  if (
    ["Enter", " "].includes(event.key) &&
    event.target.matches("[data-star-system]")
  ) {
    event.preventDefault();
    s.stellar.selected = event.target.dataset.starSystem;
    save();
    render();
  }
});
