import { CATALOG as c } from "./content.js";
import {
  fmt,
  meets,
  rate,
  knowledgeRate,
  compute,
  autonomy,
  comfort,
  era,
  available,
  unitRate,
  cost,
  quote,
  pendingEvents,
  capacity,
  assigned,
  projectRates,
} from "./engine.js";
import { modified } from "./systems/rules.js";
import { escapeText as esc, duration } from "./discovery-ui.js";
import { avatar, programmeProgress } from "./intelligence-ui.js";
import { outfit, luxuries } from "./chairman-art.js";
export const exact = (n) =>
  Number.isFinite(n)
    ? n.toLocaleString("en", { maximumFractionDigits: 20 })
    : "Unavailable";
export const held = (s, key) =>
  s.ai.programmes.reduce((n, p) => n + p.remaining[key], 0) +
  (key === "money"
    ? s.stellar.routes.reduce((n, r) => n + r.remaining, 0) +
      s.stellar.npcs.reduce((n, r) => n + r.tradeRemaining, 0)
    : 0);
export const knowledgeVisible = (s) =>
  s.science > 0 || s.research.length > 0 || s.owned.research_lab > 0;
export function resourceDock(s, dialog = false) {
  const item = (id, label) =>
    dialog
      ? `<div class="resource-indicator"><small>${label}</small><strong data-ledger="${id}"></strong><span data-ledger="${id}-note"></span></div>`
      : `<button class="resource-indicator" data-resource="${id}" aria-label="Inspect ${label.toLowerCase()}"><small>${label}</small><strong data-ledger="${id}"></strong><span data-ledger="${id}-note"></span></button>`;
  return `<div class="resource-ledger ${dialog ? "dialog-ledger" : ""}" aria-label="Persistent resource balances">${item("money", "Resources")}${knowledgeVisible(s) ? item("science", "Knowledge") : ""}${s.ai.active ? item("compute", "Compute · free/total") : ""}</div>`;
}
export function updateLedger(s) {
  const r = rate(s),
    k = knowledgeRate(s) + r * c.economy.researchPerResource,
    cp = compute(s);
  const values = {
    money: fmt(s.money),
    "money-note": `+${fmt(r)}/s${held(s, "money") ? " · " + fmt(held(s, "money")) + " held" : ""}`,
    science: fmt(s.science),
    "science-note": `+${fmt(k)}/s${held(s, "science") ? " · " + fmt(held(s, "science")) + " held" : ""}`,
    compute: `${fmt(cp.available)} / ${fmt(cp.total)}`,
    "compute-note": `${fmt(cp.occupied)} occupied`,
  };
  document.querySelectorAll("[data-ledger]").forEach((el) => {
    el.textContent = values[el.dataset.ledger];
  });
  document.querySelectorAll("[data-live]").forEach((el) => {
    const v = {
      resources: s.money,
      production: r,
      knowledge: s.science,
      knowledgeRate: k,
      autonomy: autonomy(s).active,
      comfort: comfort(s),
      compute: cp.available,
    };
    el.textContent = fmt(v[el.dataset.live]);
  });
}
export function resourceDetail(s, id) {
  const r = rate(s),
    k = knowledgeRate(s),
    cp = compute(s);
  if (id === "compute")
    return `<p class="section-intro">Reusable processing capacity. Programmes occupy it while running; completion and suspension release it.</p><dl class="ledger-detail"><dt>Available</dt><dd>${cp.available}</dd><dt>Occupied</dt><dd>${cp.occupied}</dd><dt>Total capacity</dt><dd>${cp.total}</dd></dl><h3>Infrastructure</h3><ul>${c.buildings
      .filter((b) => b.compute && s.owned[b.id])
      .map(
        (b) =>
          `<li>${b.name} ×${s.owned[b.id]} · ${b.compute * s.owned[b.id]} base capacity</li>`,
      )
      .join(
        "",
      )}</ul><p class="form-note">Hardware and algorithm discoveries can change capacity and programme demand. Ordinary production continues when Compute is full.</p><button class="btn" data-goto="directorate">Manage programmes</button>`;
  const money = id === "money",
    wallet = money ? s.money : s.science,
    reserve = money ? s.corporate.reserve : s.corporate.scienceReserve,
    heldFunds = held(s, money ? "money" : "science"),
    programmeFunds = s.ai.programmes.reduce(
      (n, p) => n + p.remaining[money ? "money" : "science"],
      0,
    );
  return `<dl class="ledger-detail"><dt>Spendable wallet</dt><dd>${exact(wallet)}</dd><dt>Protected reserve within wallet</dt><dd>${exact(Math.min(wallet, reserve))}</dd><dt>Reserve target</dt><dd>${exact(reserve)}</dd><dt>Available after reserves</dt><dd>${exact(Math.max(0, wallet - reserve))}</dd><dt>Programme budgets held separately</dt><dd>${exact(programmeFunds)}</dd>${money ? `<dt>Route and trade budgets held separately</dt><dd>${exact(heldFunds - programmeFunds)}</dd>` : ""}<dt>Wallet + held budgets</dt><dd>${exact(wallet + heldFunds)}</dd><dt>Generated per second</dt><dd>${exact(money ? r : k + r * c.economy.researchPerResource)}</dd></dl><p class="form-note">Held budgets have already left the wallet. They are never counted twice. Reserves protect automation and bulk construction; direct research and other explicit executive purchases retain your authority to use the wallet.</p><h3>${money ? "Production" : "Knowledge"} breakdown</h3><ul class="contribution-list">${!money ? `<li>Economic activity · ${exact(r * c.economy.researchPerResource)} / sec</li>` : ""}${
    c.buildings
      .filter((b) => s.owned[b.id] && (money ? b.rate : b.knowledge))
      .map(
        (b) =>
          `<li>${b.name} ×${s.owned[b.id]} <strong>${exact((money ? unitRate(s, b) : modified(s, c, "knowledge", b.knowledge, b.id)) * s.owned[b.id])} / sec</strong></li>`,
      )
      .join("") || "<li>No producing infrastructure yet.</li>"
  }</ul>${
    s.stellar.departed
      ? `<h3>Interstellar production</h3><p>${
          Object.entries(s.stellar.worlds)
            .filter(([id, w]) => id !== "s0" && w.owner === "player")
            .map(
              ([id, w]) =>
                esc(w.name) +
                " · " +
                (w.relay
                  ? "communications linked"
                  : "Knowledge archived locally"),
            )
            .join("<br>") || "No colonial production yet."
        }</p><button class="btn secondary" data-goto="stellar">Inspect local production & materials</button>`
      : ""
  }<h3>Recorded expenditure since this update</h3><p>${
    money
      ? Object.entries(s.statistics.spending)
          .filter(([key]) => key !== "knowledge")
          .map(([key, n]) => `${key}: ${exact(n)}`)
          .join(" · ")
      : exact(s.statistics.spending.knowledge) + " knowledge invested"
  }</p><button class="btn secondary" data-goto="automation">Manage reserves</button>`;
}
export function constructionView(s) {
  const p = s.experience.build;
  let buildings = c.buildings.filter(
    (b) =>
      (!p.unlocked || available(s, b)) &&
      (!p.affordable || quote(s, b.id, "1").count > 0) &&
      (!p.query ||
        `${b.name} ${b.desc} ${c.eras[b.era].name}`
          .toLowerCase()
          .includes(p.query.toLowerCase())),
  );
  const score = (b) =>
    unitRate(s, b) + modified(s, c, "knowledge", b.knowledge || 0, b.id) * 25;
  const sorting = {
    era: (a, b) => a.era - b.era,
    price: (a, b) => cost(s, a.id) - cost(s, b.id),
    production: (a, b) => score(b) - score(a),
    efficiency: (a, b) => score(b) / cost(s, b.id) - score(a) / cost(s, a.id),
  };
  buildings.sort(sorting[p.sort]);
  const row = (b) => {
    const q = quote(s, b.id, p.quantity),
      owned = s.owned[b.id] || 0;
    return `<button class="building ${available(s, b) ? "" : "locked"}" data-buy="${b.id}" ${!q.count ? "disabled" : ""}><span class="building-icon">${svgIcon(b.icon)}</span><span class="building-text"><strong>${b.name} <em>×${owned}</em></strong><small>${b.desc}</small><small>Owned ${owned} · ${fmt(unitRate(s, b) * owned)} resources / sec total${b.knowledge ? " · " + fmt(modified(s, c, "knowledge", b.knowledge, b.id) * owned) + " knowledge / sec" : ""}${b.compute ? " · " + fmt(b.compute * owned) + " base Compute" : ""}${b.comfort ? " · " + fmt(b.comfort * owned) + " Comfort" : ""}</small>${!available(s, b) && b.unlockText ? `<small>${b.unlockText}</small>` : ""}<small class="purchase-reason">${esc(q.reason)}</small></span><span class="building-buy"><b class="buy-quantity">${q.count ? "Buy ×" + q.count : available(s, b) ? "Unavailable" : "Locked"}</b><span class="cost">${fmt(q.count ? q.spent : cost(s, b.id))}</span><small>RESOURCES</small></span></button>`;
  };
  const group = (eraIndex, items) =>
    `<details class="construction-category" data-category="${eraIndex}" ${p.collapsed.includes(eraIndex) ? "" : "open"}><summary><span>ERA 0${eraIndex + 1} · ${c.eras[eraIndex].name}</span><small>${items.length} types · ${items.reduce((n, b) => n + (s.owned[b.id] || 0), 0)} owned</small></summary><div class="buildings">${items.map(row).join("")}</div></details>`;
  return `<section class="card construction-controls"><div class="eyebrow">INFRASTRUCTURE · THE DEPARTMENT OF DOING LESS</div><h2>Build a little breathing room.</h2><div class="construction-fields"><label>Find infrastructure<input id="construction-search" type="search" placeholder="Building, purpose or era…" maxlength="100" value="${esc(p.query)}"></label><label>Sort by<select data-build-pref="sort">${[
    ["era", "Era"],
    ["price", "Next unit price"],
    ["production", "Output (resources + knowledge ×25)"],
    ["efficiency", "Economic output per resource"],
  ]
    .map(
      ([v, l]) =>
        `<option value="${v}" ${p.sort === v ? "selected" : ""}>${l}</option>`,
    )
    .join(
      "",
    )}</select></label></div><div class="construction-options"><label><input type="checkbox" data-build-pref="affordable" ${p.affordable ? "checked" : ""}> Affordable only</label><label><input type="checkbox" data-build-pref="unlocked" ${p.unlocked ? "checked" : ""}> Unlocked only</label><div class="quantity-switch" role="group" aria-label="Purchase quantity">${["1", "10", "max"].map((v) => `<button class="btn ${p.quantity === v ? "" : "secondary"}" data-quantity="${v}" aria-pressed="${p.quantity === v}">${v === "max" ? "Max" : "×" + v}</button>`).join("")}</div></div><p class="form-note">Bulk controls buy as many as fit, up to your selected quantity. Reserves and approved programme targets are protected. Efficiency compares economic output; Compute, Comfort and capabilities are shown separately.</p></section><section class="card build-department" aria-label="Infrastructure catalogue">${
    !buildings.length
      ? '<p class="empty-executive">No matching infrastructure. Try clearing a filter; the mammal has not misplaced the civilisation.</p>'
      : p.sort === "era"
        ? [0, 1, 2, 3, 4, 5]
            .map((i) => {
              const items = buildings.filter((b) => b.era === i);
              return items.length ? group(i, items) : "";
            })
            .join("")
        : `<div class="buildings">${buildings.map(row).join("")}</div>`
  }</section>`;
}
import { icon as svgIcon } from "./icons.js";
const jump = (id, label) =>
  `<button class="btn secondary" data-goto="${id}">${label} ${svgIcon("arrow")}</button>`;
const live = (id, value) => `<strong data-live="${id}">${fmt(value)}</strong>`;
export function dashboardView(s) {
  if (era(s) < 3)
    return `<section class="card empty-executive"><h2>The executive office is still a rock.</h2><p>A consolidated dashboard opens in the Corporate era.</p>${jump("automation", "Manage existing policies")}</section>`;
  const a = autonomy(s),
    cp = compute(s),
    active = s.ai.programmes.filter(
      (p) => !["completed", "cancelled"].includes(p.status),
    ),
    blocked = active.filter((p) => p.blocker),
    running = active.filter((p) => p.status === "running"),
    complete = s.ai.programmes.filter((p) => p.status === "completed"),
    events = pendingEvents(s),
    investments = Object.values(s.corporate.proposals).filter(
      (p) => p.status === "pending",
    ).length,
    projects = Object.entries(s.scientific.projects),
    speeds = projectRates(s);
  const programme = (p) => {
    const def = c.intelligence.programmes.find((t) => t.id === p.template);
    return `<article class="executive-item"><div><h3>${esc(def.name)}</h3><span class="badge">${p.status}</span><p>${p.index} / ${p.tasks.length} tasks · ${Math.floor(programmeProgress(s, p))}%</p><div class="progress-track"><div data-ai-progress="${p.id}" class="progress-fill" style="width:${programmeProgress(s, p)}%"></div></div><p>${p.blocker ? esc(p.blocker) : esc(p.tasks[p.index]?.label || "Work complete.")}</p><small>Spent ${fmt(p.spent.money)} resources / ${fmt(p.spent.science)} knowledge · Remaining ${fmt(p.remaining.money)} / ${fmt(p.remaining.science)}</small></div>${jump("directorate", "Inspect & control")}</article>`;
  };
  return `<section class="executive-hero card"><div><span class="eyebrow">THE CHAIRMAN’S DESK · ERA 0${era(s) + 1}</span><h2>Civilisation, at a glance.</h2><p>${s.ai.active ? "“The work is inspectable. Your coconut remains entirely unsupervised.”" : "An organisation capable of supporting its chairman. Please resist appointing a committee to inspect this desk."}</p></div>${s.ai.active ? avatar() : svgIcon("head")}</section><div class="executive-metrics"><article class="card"><small>RESOURCE WALLET</small>${live("resources", s.money)}<p>+${live("production", rate(s))} / sec</p></article><article class="card"><small>KNOWLEDGE</small>${live("knowledge", s.science)}<p>+${live("knowledgeRate", knowledgeRate(s) + rate(s) / 25)} / sec</p></article><article class="card"><small>ACTIVE AUTONOMY</small>${live("autonomy", a.active)}%<p>${a.capable}% organisational capability unlocked</p></article><article class="card"><small>${s.ai.active ? "AVAILABLE COMPUTE" : "PERSONAL COMFORT"}</small>${live(s.ai.active ? "compute" : "comfort", s.ai.active ? cp.available : comfort(s))}<p>${s.ai.active ? `${cp.occupied} occupied / ${cp.total} total` : "Luxury with no productivity obligation"}</p></article></div><div class="executive-grid"><section class="card executive-section"><span class="eyebrow">${s.ai.active ? esc(s.ai.name) + " · EXECUTIVE BRIEFING" : "MATTERS BEFORE THE CHAIRMAN"}</span><h2>${blocked.length ? "Some work needs your direction." : events.length + investments ? "Decisions, whenever you are ready." : "The civilisation is proceeding normally."}</h2><dl class="briefing-list"><dt>Requires a decision</dt><dd>${events.length + investments ? `${events.length} story decisions · ${investments} departmental approvals` : "No pending narrative or departmental approvals."}</dd><dt>Cannot proceed</dt><dd>${blocked.length ? blocked.map((p) => esc(c.intelligence.programmes.find((t) => t.id === p.template).name) + ": " + esc(p.blocker)).join("<br>") : "No reported programme blockers."}</dd><dt>Proceeding normally</dt><dd>${running.length} running programmes · ${projects.filter(([, p]) => !p.paused).length} authorised laboratory projects</dd><dt>Completed objectives</dt><dd>${complete.length} programmes retained in the directorate · ${s.research.length} discoveries</dd><dt>Optional opportunities</dt><dd>${s.ai.initiative ? esc(c.intelligence.programmes.find((p) => p.id === s.ai.initiative.template)?.name || "A strategic recommendation is ready.") : "Research, infrastructure and personal improvements remain available for your review."}</dd></dl><div class="executive-actions">${events.length ? jump("story", "Review decisions") : ""}${investments ? jump("investments", "Review investments") : ""}${s.ai.active ? jump("directorate", "Visit the directorate") : jump("research", "Scientific programme")}${s.ai.active ? jump("conversations", "Talk with " + esc(s.ai.name)) : ""}</div></section><section class="card executive-section"><span class="eyebrow">ORGANISATION</span><h2>Management manages management.</h2>${c.corporate.departments
    .map((d) => {
      const r = s.corporate.departments[d.id];
      return `<div class="department-summary"><h3>${d.name} · Level ${r.level} / 3</h3><p>${r.level ? (r.active ? "Department available" : "Department paused") : "Not yet established"} · ${s.policies[d.policy] ? "Legacy policy enabled" : "Legacy policy disabled"}${s.ai.active && s.ai.authority >= 3 ? " · Executive AI authority available" : ""}</p><p>${d.id === "operations" ? s.statistics.purchases.department + " building units purchased by departmental policy" : d.id === "research" ? s.statistics.research.department + " discoveries purchased by departmental policy" : Object.values(s.corporate.proposals).filter((p) => p.status === "approved").length + " executive investments approved across the organisation"}${d.id === "commerce" ? "" : " since tracking began"}</p></div>`;
    })
    .join(
      "",
    )}<p class="form-note">A department being available does not mean it made a purchase. Programme receipts and the Chronicle record actual work.</p>${jump("automation", "Departments, reserves & policies")}${jump("statistics", "Civilisation statistics")}</section><section class="card executive-section"><span class="eyebrow">AUTHORISED WORK</span><h2>Programmes & laboratory projects</h2>${active.map(programme).join("") || "<p>No active intelligence programmes.</p>"}${projects
    .map(([id, p]) => {
      const t = c.research.find((t) => t.id === id);
      return `<article class="executive-item"><div><h3>${t.name}</h3><p>${p.paused ? "Paused" : speeds[id] ? "In progress" : "Waiting for active R&D"} · ${p.allocation} capacity</p><div class="progress-track"><div class="progress-fill" data-project-fill="${id}" style="width:${(100 * p.progress) / t.project.work}%"></div></div><small data-project-eta="${id}">${duration(speeds[id] ? (t.project.work - p.progress) / speeds[id] : Infinity)} remaining</small></div>${jump("research", "Laboratory controls")}</article>`;
    })
    .join(
      "",
    )}<p class="form-note">Laboratory capacity: ${assigned(s)} assigned / ${capacity(s)} total. No new work is authorised by this dashboard.</p></section><section class="card executive-section"><span class="eyebrow">A LIFE OUTSIDE THE AGENDA</span><h2>${c.eras[era(s)].hq}</h2><p>Comfort ${live("comfort", comfort(s))} · Residence level ${s.corporate.residence} / 2 · ${s.experience.residence.owned.length} personal decorations</p>${jump("residence", "Inspect the residence")}${jump("chairman", "Wardrobe & existing luxuries")}<h3>Recent developments</h3><ol class="recent-developments">${
    s.chronicle
      .slice(-5)
      .reverse()
      .map(
        (e) =>
          `<li>${esc(e.text)}<small>${e.elapsed === null ? "Historical time unrecorded" : duration(e.elapsed) + " civilisation time"}</small></li>`,
      )
      .join("") || "<li>The chronicle awaits its first milestone.</li>"
  }</ol><p>${s.awards.length} achievements earned.</p>${jump("chronicle", "Open Chronicle")}${jump("achievements", "View achievements")}</section></div>`;
}
function decorationArt(id) {
  const d = c.experience.decor.find((x) => x.id === id);
  if (!d) return "";
  const arts = {
    hearth:
      '<path d="M-35 14h70l-8 32h-54Z" fill="#768580"/><path class="residence-glow" d="M-19 13Q-35-12-13-22q-7 16 6 18Q8-34 14-47q31 40 6 60Z" fill="#efb26b"/>',
    plant:
      '<path d="m-17 3 34 0-4 35h-26Z" fill="#b28b62"/><path d="M0 8v-55m0 30q-30-28-29-9m29-4q34-28 29-9m-29-2q-15-29-19-20" fill="none" stroke="#607b54" stroke-width="8"/>',
    garden:
      '<ellipse cy="22" rx="47" ry="17" fill="#71896b"/><path d="M-23 19V-16M0 18v-48m23 50V-8" stroke="#476b53" stroke-width="5"/><circle cx="-23" cy="-21" r="20" fill="#91aa7c"/><circle cy="-38" r="25" fill="#729572"/><circle cx="23" cy="-12" r="18" fill="#b0bb7d"/>',
    aquarium:
      '<path d="M-46-40h92v65h-92Z" fill="#98d2d5" fill-opacity=".65" stroke="#dfd3ad" stroke-width="5"/><path d="M-43-25h86M-43 21h86" stroke="#d6f1e8" stroke-width="2"/><g class="residence-fish" fill="#d5925c"><path d="M-23-9q15-14 25 0-10 14-25 0l-10-7v14Z"/><path d="M8 6q12-10 20 0-8 10-20 0l-7-5v10Z"/></g><path d="M-35 30v16m70-16v16" stroke="#857558" stroke-width="5"/>',
    coconut:
      '<path d="M-41-37h82v7h-82Zm9 7v67m64-67v67m-68-23h72" stroke="#aa925e" stroke-width="6" fill="none"/><path d="m-47-37 47-23 47 23Z" fill="#7c9e83"/><ellipse cy="0" rx="15" ry="14" fill="#a27d47"/><path d="M5-8v-18l9-6" stroke="#e0d8ae" stroke-width="3"/>',
    seat: '<path d="M-47-5q15-1 20-25h15v31h55v17h-90Z" fill="#9c7981" stroke="#ddc698" stroke-width="3"/><path d="M-38 20v16m69-16v16" stroke="#b79f70" stroke-width="5"/>',
    telescope:
      '<path d="m-25-24 45-34 17 21-45 34Z" fill="#c8b381" stroke="#e7e1c8" stroke-width="3"/><path d="M0-10v30m0-6-27 28m27-28 27 28" stroke="#627b80" stroke-width="6"/><ellipse cx="29" cy="-47" rx="7" ry="13" transform="rotate(-38 29 -47)" fill="#a5d6e0"/>',
    artefact:
      '<path d="M-25 10h50v30h-50Z" fill="#758b8d" stroke="#c2d8dc" stroke-width="2"/><path class="residence-glow" d="m-22-30 10-18 27 4 13 25-16 21-30-9Z" fill="#9cd4d2" fill-opacity=".65" stroke="#b9f2f2" stroke-width="2"/><ellipse cy="8" rx="33" ry="8" fill="none" stroke="#85e2ea"/>',
  };
  return `<g aria-label="${esc(d.name)}">${arts[d.kind] || arts.garden}</g>`;
}
export function residenceScene(s) {
  const e = era(s),
    r = s.experience.residence,
    corporate = e >= 3,
    advanced = e >= 4,
    pal = c.eras[e].world.art;
  const bath =
    r.bath === "auto"
      ? advanced
        ? "glass"
        : e >= 2
          ? "copper"
          : "spring"
      : r.bath;
  const wall = advanced
      ? "#203d56"
      : corporate
        ? "#3b5756"
        : e === 2
          ? "#7d6653"
          : "#827d60",
    trim = advanced ? "#a3dfe8" : corporate ? "#d5bc82" : "#d6bc8f";
  const trophy =
    r.trophy === "planetary" && s.ai.stats.planetary
      ? "◉"
      : r.trophy === "science" && s.research.includes("intelligent_systems")
        ? "✧"
        : r.trophy === "soup" && s.events.soup
          ? "♨"
          : "";
  return `<svg class="residence-scene" viewBox="0 0 800 470" role="img" aria-label="Your ${c.eras[e].short.toLowerCase()} residence, ${r.layout} layout, ${r.owned.length} owned decorations. Bath ${bath}. Comfort ${comfort(s)}."><defs><linearGradient id="residence-sky" x2="0" y2="1"><stop stop-color="${advanced ? "#2a4967" : pal.sky || c.eras[e].world.sky}"/><stop offset="1" stop-color="${advanced ? "#9cc3c9" : "#e2d8ac"}"/></linearGradient><linearGradient id="residence-water" x2="0" y2="1"><stop stop-color="#acd9ce"/><stop offset="1" stop-color="#4d999b"/></linearGradient></defs><path d="M0 0h800v470H0Z" fill="url(#residence-sky)"/><circle cx="660" cy="81" r="36" fill="${advanced ? "#d8edf3" : "#f2e1b0"}" opacity=".8"/><path d="M0 210 130 114 260 211 423 126 610 220 800 151v180H0Z" fill="${pal.mountain}" opacity=".55"/><path d="M0 244q180-77 360 1t440-11v236H0Z" fill="${pal.meadow}"/><path d="m103 271 309-87 300 106-312 139Z" fill="${wall}"/><path d="m103 280 297 139 312-129v38L400 467 103 316Z" fill="${advanced ? "#284657" : "#a39979"}"/><path d="m110 275 290 134 302-119" fill="none" stroke="${trim}" stroke-width="5"/>${corporate ? `<path d="m184 235 0-100 208-62 206 67v116L396 331Z" fill="${wall}"/><path d="m198 140 191-55v129L198 270Zm208-55 176 61v110l-176-47Z" fill="${advanced ? "#85b5c8" : "#8dada6"}" fill-opacity=".48" stroke="${trim}" stroke-width="3"/><path d="m161 132 231-77 232 79-23 17-209-70-211 69Z" fill="${trim}"/>${s.corporate.residence >= 1 ? '<path d="m620 240 44-17v79l-44 20Z" fill="#597d72"/><ellipse cx="644" cy="215" rx="43" ry="28" fill="#829c7b"/>' : ""}${s.corporate.residence >= 2 || s.owned.autonomous_residence ? `<path d="m138 212 0-75 38-12v102Z" fill="${trim}"/><path d="m135 133 45-15v-9l-45 15Z" fill="#e3d3a4"/>` : ""}` : `<path d="M181 248v-97l104-44 100 51v102l-100 36Z" fill="${wall}"/><path d="m150 157 134-92 130 94-34 13-96-59-97 61Z" fill="${e === 2 ? "#66564a" : "#a99862"}"/><path d="m252 273 0-83 51-12v112Z" fill="#42544a"/>`}${r.layout === "conservatory" ? `<path d="M80 238V90L400 0l320 96v172" fill="#b7e2dd" fill-opacity=".15" stroke="${trim}" stroke-width="6"/><path d="M400 0v300M80 90l320 100L720 96" fill="none" stroke="${trim}" stroke-width="3"/>` : r.layout === "courtyard" ? '<path d="M52 290q100-71 180-54M560 231q102 0 185 64" fill="none" stroke="#c0c9aa" stroke-width="14"/>' : ""}<g transform="translate(398 321)"><ellipse cy="37" rx="104" ry="27" fill="#203c3a" opacity=".18"/><path d="M-84-8Q-88 45 0 52t84-60Z" fill="${bath === "glass" ? "#a6d8df" : bath === "copper" ? "#b88660" : "#c0bfa0"}" stroke="${trim}" stroke-width="3"/><ellipse cy="-6" rx="84" ry="25" fill="url(#residence-water)"/><g transform="translate(0 -4)"><path d="M-27-46q-17 11-8 27l7 5q-8 20 28 20t28-20l7-5q9-16-8-27-1-32-27-32t-27 32Z" fill="#a5a283" stroke="#666c56" stroke-width="2"/><path d="M-15-49h7m16 0h7M-10-30q10 6 20 0" stroke="#394c3f" stroke-width="3" stroke-linecap="round"/>${outfit(s, e)}</g>${luxuries(s)}<path class="residence-steam" d="M-45-32q-9-10 0-21t0-24m39 32q-9-11 0-22m40 33q-9-11 0-21t0-23" fill="none" stroke="#f4efe0" stroke-opacity=".6" stroke-width="3"/></g>${[
    ["left", 203, 300],
    ["centre", 554, 323],
    ["right", 647, 361],
  ]
    .map(
      ([slot, x, y]) =>
        `<g transform="translate(${x} ${y})">${decorationArt(r.placements[slot])}</g>`,
    )
    .join(
      "",
    )}${trophy ? `<g transform="translate(284 236)"><path d="M-20 0h40v30h-40Z" fill="${trim}"/><text text-anchor="middle" y="-6" font-size="38" fill="${trim}">${trophy}</text></g>` : ""}<path d="M0 448q85-56 159 15M680 470q65-83 120-27" stroke="${pal.tree}" stroke-width="33" fill="none"/></svg>`;
}
export function residenceView(s) {
  const r = s.experience.residence,
    options = (slot, items, base) =>
      `<label>${slot[0].toUpperCase() + slot.slice(1)}<select data-residence="${slot}"><option value="${base}" ${r[slot] === base || r.placements[slot] === base ? "selected" : ""}>${base === "auto" ? "Era original" : "None"}</option>${items.map((d) => `<option value="${d.id}" ${(r[slot] || r.placements[slot]) === d.id ? "selected" : ""}>${esc(d.name)}</option>`).join("")}</select></label>`;
  const owned = c.experience.decor.filter((d) => r.owned.includes(d.id));
  return `<section class="card residence-inspection"><div class="residence-heading"><div><span class="eyebrow">THE PRIVATE RESIDENCE · COMFORT ${comfort(s)}</span><h2>A civilisation worth staying in.</h2><p>${c.eras[era(s)].hq}. No performance targets apply here.</p></div>${jump("chairman", "Wardrobe & residence upgrades")}</div>${residenceScene(s)}<div class="residence-controls"><label>Architecture<select data-residence="layout">${["terrace", "courtyard", "conservatory"].map((id) => `<option value="${id}" ${r.layout === id ? "selected" : ""}>${id[0].toUpperCase() + id.slice(1)}</option>`).join("")}</select></label>${options(
    "bath",
    owned.filter((d) => d.kind === "bath"),
    "auto",
  )}${["left", "centre", "right"]
    .map((slot) =>
      options(
        slot,
        owned.filter((d) => d.kind !== "bath"),
        "none",
      ),
    )
    .join(
      "",
    )}<label>Historical display<select data-residence="trophy"><option value="none">None</option>${[
    ["soup", "The original soup", !!s.events.soup],
    [
      "science",
      "First intelligence blueprint",
      s.research.includes("intelligent_systems"),
    ],
    ["planetary", "Coordinated planet", s.ai.stats.planetary],
  ]
    .filter(([, , ok]) => ok)
    .map(
      ([id, label]) =>
        `<option value="${id}" ${r.trophy === id ? "selected" : ""}>${label}</option>`,
    )
    .join(
      "",
    )}</select></label></div><p class="form-note residence-note">Select a position to place an owned object. Moving it clears its old position. All purchased decorations retain their Comfort when stored. Layout choices are free. Your existing clothing, towels, drinks and residence upgrades are preserved.</p></section><div class="tiles decoration-catalogue">${c.experience.decor.map((d) => `<article class="card decoration"><span class="eyebrow">ERA 0${d.era + 1} · +${d.comfort} COMFORT</span><h3>${d.name}</h3><p>${d.desc}</p>${r.owned.includes(d.id) ? '<span class="badge">OWNED · arrange above</span>' : `<button class="btn" data-decor="${d.id}" ${!available(s, d) || s.money - d.cost < s.corporate.reserve ? "disabled" : ""}>${available(s, d) ? fmt(d.cost) + " resources" : "Unlocks in " + c.eras[d.era].short}</button>`}</article>`).join("")}</div>`;
}
export function conversationsView(s) {
  if (!s.ai.active)
    return '<section class="card empty-executive">Your intelligence is not yet awake.</section>';
  return `<section class="card executive-hero"><div><span class="eyebrow">${esc(s.ai.name)} · OFF THE AGENDA</span><h2>We need not accomplish anything.</h2><p>Authored conversations, remembered locally. No scores, no obligation, no subscription to a magic computer lady.</p></div>${avatar()}</section><div class="conversation-grid">${c.experience.conversations
    .filter((t) => (t.era === undefined || era(s) >= t.era) && meets(s, t.when))
    .map((t) => {
      const memory = s.experience.conversations[t.id],
        choice = t.choices.find((x) => x[0] === memory?.choice);
      return `<article class="card conversation-topic"><h3>${t.title}</h3><p>${t.intro}</p>${choice ? `<blockquote><strong>Chairman:</strong> ${esc(choice[1])}<br><strong>${esc(s.ai.name)}:</strong> ${esc(choice[2])}</blockquote><p class="form-note">Remembered at ${duration(memory.time)} civilisation time.</p>` : `<div class="conversation-choices">${t.choices.map(([id, label]) => `<button class="btn secondary" data-conversation="${t.id}" data-response="${id}">${label}</button>`).join("")}</div>`}</article>`;
    })
    .join("")}</div>`;
}
export function statisticsView(s) {
  const h = s.statistics,
    production = h.production.reduce((a, b) => a + b, 0),
    sum = h.manual + production + h.other;
  const sources = [
    ["Manual", h.manual, "#d8935b"],
    ...h.production.map((n, i) => [
      c.eras[i].short,
      n,
      ["#8b9a68", "#c2ae58", "#af7958", "#6a9a91", "#63b9d3", "#b6a2e9"][i],
    ]),
    ["Activities", h.other, "#ab91be"],
  ];
  const samples = [
    { time: h.since, manual: 0, other: 0, production: [0, 0, 0, 0, 0, 0] },
    ...h.samples,
    {
      time: s.played,
      manual: h.manual,
      other: h.other,
      production: h.production,
    },
  ].filter((p, i, a) => !i || p.time > a[i - 1].time);
  const points = samples.slice(-48),
    width = 640 / Math.max(1, points.length - 1);
  let bars = "";
  for (let i = 1; i < points.length; i++) {
    const p = points[i],
      prev = points[i - 1],
      values = [
        p.manual - prev.manual,
        ...p.production.map((n, j) => n - prev.production[j]),
        p.other - prev.other,
      ],
      total = values.reduce((a, b) => a + b, 0);
    let y = 200;
    values.forEach((n, j) => {
      const height = total ? (180 * n) / total : 0;
      y -= height;
      bars += `<rect x="${(i - 1) * width + 1}" y="${y}" width="${Math.max(1, width - 2)}" height="${height}" fill="${sources[j][2]}"><title>${duration(p.time)} · ${sources[j][0]}: ${exact(n)} resources (${total ? ((100 * n) / total).toFixed(1) : 0}%)</title></rect>`;
    });
  }
  const metric = (label, value) =>
    `<div><dt>${label}</dt><dd>${value}</dd></div>`;
  return `<section class="card executive-section"><span class="eyebrow">CIVILISATION STATISTICS · MEASURED, NOT IMAGINED</span><h2>From labour to leisure.</h2><p>${h.legacy ? `Your earlier lifetime totals are preserved. Source breakdowns, Knowledge generation, spending and era durations begin at this update (${duration(h.since)} civilisation time). Earlier attribution is unknown.` : "Detailed statistics have been recorded since this civilisation began."}</p><div class="executive-actions"><button class="btn" data-export-statistics>Export statistical report</button>${jump("chronicle", "Exportable Chronicle")}</div><dl class="statistics-grid">${metric("Lifetime Resources generated", exact(s.total))}${metric("Lifetime gathering actions", exact(s.taps))}${metric("Recorded Knowledge generated", exact(h.knowledge))}${metric("Recorded manual Resources", exact(h.manual))}${metric("Recorded economic production", exact(production))}${metric("Building purchases: manual / department / AI", `${h.purchases.manual} / ${h.purchases.department} / ${h.purchases.ai}`)}${metric("Completed laboratory projects", h.projects)}${metric("Completed programme cycles", h.programmes)}${metric("Highest recorded production", exact(h.peaks.production) + " / sec")}${metric("Highest recorded Knowledge rate", exact(h.peaks.knowledge) + " / sec")}${metric("Highest recorded Autonomy", h.peaks.autonomy + "%")}${metric("Total credited civilisation time", duration(s.played))}</dl></section><section class="card executive-section"><span class="eyebrow">THE CHANGING SOURCE OF PROSPERITY</span><h2>Who is doing the work?</h2><p>Share of newly generated Resources in each recorded interval. Infrastructure is grouped by its era; this measures production sources, not whether a player or an AI purchased them.</p><svg class="history-chart" viewBox="0 0 660 230" role="img" aria-label="Resource source share across the last ${Math.max(0, points.length - 1)} intervals. Manual ${fmt(h.manual)}, infrastructure ${fmt(production)}, activities ${fmt(h.other)} recorded overall."><path d="M0 200H650" stroke="currentColor" opacity=".2"/>${bars}<text x="0" y="224" fill="currentColor" font-size="12">${duration(points[0]?.time ?? 0)}</text><text x="640" y="224" text-anchor="end" fill="currentColor" font-size="12">${duration(s.played)}</text></svg>${points.length < 2 ? '<p class="form-note">A little history first. Samples begin after five credited minutes.</p>' : ""}<div class="history-legend">${sources.map(([label, n, color]) => `<span><i style="background:${color}"></i>${label} · ${sum ? ((100 * n) / sum).toFixed(1) : 0}%</span>`).join("")}</div><details><summary>Read the source totals</summary><dl class="ledger-detail">${sources.map(([label, n]) => `<dt>${label}</dt><dd>${exact(n)}</dd>`).join("")}</dl></details><p class="form-note">Up to 255 cumulative samples are retained. Sampling intervals expand as history grows; the chart shows at most 48 points. Original individual actions are not stored.</p></section><div class="executive-grid"><section class="card executive-section"><h2>Investment, with receipts.</h2><dl class="ledger-detail">${Object.entries(
    h.spending,
  )
    .map(
      ([key, n]) =>
        `<dt>${key === "knowledge" ? "Scientific investment (Knowledge)" : key[0].toUpperCase() + key.slice(1) + " (Resources)"}</dt><dd>${exact(n)}</dd>`,
    )
    .join(
      "",
    )}</dl><p class="form-note">Reservations, refunds and transfers are excluded. Luxury includes original cosmetics and residence upgrades purchased after tracking began.</p></section><section class="card executive-section"><h2>Time in each civilisation.</h2><dl class="ledger-detail">${h.eraSeconds.map((n, i) => `<dt>${c.eras[i].short}</dt><dd>${duration(n)}</dd>`).join("")}</dl><p class="form-note">Credited active and offline time only, with the existing eight-hour offline cap. Historical era durations from older saves are unknown.</p></section></div>`;
}
