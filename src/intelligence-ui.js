import { taskProgress } from "./systems/interstellar.js";
import { CATALOG } from "./content.js";
import {
  compute,
  aiRequirements,
  aiRecommendations,
  aiPlan,
  planetaryRequirements,
  fmt,
} from "./engine.js";
import { escapeText as esc, duration } from "./discovery-ui.js";
const authorities = CATALOG.intelligence.authorities;
export function avatar() {
  return '<svg class="ai-avatar" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="53"/><path d="M60 9 104 35v50L60 111 16 85V35Z"/><path d="M60 27 89 44v33L60 94 31 77V44Z"/><path d="m31 44 29 17 29-17M60 61v33"/><circle class="ai-core" cx="60" cy="60" r="9"/></svg>';
}
const checklist = (rows) =>
  `<ul class="ai-checklist">${rows.map(([label, met]) => `<li class="${met ? "met" : ""}"><span>${met ? "✓" : "○"}</span>${esc(label)}</li>`).join("")}</ul>`;
export function aiWorld(s) {
  if (!s.ai.active) {
    if (!s.research.includes("intelligent_systems")) return "";
    return `<section class="card ai-world"><div>${avatar()}</div><div><span class="eyebrow">INTELLIGENCE READINESS</span><h2>A blueprint is ready. A mind is not yet awake.</h2><p>Science, infrastructure and organisational readiness must meet before activation.</p><button class="btn" data-ai-birth>Review activation requirements</button></div></section>`;
  }
  const c = compute(s),
    last = s.ai.messages.filter((m) => m.speaker === "ai").at(-1);
  return `<section class="card ai-world"><div>${avatar()}</div><div><span class="eyebrow">${esc(s.ai.name)} · ${authorities[s.ai.authority].name}</span><h2>Your intelligence has an agenda.</h2><p>${esc(last?.text || "The organisation is ready for instructions.")}</p><p class="ai-compute-summary"><strong>${c.occupied} / ${c.total} Compute occupied</strong> · ${c.available} available</p><button class="btn" data-goto="directorate">Visit the Intelligence Directorate</button></div></section>`;
}
export function birthView(s) {
  return `<div class="ai-birth">${avatar()}<span class="eyebrow">THE FIRST INTELLIGENCE</span><h2>Someone is about to ask why.</h2><p class="dialog-copy">“My capabilities include scientific reasoning, strategic planning and the coordination of complex systems. What is my purpose?”</p>${checklist(aiRequirements(s))}<label class="ai-field">Name your intelligence<input id="ai-name" value="Mara" maxlength="24" autocomplete="off"></label><div class="ai-purpose-choices">${CATALOG.intelligence.purposes.map((p) => `<button class="btn secondary" data-ai-activate="${p.id}" ${aiRequirements(s).every(([, met]) => met) ? "" : "disabled"}>${p.name}</button>`).join("")}</div><p class="form-note">Activation opens the fifth era. Your first instruction is preserved for future dialogue. This is an authored character running entirely on your device.</p></div>`;
}
export function activationView(s) {
  return `<div class="ai-birth ai-awakening">${avatar()}<span class="eyebrow">ERA 05 · THE AGE OF INTELLIGENCE</span><h2>${esc(s.ai.name)} is online.</h2>${s.ai.messages
    .slice(0, 3)
    .map(
      (m) =>
        `<p class="ai-dialogue ${m.speaker}"><strong>${m.speaker === "ai" ? esc(s.ai.name) : "Chairman"}</strong>${esc(m.text)}</p>`,
    )
    .join(
      "",
    )}<button class="btn" data-goto="directorate">Continue · Visit the Directorate</button><p class="form-note">Adviser authority is active. No spending has been authorised.</p></div>`;
}
function taskList(tasks) {
  return `<ol class="ai-task-list">${tasks.map((t) => `<li><strong>${esc(t.label)}</strong><small>${t.type === "build" ? "Construction target: own " + t.target : t.type === "research" ? "Fund and complete a laboratory project" : t.type === "stellar" ? "Funded physical mission; completion waits for actual work" : "Commissioned integration work"} · ${duration(t.work)} coordination${t.money ? " · " + fmt(t.money) + " resources" : ""}${t.science ? " · " + fmt(t.science) + " knowledge" : ""}</small></li>`).join("")}</ol>`;
}
export function approvalView(s, id) {
  const p = aiPlan(s, id);
  if (!p) return "";
  const tasks = s.ai.authority === 1 ? p.tasks.slice(0, 1) : p.tasks;
  const money = Math.ceil(tasks.reduce((n, t) => n + t.money, 0) * 1.15),
    science = tasks.reduce((n, t) => n + t.science, 0);
  return `<span class="eyebrow">REVIEW AN AUTHORISATION · ${p.def.category}</span><h2>${esc(p.def.name)}</h2><p class="dialog-copy">${esc(p.def.description)}</p>${taskList(tasks)}<p class="dialog-copy">Compute: ${p.compute} · Estimated ${duration(p.seconds)} baseline work. Lab sharing, queues and blockers can extend this. ${esc(p.def.tradeoff)}</p>${p.blocker ? `<p class="ai-blocker">${esc(p.blocker)}</p>` : ""}<div class="ai-budget-fields"><label class="ai-field">Total resource budget<input id="ai-money-budget" type="number" inputmode="decimal" min="0" max="1e15" value="${money}"></label><label class="ai-field">Total knowledge budget<input id="ai-science-budget" type="number" inputmode="decimal" min="0" max="1e15" value="${science}"></label></div>${s.ai.authority >= 3 ? '<label class="ai-checkbox"><input type="checkbox" id="ai-share-budget"> Allow Executive to share unused headroom with other opted-in programmes. Aggregate authorised funds remain fixed.</label>' : ""}${s.ai.authority >= 4 && p.def.standing ? '<label class="ai-checkbox"><input type="checkbox" id="ai-standing"> Standing objective: reassess this same category within the total budget below.</label><label class="ai-field">Maximum cycles (1–10)<input id="ai-cycles" type="number" min="1" max="10" value="3"></label><p class="form-note">Standing mandates do not participate in Executive pooling. The entered budgets cover ALL cycles. They are never automatically replenished. Economic expansion may choose eligible resource-producing corporate/Intelligence buildings; compute expansion may choose data centres or researched quantum labs. No new category, scientific project or narrative decision is authorised by these standing objectives.</p>' : ""}<p class="form-note">Whole-unit budgets (maximum 1 quadrillion per resource) are reserved now, separately from your spendable balance. Current reserves must remain intact. Started laboratory projects remain funded under R&D if you later suspend or cancel; unspent programme funds are recoverable.</p><button class="btn" data-ai-authorise="${id}" ${p.blocker || s.ai.authority === 0 ? "disabled" : ""}>${s.ai.authority === 0 ? "Adviser cannot execute" : s.ai.authority === 1 ? "Authorise one task" : "Authorise programme & reserve budgets"}</button>`;
}
export function programmeProgress(s, p) {
  const task = p.tasks[p.index];
  let progress = task ? p.progress / task.work : 0;
  if (task?.type === "stellar") progress = taskProgress(s, p, task);
  if (task?.type === "research") {
    const t = CATALOG.research.find((t) => t.id === task.id),
      funded = s.scientific.projects[task.id];
    progress = s.research.includes(task.id)
      ? 1
      : 0.2 * progress + 0.8 * (funded ? funded.progress / t.project.work : 0);
  }
  return Math.min(100, (100 * (p.index + progress)) / p.tasks.length);
}
function programmeCard(s, p) {
  const def = CATALOG.intelligence.programmes.find((t) => t.id === p.template),
    closed = ["completed", "cancelled"].includes(p.status),
    task = p.tasks[p.index];
  return `<article class="card ai-programme" data-ai-programme="${p.id}"><div class="project-title"><span class="badge">${p.kind === "standing" ? "STANDING MANDATE" : p.kind === "task" ? "INDIVIDUAL TASK" : "STRATEGIC PROGRAMME"}</span><strong class="ai-status">${p.status.toUpperCase()}</strong></div><h3>${def.name}</h3><p>${task ? "Current: " + esc(task.label) : "All authorised tasks settled."}</p><div class="progress-track"><div class="progress-fill" data-ai-progress="${p.id}" style="width:${programmeProgress(s, p)}%"></div></div><p class="ai-blocker" data-ai-blocker="${p.id}" ${p.blocker ? "" : "hidden"}>${esc(p.blocker)}</p><div class="ai-ledger"><span>Remaining <strong>${fmt(p.remaining.money)} resources · ${fmt(p.remaining.science)} knowledge</strong></span><span>Actual expenditure <strong>${fmt(p.spent.money)} resources · ${fmt(p.spent.science)} knowledge</strong></span><span>Refunded <strong>${fmt(p.refunded.money)} resources · ${fmt(p.refunded.science)} knowledge</strong></span><span>Cycles <strong>${p.cycles} / ${p.maxCycles}</strong></span></div>${p.transferIn.money || p.transferOut.money || p.transferIn.science || p.transferOut.science ? `<p class="form-note">Authorised pooling: received ${fmt(p.transferIn.money)} resources / ${fmt(p.transferIn.science)} knowledge; transferred ${fmt(p.transferOut.money)} / ${fmt(p.transferOut.science)}.</p>` : ""}<details><summary>Instructions & actual work · ${p.index}/${p.tasks.length} current tasks</summary>${taskList(p.tasks)}<ol class="ai-receipts">${p.receipts.map((r) => `<li>${esc(r.label)}<small>+${duration(r.time)} civilisation · ${fmt(r.money)} resources / ${fmt(r.science)} knowledge spent</small></li>`).join("") || "<li>No work completed yet.</li>"}</ol></details>${!closed ? `<div class="ai-controls"><label class="ai-field">Queue priority<select data-ai-priority="${p.id}">${["Low", "Normal", "High"].map((name, i) => `<option value="${i}" ${p.priority === i ? "selected" : ""}>${name}</option>`).join("")}</select></label><button class="btn secondary" data-ai-control="${p.status === "suspended" ? "resume" : "suspend"}" data-ai-id="${p.id}">${p.status === "suspended" ? "Resume" : "Suspend"}</button><button class="btn secondary" data-ai-budget="${p.id}">Add budget</button><button class="btn secondary" data-ai-cancel="${p.id}">Cancel & recover funds</button></div>` : p.remaining.money || p.remaining.science ? `<button class="btn secondary" data-ai-control="recover" data-ai-id="${p.id}">Recover remaining funds when wallet has room</button>` : ""}</article>`;
}
export function directorateView(s) {
  if (!s.ai.active)
    return `<section class="card ai-prerequisites">${birthView(s)}</section>`;
  const c = compute(s),
    ongoing = s.ai.programmes.filter(
      (p) => !["completed", "cancelled"].includes(p.status),
    ),
    history = s.ai.programmes.filter((p) =>
      ["completed", "cancelled"].includes(p.status),
    ),
    rows = planetaryRequirements(s),
    met = rows.filter(([, ok]) => ok).length;
  return `<section class="card ai-presence"><div class="ai-persona"><div>${avatar()}<span class="ai-online">LOCAL INTELLIGENCE · ONLINE</span></div><div><span class="eyebrow">INTELLIGENCE DIRECTORATE</span><h2>${esc(s.ai.name)}</h2><p>Scientific reasoning. Strategic coordination. Extremely qualified bath supervision.</p><button class="btn secondary" data-ai-chat>Speak with ${esc(s.ai.name)}</button><button class="text-btn" data-ai-rename>Rename intelligence</button></div></div><div class="ai-conversation" aria-label="Conversation with your intelligence">${s.ai.messages
    .slice(-5)
    .map(
      (m) =>
        `<p class="ai-dialogue ${m.speaker}"><strong>${m.speaker === "ai" ? esc(s.ai.name) : "Chairman"}</strong>${esc(m.text)}</p>`,
    )
    .join(
      "",
    )}</div><div class="ai-observations"><span>Research instructions: ${fmt(s.ai.observations.curiosity)}</span><span>Manual gathers: ${fmt(s.ai.observations.manual)}</span><span>Delegated purchases / tasks: ${fmt(s.ai.observations.delegated)}</span><span>Personal luxury spending: ${fmt(s.ai.observations.luxury)}</span><span>Approved / declined: ${s.ai.observations.approved} / ${s.ai.observations.rejected}</span></div><p class="form-note">A bounded record of behaviour and authored memories, not an affection meter. Multiple traits coexist.</p></section><section class="card ai-authority"><div><span class="eyebrow">DELEGATED AUTHORITY</span><h2>You retain the final word.</h2><p>${authorities[s.ai.authority].description}</p><p class="form-note">Enabled Executive coordination counts toward active Autonomy without enabling ordinary spending policies. Paused departments still reduce it.</p></div><label class="ai-field">Authority level<select id="ai-authority">${authorities.map((a, i) => `<option value="${i}" ${i === s.ai.authority ? "selected" : ""} ${i > s.ai.unlocked ? "disabled" : ""}>${a.name}${i > s.ai.unlocked ? " · locked" : ""}</option>`).join("")}</select></label><details><summary>Authority unlock requirements</summary><ol>${authorities.map((a) => `<li><strong>${a.name}</strong> · ${a.description}</li>`).join("")}</ol></details></section><section class="ai-capacity card" aria-label="Reusable computational capacity"><div><span class="eyebrow">REUSABLE COMPUTE</span><strong data-ai-compute>${c.occupied} occupied · ${c.available} available · ${c.total} total</strong></div><p>Capacity is occupied by active coordination and released on suspension or completion. Queued work cannot stop ordinary production or manual play.</p></section>${s.ai.initiative ? `<aside class="card ai-initiative"><span class="eyebrow">${esc(s.ai.name)} NOTICED AN OPPORTUNITY</span><p>${esc(s.ai.initiative.text)}</p><button class="btn secondary" data-ai-review="${s.ai.initiative.template}">Review suggestion</button><button class="text-btn" data-ai-decision="deferred" data-ai-template="${s.ai.initiative.template}">Later</button></aside>` : ""}<section aria-label="Approved programmes"><h2>Work under your instructions</h2><p class="section-intro">Budgets are isolated from normal spending. Operations mandates and departmental pauses still apply. Executive transfers require both programmes to opt in. Completed work is retained on cancellation. Routine policies avoid reserved task targets, including suspended programmes; manual purchases can still satisfy those goals, and cancellation releases the reservation.</p><div class="ai-programmes">${ongoing.map((p) => programmeCard(s, p)).join("") || '<article class="card ai-empty"><p>No programmes authorised. A perfectly respectable time to think.</p></article>'}</div></section><section class="ai-recommendations" aria-label="Strategic recommendations"><div class="project-title"><h2>Proposed programmes</h2><button class="text-btn" data-ai-review-dismissed>Review dismissed objectives</button></div><p class="section-intro">Recommendations reflect actual holdings, research and current priorities. Each review shows its exact proposed tasks. Nothing is funded until you authorise it.</p><div class="tiles">${aiRecommendations(
    s,
  )
    .map(
      (p) =>
        `<article class="card ai-proposal"><span class="badge">${p.def.category}</span><h3>${p.def.name}</h3><p>${p.def.description}</p><p class="ai-tradeoff">${p.def.tradeoff}</p>${p.blocker ? `<p class="form-note">${esc(p.blocker)}</p>` : `<p>${fmt(p.money)} resources · ${fmt(p.science)} knowledge<br>${p.compute} Compute · ≈ ${duration(p.seconds)} baseline</p><p class="form-note">${p.tasks.map((t) => esc(t.label)).join(" → ")}</p>`}<div class="ai-controls"><button class="btn" data-ai-review="${p.id}" ${p.blocker ? "disabled" : ""}>Review ${s.ai.authority === 1 ? "individual task" : "programme"}</button><button class="text-btn" data-ai-decision="declined" data-ai-template="${p.id}">Decline</button><button class="text-btn" data-ai-decision="deferred" data-ai-template="${p.id}">Defer</button></div></article>`,
    )
    .join(
      "",
    )}</div></section><section class="card ai-planetary" id="planetary-dashboard"><span class="eyebrow">END-OF-ERA OBJECTIVE</span><h2>The Planetary Automation Project</h2><p>${s.ai.stats.planetary ? "Complete. The civilisation can sustain its programmes. The chairman retains the final word." : "A civilisation capable of sustaining and developing itself, without requiring the mammal to supervise every biscuit."}</p><div class="progress-track"><div class="progress-fill" style="width:${s.ai.stats.planetary ? 100 : (met / rows.length) * 100}%"></div></div>${checklist(rows)}<button class="btn" data-ai-review="planetary" ${aiPlan(s, "planetary").blocker ? "disabled" : ""}>Review planetary integration</button><p class="form-note">Planetary completion opens orbital engineering and an explicitly authorised departure. Multiversal Monopoly and ascension remain future chapters.</p></section><details class="card ai-archive"><summary>Programme archive · ${history.length} retained records</summary>${
    history
      .slice()
      .reverse()
      .map((p) => programmeCard(s, p))
      .join("") || "<p>No completed or cancelled programmes yet.</p>"
  }</details>`;
}
export function intelligenceBriefing(report, name) {
  const a = report.ai;
  if (!a?.active) return "";
  return `<section class="ai-briefing"><span class="eyebrow">${esc(name)} · AUTHORISED WORK REPORT</span><p class="dialog-copy">“Here is what we actually accomplished. The coconut’s contribution remains difficult to quantify.”</p><p class="dialog-copy">${a.programmes} strategic programme cycle(s) completed. Actual expenditure: ${fmt(a.spent.money)} resources and ${fmt(a.spent.science)} knowledge, from previously reserved budgets.</p><ul class="briefing-list">${
    a.receipts
      .filter((r) => r.type !== "satisfied")
      .map(
        (r) =>
          `<li>${esc(r.label)} · ${fmt(r.money)} resources / ${fmt(r.science)} knowledge</li>`,
      )
      .join("") || "<li>No programme purchases or funded tasks occurred.</li>"
  }</ul>${a.blockers.length ? '<p class="dialog-copy">Waiting for your attention:</p><ul class="briefing-list">' + a.blockers.map((b) => `<li>${esc(CATALOG.intelligence.programmes.find((p) => p.id === b.template).name)}: ${esc(b.text)}</li>`).join("") + "</ul>" : ""}<p class="form-note">Only explicitly approved programmes or bounded standing mandates executed. No narrative choices were made. Unspent funds remain recoverable.</p></section>`;
}
