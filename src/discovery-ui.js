import {
  RESEARCH,
  DISCIPLINES,
  ACTIVITIES,
  COSMETICS,
  CATALOG,
} from "./content.js";
import {
  capacity,
  assigned,
  projectRates,
  canResearch,
  available,
  fmt,
  comfort,
  activityQuestion,
} from "./engine.js";
import { prerequisites } from "./systems/science.js";
import { icon } from "./icons.js";
export const escapeText = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        ch
      ],
  );
export const duration = (seconds) =>
  seconds === null
    ? "Time unknown"
    : !Number.isFinite(seconds)
      ? "Paused"
      : seconds < 60
        ? Math.ceil(seconds) + "s"
        : seconds < 3600
          ? Math.ceil(seconds / 60) + "m"
          : (seconds / 3600).toFixed(1) + "h";
const discipline = (id) =>
  DISCIPLINES.find((d) => d.id === id)?.name || "Engineering";
export function researchMap(s) {
  const depth = new Map();
  function tier(t) {
    if (depth.has(t.id)) return depth.get(t.id);
    const deps = prerequisites(t);
    const value = deps.length
      ? Math.max(...deps.map((id) => tier(RESEARCH.find((t) => t.id === id)))) +
        1
      : 0;
    depth.set(t.id, value);
    return value;
  }
  RESEARCH.forEach(tier);
  const used = new Map(),
    positions = new Map();
  for (const t of RESEARCH) {
    const col = Math.max(
      0,
      DISCIPLINES.findIndex((d) => d.id === t.discipline),
    );
    let row = tier(t);
    while (used.has(col + ":" + row)) row++;
    used.set(col + ":" + row, true);
    positions.set(t.id, { x: col * 190 + 14, y: row * 84 + 62 });
  }
  const height = Math.max(...[...positions.values()].map((p) => p.y)) + 85;
  return `<details class="research-map"><summary>${icon("research")} Explore the connected research tree · ${RESEARCH.length} discoveries</summary><p class="form-note">Scroll the map to trace branches. Select a node to inspect it. All prerequisites must be completed; cross-discipline links are included.</p><div class="research-map-scroll" tabindex="0" aria-label="Scrollable research tree"><svg viewBox="0 0 960 ${height}" width="960" height="${height}" role="group" aria-label="Branching scientific research tree">${DISCIPLINES.map((d, i) => `<text x="${i * 190 + 18}" y="28" class="map-heading">${escapeText(d.name)}</text>`).join("")}${RESEARCH.flatMap(
    (t) =>
      prerequisites(t).map((id) => {
        const from = positions.get(id),
          to = positions.get(t.id);
        return `<path class="research-edge ${s.research.includes(id) ? "complete" : ""}" d="M${from.x + 80} ${from.y + 44} C${from.x + 80} ${from.y + 70},${to.x + 80} ${to.y - 28},${to.x + 80} ${to.y}"/>`;
      }),
  ).join("")}${RESEARCH.map((t) => {
    const p = positions.get(t.id),
      done = s.research.includes(t.id);
    return `<g tabindex="0" role="button" data-tech-inspect="${t.id}" aria-label="Inspect ${escapeText(t.name)}" class="research-node ${done ? "complete" : ""}"><rect x="${p.x}" y="${p.y}" width="166" height="48" rx="7"/><text x="${p.x + 9}" y="${p.y + 18}">${escapeText(t.name.length > 25 ? t.name.slice(0, 23) + "…" : t.name)}</text><text class="node-detail" x="${p.x + 9}" y="${p.y + 35}">${done ? "✓ Discovered" : t.project ? "Laboratory project" : "Practical discovery"} · Era ${t.era + 1}</text></g>`;
  }).join("")}</svg></div></details>`;
}
export function requirements(s, t) {
  const deps = prerequisites(t);
  return `<div class="research-prerequisites">${
    deps.length
      ? deps
          .map((id) => {
            const other = RESEARCH.find((x) => x.id === id);
            return `<button class="prerequisite ${s.research.includes(id) ? "complete" : ""}" data-tech-inspect="${id}">${s.research.includes(id) ? "✓" : "↳"} ${escapeText(other.name)} <small>${discipline(other.discipline)}</small></button>`;
          })
          .join("")
      : '<span class="form-note">No prior discovery required.</span>'
  }</div>`;
}
export function researchDetail(s, t) {
  const p = s.scientific.projects[t.id],
    done = s.research.includes(t.id);
  return `<span class="badge">${discipline(t.discipline)} · ERA ${t.era + 1}</span><h2>${escapeText(t.name)}</h2><p class="dialog-copy">${escapeText(t.desc)}</p>${requirements(s, t)}<p class="dialog-copy">${done ? "Already discovered." : p ? "Project authorised; manage its capacity in Research." : t.project ? fmt(t.cost) + " knowledge upfront · " + duration(t.project.work) + " at one baseline capacity unit. Requires a laboratory and R&D department." : fmt(t.cost) + " knowledge · immediate practical discovery."}</p><button class="btn" data-goto="research">Open scientific programme ${icon("arrow")}</button>`;
}
export function researchView(s, filter = "all", showCompleted = false) {
  const cap = capacity(s),
    used = assigned(s),
    projects = Object.entries(s.scientific.projects),
    rates = projectRates(s);
  return `<section class="card programme-header"><div><span class="eyebrow">THE SCIENTIFIC PROGRAMME</span><h2>Ask better questions. Delegate the experiments.</h2><p>${s.research.length} / ${RESEARCH.length} discoveries · <strong id="science-capacity">${used} / ${cap} laboratory capacity assigned</strong></p></div><label>Programme focus<select id="science-priority"><option value="balanced">Balanced capacity</option>${DISCIPLINES.map((d) => `<option value="${d.id}" ${s.scientific.priority === d.id ? "selected" : ""}>${d.name}</option>`).join("")}</select></label></section><p class="section-intro">Early discoveries are immediate. New corporate projects use knowledge paid upfront and assigned laboratory capacity. Focus rebalances capacity between funded projects and guides your enabled practical-research policy. It never funds projects. Manually funded projects can use your knowledge reserve.</p><section class="science-projects" aria-label="Funded research projects">${
    projects.length
      ? projects
          .map(([id, p]) => {
            const t = RESEARCH.find((t) => t.id === id),
              speed = rates[id] || 0;
            return `<article class="card project-card" data-project-card="${id}"><div class="project-title"><span class="badge">${discipline(t.discipline)}</span><span class="project-eta" data-project-eta="${id}">${duration(speed ? (t.project.work - p.progress) / speed : Infinity)} remaining</span></div><h3>${escapeText(t.name)}</h3><p>${escapeText(t.desc)}</p><div class="progress-track"><div class="progress-fill" data-project-fill="${id}" style="width:${(p.progress / t.project.work) * 100}%"></div></div><div class="project-controls"><label>Capacity share<select data-project-allocation="${id}">${Array.from({ length: Math.max(cap, p.allocation) }, (_, i) => `<option ${p.allocation === i + 1 ? "selected" : ""}>${i + 1}</option>`).join("")}</select></label><button class="btn secondary" data-project-pause="${id}">${p.paused ? "Resume" : "Pause"}</button></div><small class="form-note">Knowledge already invested: ${fmt(p.paid)}. Only assigned, unpaused projects progress, including while offline (eight-hour cap).</small></article>`;
          })
          .join("")
      : '<div class="card science-empty"><h3>No laboratory projects running.</h3><p>Practical discoveries build your foundations. Establish a corporate laboratory and R&D department to authorise longer investigations.</p></div>'
  }</section>${researchMap(s)}<div class="discipline-filters" role="group" aria-label="Research discipline"><button class="btn ${filter === "all" ? "" : "secondary"}" data-discipline="all">All disciplines</button>${DISCIPLINES.map((d) => `<button class="btn ${filter === d.id ? "" : "secondary"}" data-discipline="${d.id}">${icon(d.icon)} ${d.name} <small>${RESEARCH.filter((t) => t.discipline === d.id && s.research.includes(t.id)).length}/${RESEARCH.filter((t) => t.discipline === d.id).length}</small></button>`).join("")}</div><div class="research-ledger-controls"><span class="form-note">${showCompleted ? "All discoveries, including previous investments." : "Next investigations. Completed discoveries remain in the tree and ledger."}</span><button class="btn secondary" data-toggle-completed aria-pressed="${showCompleted}">${showCompleted ? "Hide completed discoveries" : "Show completed discoveries"} (${s.research.length})</button></div><div class="tiles research-discoveries">${RESEARCH.filter(
    (t) =>
      (filter === "all" || t.discipline === filter) &&
      (showCompleted || !s.research.includes(t.id)),
  )
    .sort((a, b) => a.era - b.era)
    .map((t) => {
      const done = s.research.includes(t.id),
        funded = !!s.scientific.projects[t.id];
      return `<article class="card tech-card ${done ? "discovered" : ""}" id="discovery-${t.id}"><span class="badge">${discipline(t.discipline)} · ERA ${t.era + 1}</span><h3>${escapeText(t.name)}</h3><p>${escapeText(t.desc)}</p>${requirements(s, t)}<button class="btn" data-tech="${t.id}" ${canResearch(s, t) ? "" : "disabled"}>${done ? icon("check") + " Discovered" : funded ? "Project funded" : t.project ? "Fund project · " + fmt(t.cost) + " knowledge" : "Discover · " + fmt(t.cost) + " knowledge"}</button>${t.project ? `<span class="form-note">${duration(t.project.work)} baseline work · allocate capacity after funding.</span>` : ""}<span class="form-note">${done ? "Research retained permanently for this civilisation." : !available(s, t) ? "Needs the appropriate era/infrastructure" + (t.project ? ", a laboratory and an R&D department." : ".") : prerequisites(t).some((id) => !s.research.includes(id)) ? "Complete all prerequisites above." : t.project && used >= cap ? "No free capacity: pause or reallocate a funded project." : ""}</span></article>`;
    })
    .join(
      "",
    )}</div>${s.research.includes("intelligent_systems") ? `<article class="card science-dossier"><span class="badge">INTELLIGENCE READINESS DOSSIER</span><h2>A foundation. Not a first mind.</h2><p>Advanced computing, information theory, machine learning and organisational research are complete. ${s.ai.active ? "Your intelligence is now online. Coordinate authorised programmes through the Intelligence Directorate." : "Review scientific, computational and organisational readiness in the Intelligence Directorate, then explicitly activate the first mind."}</p><button class="btn secondary" data-goto="directorate">Visit Intelligence Directorate</button><p>Complete Planetary Automation, prepare orbital infrastructure and explicitly authorise departure to reach Interstellar Sovereignty. Multiversal Monopoly and ascension remain disabled.</p></article>` : ""}`;
}
export function activitiesView(s) {
  const active = s.activities.active;
  return `<section class="card activities-panel"><div class="card-heading"><h2>${icon("research")} Fieldwork & simulations</h2></div><p class="section-intro">Optional investigations, with no production failures or maintenance penalties. Think at your own pace.</p>${
    active
      ? activityGame(s)
      : `<div class="tiles">${ACTIVITIES.map((a) => {
          const r = s.activities.records[a.id],
            wait = r ? Math.max(0, a.cooldown - (s.played - r.last)) : 0;
          return `<article class="activity-offer"><h3>${a.name}</h3><p>${a.description}</p><button class="btn" data-start-activity="${a.id}" ${!available(s, a) || wait > 0 ? "disabled" : ""}>${!available(s, a) ? "Research " + (a.id === "patterns" ? "Actually looking at things" : "Electricity, to the correct places") : wait > 0 ? "Resting · " + duration(wait) : "Begin investigation"}</button></article>`;
        }).join("")}</div>`
  }${s.activities.feedback ? `<p class="activity-feedback" role="status">${escapeText(s.activities.feedback)}</p>` : ""}</section>`;
}
function activityGame(s) {
  const a = s.activities.active;
  return `<div class="activity-game"><div class="project-title"><h3>${ACTIVITIES.find((x) => x.id === a.id).name}</h3><button class="text-btn" data-abandon-activity>Leave activity · no penalty</button></div>${
    a.id === "patterns"
      ? `<p>Analysis ${a.step + 1} / 3 · ${escapeText(activityQuestion(s).question)}</p><div class="activity-answers">${activityQuestion(
          s,
        )
          .answers.map(
            (answer, i) =>
              `<button class="btn secondary" data-activity-move="${i}">${escapeText(answer)}</button>`,
          )
          .join("")}</div>`
      : `<p>Make all six lamps green. Each switch flips its own lamp and both neighbours in the ring (A connects to F). Your real production remains safe.</p><div class="circuit-lamps">${[0, 1, 2, 3, 4, 5].map((i) => `<button class="circuit-switch ${(a.lamps >> i) & 1 ? "lit" : ""}" data-activity-move="${i}" aria-label="Switch ${"ABCDEF"[i]}, lamp ${(a.lamps >> i) & 1 ? "on" : "off"}"><span>${(a.lamps >> i) & 1 ? "●" : "○"}</span>Switch ${"ABCDEF"[i]}</button>`).join("")}</div>`
  }</div>`;
}
export function chairmanView(s) {
  return `<article class="card chairman-profile"><div class="eyebrow">THE CHAIRMAN · PERSONAL AFFAIRS</div><h2>Same mammal. Better bath.</h2><p>Comfort <strong>${comfort(s)}</strong> · Residence level ${s.corporate.residence}. Clothing follows civilisation automatically unless you equip an owned robe. Coconuts and warm water remain essential.</p><p class="form-note">Comfort measures residence and cosmetic investment. It grants no economic bonus, laboratory capacity or autonomy.</p><button class="btn secondary" data-reset-outfit>Use era-appropriate outfit</button></article><div class="tiles cosmetics-grid">${COSMETICS.map(
    (item) => {
      const owned = s.chairman.owned.includes(item.id),
        equipped = s.chairman.equipped[item.slot] === item.id;
      return `<article class="card tech-card"><span class="badge">${item.slot.toUpperCase()} · +${item.comfort} COMFORT</span><h3>${item.name}</h3><p>${item.desc}</p><button class="btn" ${owned ? `data-equip="${item.id}"` : `data-cosmetic="${item.id}"`} ${(owned && !equipped) || (!owned && available(s, item) && s.money >= item.cost) ? "" : "disabled"}>${equipped ? "Equipped" : owned ? "Equip" : "Invest · " + fmt(item.cost)}</button><span class="form-note">${!available(s, item) ? "Requires its era and relevant scientific discovery." : "A personal luxury. No productivity multiplier."}</span></article>`;
    },
  ).join("")}</div>`;
}
export function chronicleView(s) {
  const past = s.chronicle.filter((e) => e.elapsed === null),
    current = s.chronicle.filter((e) => e.elapsed !== null);
  const entries = (list) =>
    list
      .map(
        (e) =>
          `<li><span class="chronicle-date">${e.elapsed === null ? "Historical time unknown" : "Run " + (e.run + 1) + " · +" + duration(e.elapsed)}</span><h3>${escapeText(e.text)}</h3>${e.detail ? `<p>${escapeText(e.detail)}</p>` : ""}</li>`,
      )
      .join("");
  return `<div class="chronicle-export"><h2>The civilisation remembers.</h2><div><button class="btn" data-export-chronicle>Export chronicle</button><button class="btn secondary" data-copy-chronicle>Copy chronicle</button></div></div><p class="section-intro">A factual record of discoveries, decisions and executive comforts. Elapsed civilisation time includes credited offline time. Recovered facts have no invented dates.</p>${past.length ? `<details class="card recovered-history"><summary>Before the chronicle · ${past.length} recovered facts</summary><p class="form-note">These facts came from the previous save. Their precise dates and relative order were not recorded.</p><ol class="chronicle-list">${entries(past)}</ol></details>` : ""}<ol class="chronicle-list">${entries(current)}</ol>${!past.length && !current.length ? '<p class="form-note">Your first milestone will appear here.</p>' : ""}`;
}
