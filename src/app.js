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
  fresh,
  era,
  loyalty,
  cost,
  unitRate,
  rate,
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
  empirePanel = "automation",
  lastTick = Date.now(),
  lastAuto = 0,
  saveAt = 0,
  line = 0;
const initialMessage = loaded.message;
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
    `<div class="shell"><aside class="sidebar"><a class="brand" href="./" aria-label="Mammal Clicker home"><span class="brand-symbol">${icon("head")}</span><span><b>MAMMAL</b><small>CLICKER</small></span></a><div class="nav-label">A modest little empire</div><nav aria-label="Main navigation">${nav.map(([id, i, label]) => `<button class="nav-btn" data-view="${id}">${icon(i)}<span>${label}</span>${id === "story" ? '<span class="dot dot-alert" id="story-dot" hidden></span>' : ""}</button>`).join("")}</nav><div class="sidebar-bottom"><div class="sidebar-quote">“From primordial soup to unlimited power.”<span>ONE VERY COMFORTABLE MAMMAL</span></div><div class="side-settings"><button data-action="settings">${icon("settings")} Settings</button><span class="version">v0.3</span></div></div></aside><main class="content"><header class="topbar"><div class="breadcrumb"><span>WORLD ZERO</span><span>/</span><span>Mammal Clicker</span></div><div class="topbar-right"><span class="save-status"><i class="dot"></i><span id="save-state">Progress saved locally</span></span><span class="edition">The founding era</span><button class="round-btn" data-action="settings" aria-label="Open settings">${icon("settings")}</button></div></header><div class="page">${loaded.blocked ? `<aside class="save-recovery" id="save-recovery" role="alert"><p>${initialMessage}</p><button class="btn" data-action="settings">Recover saved progress</button></aside>` : ""}<div id="page-heading"></div><section class="stats" aria-label="Civilisation resources"><div class="stat"><span class="stat-icon">${icon("resource")}</span><div><span class="stat-label">Available resources</span><strong class="stat-number" id="money">0</strong></div><span class="stat-note">A humble fortune</span></div><div class="stat"><span class="stat-icon">${icon("leaf")}</span><div><span class="stat-label">Passive production</span><strong class="stat-number" id="rate">0</strong><span class="stat-unit">/ sec</span></div></div><div class="stat"><span class="stat-icon">${icon("research")}</span><div><span class="stat-label">Research points</span><strong class="stat-number" id="science">0</strong><span class="stat-unit">RP</span></div></div></section><div id="screen"></div><footer class="footer"><span>A WORLD ZERO EXPERIMENT <span aria-hidden="true"> · </span> v0.3.0<br><a href="https://github.com/Manopalynx/world-zero-" target="_blank" rel="noopener">Made for the long game ↗</a></span><em id="incidental">${LINES[line]}</em></footer></div></main></div>`;
  render();
  updateSave();
}
function render() {
  const e = era(s),
    d = ERAS[e],
    h =
      view === "world"
        ? [`ERA 0${e + 1} · ${d.name}`, d.title, d.description]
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
}
function progress() {
  const d = ERAS[era(s)];
  return `<div class="card progress-card"><div class="progress-top"><strong>${d.goal ? "Next chapter · " + ERAS[era(s) + 1].name : "The founding chapters are complete"}</strong><span id="progress-pct"></span></div><div class="progress-track"><div class="progress-fill" id="progress-fill"></div></div><div class="progress-bottom"><span id="progress-total"></span><span>${d.goal ? "Lifetime resources" : "Chalk Industries comes in a future release"}</span></div></div>`;
}
function worldView() {
  const e = era(s);
  return `<div class="world-grid"><section class="world-col" aria-label="Your living settlement"><div class="active-frenzy" id="frenzy-banner" ${!s.activeChallenge ? "hidden" : ""}><strong>${CHALLENGES.find((x) => x.id === s.activeChallenge?.id)?.name || "Challenge"}</strong><span id="frenzy-status"></span></div><div class="card world-card"><div class="world-top"><span class="world-label">${ERAS[e].world.label}</span><span class="world-weather">${icon("sun")} Pleasantly unproductive</span></div><div id="world-art">${world(s)}</div><div class="world-foot"><span><i class="dot"></i><strong>${ERAS[e].world.status}</strong></span><span>${icon("home")}<span id="building-count"></span> buildings</span><span>${icon("bath")} Bath: operational</span></div></div><button class="gather" id="gather" aria-label="Gather resources">${icon("head")}<strong>Gather resources</strong><small id="tap-power">+1 per click</small></button><p class="gather-note">Click. Get resources. Eventually, convince someone else to do it.</p><div class="below-grid"><div class="card chronicle-card"><span class="log-icon">${icon("story")}</span><div><div class="eyebrow">The mammal’s inner monologue</div><p>${ERAS[e].quote}</p></div><button class="text-btn" data-goto="story">Story ${icon("arrow")}</button></div>${progress()}</div></section><aside aria-label="Civilisation overview"><div class="card"><div class="card-heading"><h2>${icon("home")} Your civilisation</h2></div><div class="overview-body">${
    BUILDINGS.filter((b) => s.owned[b.id])
      .map(
        (b) =>
          `<p><strong>${b.name} ×${s.owned[b.id]}</strong><span>+${fmt(unitRate(s, b) * s.owned[b.id])} / sec</span></p>`,
      )
      .join("") ||
    "<p>No buildings yet. Start with a controlled fire in Build.</p>"
  }<button class="btn" data-goto="build">Open Build ${icon("arrow")}</button></div></div><div class="hq-card"><div class="eyebrow">${icon("home")} Your headquarters</div><strong>${ERAS[e].hq}</strong><p>Comfort level: improving. Ambition level: concerning.</p></div></aside></div>`;
}
function researchView() {
  return `<p class="section-intro">Every 25 resources produced earns 1 research point. Curiosity is automatic. The paperwork is yours.</p><div class="tiles">${RESEARCH.map((t) => `<article class="card tech-card"><span class="icon-box">${icon(t.icon)}</span><h3>${t.name}</h3><p>${t.desc}</p><button class="btn" data-tech="${t.id}">${s.research.includes(t.id) ? icon("check") + " Researched" : `${t.cost} RP · Research`}</button><span class="form-note">${t.requires && !s.research.includes(t.requires) ? "Requires " + RESEARCH.find((r) => r.id === t.requires).name : era(s) < t.era ? "Unlocks in " + ERAS[t.era].name : ""}</span></article>`).join("")}</div>`;
}
function storyView() {
  return (
    EVENTS.map((event) => {
      const choice = event.choices.find((c) => c.id === s.events[event.id]);
      return `<article class="card story-card"><span class="badge">${icon("story")} STORY EVENT</span><h2>${event.title}</h2><p>${event.text}</p>${!meets(s, event.unlock) || !available(s, event) ? `<p class="badge">${icon("lock")} ${event.unlockText || "Discover more to unlock this event."}</p>` : choice ? `<div class="choice-list"><div class="choice"><span><strong>${icon("check")} ${choice.name}</strong><small>${choice.result}</small><small>${choice.desc}</small></span><span class="badge">DECIDED</span></div><p class="form-note">Civilisation loyalty: ${loyalty(s)} / 100. Your path is saved with your empire.</p></div>` : `<div class="choice-list">${event.choices.map((c) => `<button class="choice" data-choice="${c.id}" data-event="${event.id}"><span><strong>${c.name}</strong><small>${c.desc}</small></span>${icon("arrow")}</button>`).join("")}</div><p class="form-note">Choose a direction for your civilisation. Decisions are permanent for this save.</p>`}</article>`;
    }).join("") +
    CHALLENGES.map(
      (def) =>
        `<article class="card challenge-card"><div><span class="eyebrow">Optional · A short burst of effort</span><h3>${def.name}</h3><p>${def.description}</p></div><button class="btn challenge-start" id="start-${def.id}" data-challenge="${def.id}">Start challenge</button></article>`,
    ).join("") +
    `<div class="card roadmap" aria-label="Civilisation roadmap">${ERAS.map((e, i) => `<div class="era-step"><small>ERA ${i === ERAS.length - 1 ? "∞" : "0" + (i + 1)}</small><strong>${e.short}</strong><span>${e.future ? "FUTURE CHAPTER" : i <= era(s) ? "DISCOVERED" : "UNDISCOVERED"}</span></div>`).join("")}</div>`
  );
}
function buildView() {
  const e = era(s);
  return `<section class="card build-department"><div class="card-heading"><h2>${icon("tool")} Build your civilisation</h2><small>BUY ×1</small></div><p class="build-desc">Make yourself comfortable. Then make someone else do the work.</p><div class="buildings">${BUILDINGS.map((b) => `<button class="building ${available(s, b) ? "" : "locked"}" data-buy="${b.id}" title="${b.desc}"><span class="building-icon">${icon(available(s, b) ? b.icon : "lock")}</span><span class="building-text"><strong>${b.name}</strong><small>${b.desc}</small><small>${b.era > e ? "Era 0" + (b.era + 1) + " · " + ERAS[b.era].short : "+" + fmt(unitRate(s, b)) + " / sec · Owned " + s.owned[b.id]}</small></span><span class="building-buy">${icon("resource")}<span class="cost">${fmt(cost(s, b.id))}</span><small>${available(s, b) ? "RESOURCES" : "LOCKED"}</small></span></button>`).join("")}</div><div class="build-footer">All purchases are ethically questionable. And permanent.</div></section>`;
}
function empireView() {
  const panels = {
    automation: automationView,
    achievements: achievementsView,
    proposals: proposalsView,
    ascension: ascensionView,
  };
  return `<div class="empire-tabs" role="group" aria-label="Empire departments">${[
    ["automation", "Automation"],
    ["achievements", "Achievements"],
    ["proposals", "R&D proposals"],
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
  return `<p class="section-intro">Configure the departments that work on your behalf. Research unlocks additional policies.</p><div class="card">${POLICIES.map((p) => `<div class="toggle-row">${icon(p.icon)}<div class="toggle-text"><strong>${p.name}</strong><p>${p.description}</p></div><button class="toggle" role="switch" aria-label="${p.name}" aria-checked="${s.policies[p.id]}" data-policy="${p.id}" ${policyUnlocked(s, p.id) ? "" : "disabled"}></button></div>`).join("")}<div class="policy-select"><label for="priority">Construction & civilisation policy</label><select id="priority">${PRIORITIES.map((p) => `<option value="${p.id}" ${s.priority === p.id ? "selected" : ""}>${p.name}</option>`).join("")}</select></div></div><p class="form-note">${Object.values(s.policies).filter(Boolean).length} automation policies enabled. Passive production is always collected, including up to 8 hours away. Automatic spending runs while the game is open. Existing decisions stay in force.</p>`;
}
function achievementsView() {
  return `<p class="section-intro">${s.awards.length} of ${ACHIEVEMENTS.length} achievements earned. No bonuses. Just the quiet satisfaction of an increasingly alarming résumé.</p><div class="tiles">${ACHIEVEMENTS.map((a) => `<article class="card achievement ${s.awards.includes(a.id) ? "" : "unearned"}"><span class="medal">${icon(s.awards.includes(a.id) ? "award" : "lock")}</span><div><h3>${a.name}</h3><p>${a.desc}</p><span class="form-note">${s.awards.includes(a.id) ? "EARNED" : "YET TO BE DISCOVERED"}</span></div></article>`).join("")}</div>`;
}
function proposalsView() {
  return `<form id="proposal-form" class="card proposal-form"><div class="field"><label for="proposal-type">Department</label><select id="proposal-type"><option>New building</option><option>Story event</option><option>Research & automation</option><option>General improvement</option><option>Bug report</option></select></div><div class="field"><label for="proposal-title">Give your proposal a name</label><input id="proposal-title" maxlength="100" placeholder="e.g. The interdimensional soup pipeline" required></div><div class="field"><label for="proposal-body">Convince the administration</label><textarea id="proposal-body" maxlength="6000" placeholder="What does it do? Why does the mammal need it? Is the bathtub involved?" required></textarea></div><button class="btn" type="submit">Prepare GitHub proposal ${icon("arrow")}</button><p class="form-note">Opens a prefilled GitHub Issue for you to review and submit. A GitHub account is required. Nothing is sent automatically. Accepted contributions can be credited in the game.</p></form>`;
}
function update() {
  $("money").textContent = fmt(s.money);
  $("rate").textContent = fmt(rate(s));
  $("science").textContent = fmt(s.science);
  $("story-dot").hidden = pendingEvents(s).length === 0;
  if ($("tap-power"))
    $("tap-power").textContent = "+" + fmt(power(s)) + " per click";
  if ($("building-count"))
    $("building-count").textContent = Object.values(s.owned).reduce(
      (a, b) => a + b,
      0,
    );
  for (const b of document.querySelectorAll("[data-buy]")) {
    const item = BUILDINGS.find((x) => x.id === b.dataset.buy);
    b.disabled =
      !available(s, item) ||
      s.money < cost(s, item.id) ||
      s.owned[item.id] >= 10000;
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
function go(id) {
  if (["automation", "achievements", "proposals", "ascension"].includes(id)) {
    empirePanel = id;
    id = "empire";
  }
  view = id;
  render();
  window.scrollTo({ top: 0, behavior: "instant" });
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
    `<div class="dialog-top"><h2>${title}</h2><button class="round-btn" data-action="close-dialog" aria-label="Close dialog">${icon("close")}</button></div>${body}`;
  $("dialog").showModal();
}
function settings() {
  save();
  openDialog(
    "The administration",
    `<p class="dialog-copy">Your empire saves automatically in this browser. Keep a portable backup for another device, or whenever the mammal distrusts technology.</p><p class="dialog-copy">${storage ? "Local saving is available." : "Local saving is unavailable. Please export a backup."} Offline production is capped at 8 hours. Original and previous release saves are migrated automatically.</p><div class="dialog-actions">${store.blocked ? (store.recoveryData !== null ? `<button class="btn" data-action="export-original">Export preserved save</button>` : "") : `<button class="btn" data-action="export">Export save</button>`}<button class="btn secondary" data-action="import">Import save</button></div><div class="dialog-divider"><button class="text-btn" data-action="help">How to play ${icon("help")}</button></div><div class="dialog-divider"><button class="text-btn" data-action="reset">Begin a new civilisation</button><small>Erases this browser’s current progress after confirmation.</small></div>`,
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
    `<p class="dialog-copy">1. Gather resources. Your first controlled fire costs 15 and produces resources automatically.</p><p class="dialog-copy">2. Buy buildings to grow your settlement. At 1,500 lifetime resources, agriculture unlocks. At 25,000, industry arrives.</p><p class="dialog-copy">3. Every 25 resources produces a research point. Research a better stick first, then pursue delegation.</p><p class="dialog-copy">4. Visit Story to decide who owns the soup, or try an optional frenzy for a boost.</p><p class="dialog-copy">5. Open Empire and configure the Control Centre to automate construction. Close the game whenever you like: buildings earn up to 8 hours of offline production.</p><p class="dialog-copy">This release includes three eras. Corporate, cosmic and prestige chapters are planned for later releases.</p>`,
  );
}
let pendingImport = null;
document.addEventListener("click", (event) => {
  const b = event.target.closest("button");
  if (!b || b.disabled) return;
  if (b.dataset.panel) {
    empirePanel = b.dataset.panel;
    render();
    return;
  }
  if (b.dataset.view) {
    go(b.dataset.view);
    return;
  }
  if (b.dataset.goto) {
    go(b.dataset.goto);
    return;
  }
  let changed = false;
  const oldEra = era(s);
  if (b.id === "gather") {
    const n = gather(s);
    float(n, event);
    changed = true;
    rewardChallenge("gather");
  }

  if (b.dataset.buy && buy(s, b.dataset.buy)) {
    changed = true;
    rewardChallenge("build");
    render();
  }
  if (b.dataset.tech && research(s, b.dataset.tech)) {
    changed = true;
    rewardChallenge("research");
    toast(
      "Research complete. " +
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
document.addEventListener("change", (event) => {
  if (event.target.id === "priority") {
    s.priority = event.target.value;
    save();
  }
});
$("import").addEventListener("change", async (event) => {
  try {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > 100000) throw Error();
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
    `## Chalk R&D proposal\n\nDepartment: ${type}\n\n${body}\n\n---\nSubmitted from Mammal Clicker v0.3.0`,
  );
  window.open(url.href, "_blank", "noopener");
});
let observedEra = era(s),
  storyUnlocked = pendingEvents(s).length > 0;
setInterval(() => {
  const now = Date.now();
  tick(s, (now - lastTick) / 1000);
  lastTick = now;
  let changed = false;
  if (now - lastAuto >= 1000) {
    const before = {
      buildings: JSON.stringify(s.owned),
      research: JSON.stringify(s.research),
      events: JSON.stringify(s.events),
    };
    automate(s);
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
  const newAwards = awards(s);
  for (const a of newAwards) toast("Achievement · " + a.name);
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
  if (document.hidden) {
    const now = Date.now();
    tick(s, (now - lastTick) / 1000);
    lastTick = now;
    save();
  }
});
window.addEventListener("pagehide", save);
shell();
if (initialMessage) toast(initialMessage);
if (away.reward >= 1)
  toast(
    "While you were bathing · +" +
      fmt(away.reward) +
      " resources (" +
      Math.floor(away.seconds / 60) +
      " minutes away).",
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
