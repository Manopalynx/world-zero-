import { intelligenceBriefing } from "./intelligence-ui.js";
import { CATALOG, CORPORATE, BUILDINGS, POLICIES } from "./content.js";
import {
  autonomy,
  departmentCost,
  canDevelop,
  policyUnlocked,
  fmt,
  knowledgeRate,
  eligibleProposals,
} from "./engine.js";
import { icon } from "./icons.js";
export function policyControl(s, p) {
  const d = CORPORATE.departments.find((d) => d.policy === p.id),
    paused =
      d &&
      s.corporate.departments[d.id].level &&
      !s.corporate.departments[d.id].active;
  return `<div class="toggle-row">${icon(p.icon)}<div class="toggle-text"><strong>${p.name}</strong><p>${p.description}${paused ? " · Department paused." : ""}</p></div><button class="toggle" role="switch" aria-label="${p.name}" aria-checked="${s.policies[p.id]}" data-policy="${p.id}" ${policyUnlocked(s, p.id) ? "" : "disabled"}></button></div>`;
}
export function reserves(s) {
  return `<div class="card budget-card"><div><h3>Executive reserves</h3><p>Automatic purchases keep these balances available. Your manual orders can spend them.</p></div><label>Resource reserve<input id="resource-reserve" inputmode="decimal" type="number" min="0" max="1e100" value="${s.corporate.reserve}"></label><label>Knowledge reserve<input id="science-reserve" inputmode="decimal" type="number" min="0" max="1e100" value="${s.corporate.scienceReserve}"></label><button class="btn secondary" data-corporate="save-reserves">Save reserves</button>${s.research.includes("accounting") ? `<div class="budget-presets"><button class="btn secondary" data-budget-preset="60">Reserve 1 minute of output</button><button class="btn secondary" data-budget-preset="300">Reserve 5 minutes of output</button></div>` : ""}</div>`;
}
export function departments(s) {
  const a = autonomy(s);
  return `<div class="corporate-lead"><div><div class="eyebrow">CHAIRMAN’S CONTROL CENTRE</div><h2>Hard work hard. Management drink coconut.</h2><p>${fmt(knowledgeRate(s))} independent knowledge / sec · Networks improve departmental bonuses by ${5 * Math.min(5, s.owned.communications)}%.</p></div><div class="autonomy-dial"><strong>${a.active}%</strong><span>Active autonomy</span><small>${a.capable}% capability unlocked</small></div></div><p class="form-note">Capabilities count when unlocked; active autonomy also requires enabled policies and running departments. Autonomy unlocks robotics at 45%, advanced development at 60% and executive comforts at 50–75%.</p><div class="department-grid">${CORPORATE.departments
    .map((d) => {
      const r = s.corporate.departments[d.id];
      return `<section class="card department-card"><div class="department-heading">${icon(d.icon)}<span><h3>${d.name}</h3><small>${r.level ? "LEVEL " + r.level + " / 3" : "NOT ESTABLISHED"}</small></span>${r.level ? `<button class="text-btn" data-pause="${d.id}">${r.active ? "Pause" : "Resume"}</button>` : ""}</div><p>${d.benefit}</p><ol>${d.path.map((text, i) => `<li class="${r.level > i ? "complete" : ""}">${r.level > i ? "✓ " : ""}${text}</li>`).join("")}</ol>${r.level < 3 ? `<button class="btn" data-develop="${d.id}" ${canDevelop(s, d.id) ? "" : "disabled"}>${r.level ? "Develop to level " + (r.level + 1) : "Establish department"} · ${fmt(departmentCost(s, d.id))}</button><p class="form-note">${r.level === 1 && !s.owned.communications ? "Needs a communications network." : r.level === 2 && (!s.owned.robotics_lab || a.active < 60) ? "Needs robotics and 60% active autonomy." : "Resource investment. Discounts reflect your soup history and founding philosophy."}</p>` : '<span class="badge">FULLY DEVELOPED · MORE MANAGEMENT THAN WORK</span>'}${policyControl(
        s,
        POLICIES.find((p) => p.id === d.policy),
      )}</section>`;
    })
    .join(
      "",
    )}</div>${reserves(s)}<div class="card budget-card"><div><h3>Departmental mandates</h3><p>Keep ultimate control over what your departments invest in.</p></div><label>Construction target<select id="build-target" ${s.owned.robotics_lab && s.corporate.departments.operations.level >= 2 ? "" : "disabled"}><option value="balanced">Use general purchasing priority</option>${BUILDINGS.map((b) => `<option value="${b.id}" ${s.corporate.buildTarget === b.id ? "selected" : ""}>${b.name}</option>`).join("")}</select><small>Robotics and Operations level 2 unlock targeted purchasing.</small></label><label>Research priority<select id="research-priority" ${s.corporate.departments.research.level >= 2 ? "" : "disabled"}>${[
    ["catalog", "Discovery order"],
    ["cheapest", "Cheapest discovery"],
    ["corporate", "Corporate technology first"],
  ]
    .map(
      ([id, label]) =>
        `<option value="${id}" ${s.corporate.researchPriority === id ? "selected" : ""}>${label}</option>`,
    )
    .join(
      "",
    )}</select></label></div><div class="card executive-residence"><span class="eyebrow">ESSENTIAL EXECUTIVE INFRASTRUCTURE</span><h2>${s.corporate.residence ? CORPORATE.residence[s.corporate.residence - 1].name : "The chairman’s residence"}</h2><p>A private residence, an extravagant bath and a budget protected from committee review.</p>${s.corporate.residence < 2 ? `<button class="btn" data-corporate="residence" ${a.active >= CORPORATE.residence[s.corporate.residence].autonomy && s.money >= CORPORATE.residence[s.corporate.residence].cost ? "" : "disabled"}>Upgrade residence · ${fmt(CORPORATE.residence[s.corporate.residence].cost)}</button><p class="form-note">Requires ${CORPORATE.residence[s.corporate.residence].autonomy}% active autonomy. A comfort investment; no resource multiplier.</p>` : '<span class="badge">BATHTUB FUNDING: EXCESSIVE</span>'}</div>`;
}
export function executiveProposals(s) {
  const entries = CORPORATE.proposals.filter(
    (p) => s.corporate.proposals[p.id],
  );
  return `<p class="section-intro">Departments submit one proposal at a time while the game is open. Investments are optional, permanent strategic choices. Alternatives within the same programme are mutually exclusive.</p>${
    entries.length
      ? entries
          .map((p) => {
            const r = s.corporate.proposals[p.id],
              open = ["pending", "deferred"].includes(r.status);
            return `<article class="card proposal-investment"><div class="eyebrow">${CORPORATE.departments.find((d) => d.id === p.department).name} · ${r.status.toUpperCase()}</div><h2>${p.name}</h2><p>${p.benefit}</p><p class="proposal-tradeoff">${p.tradeoff}</p><p class="form-note">Investment: ${fmt(p.cost)} resources · Programme: ${p.group.replaceAll("_", " ")}</p>${
              open
                ? `${
                    r.status === "pending"
                      ? `<details class="proposal-alternatives"><summary>Compare alternative strategies</summary>${
                          eligibleProposals(s)
                            .filter(
                              (other) =>
                                other.group === p.group && other.id !== p.id,
                            )
                            .map(
                              (other) =>
                                `<div><h3>${other.name}</h3><p>${other.benefit}</p><p>${other.tradeoff}</p><button class="btn secondary" data-alternative="${other.id}" data-from="${p.id}">Request this alternative · ${fmt(other.cost)}</button></div>`,
                            )
                            .join("") ||
                          "<p>This opportunity follows your earlier decisions; no alternative proposal is available.</p>"
                        }</details>`
                      : ""
                  }<div class="proposal-actions"><button class="btn" data-invest="${p.id}" data-decision="approve" ${s.money >= p.cost && eligibleProposals(s).some((x) => x.id === p.id) ? "" : "disabled"}>Approve · ${fmt(p.cost)}</button><button class="btn secondary" data-invest="${p.id}" data-decision="decline">Decline</button><button class="btn secondary" data-invest="${p.id}" data-decision="defer">Defer 5 active minutes</button></div>`
                : ""
            }</article>`;
          })
          .join("")
      : '<article class="card story-card"><h2>No papers on your desk.</h2><p>Establish a department to begin receiving proposals. Later proposals depend on development, philosophy and soup history.</p></article>'
  }`;
}
export function briefingView(report, name = "Mara") {
  return `<div class="eyebrow">EXECUTIVE BRIEFING · WHILE YOU WERE AWAY</div>${report.commentary ? `<p class="dialog-copy">${report.commentary}</p>` : ""}<p class="dialog-copy">Production credited for ${Math.floor(report.seconds / 60)} minutes, capped at eight hours.</p><div class="briefing-totals"><strong>+${fmt(report.reward)}<small>resources</small></strong><strong>+${fmt(report.research)}<small>research / knowledge</small></strong></div><p class="dialog-copy">Includes ${fmt(report.knowledge)} knowledge generated directly by laboratories. ${report.ai?.active ? "Any programme spending listed below was covered by explicit authorisation. Ordinary departmental automation and narrative decisions did not execute offline." : "No purchases, research spending, proposals or decisions were made while you were away."}</p>${report.completed?.length ? `<p class="dialog-copy">Explicitly funded projects completed: ${report.completed.map((id) => CATALOG.research.find((t) => t.id === id)?.name || id).join(", ")}. ${report.ai?.active ? "Only explicitly authorised programme tasks could initiate additional research." : "No new projects were initiated."}</p>` : ""}${report.pendingEvents.length || report.proposals.length ? `<p class="dialog-copy">Awaiting your authority:</p><ul class="briefing-list">${[...report.pendingEvents, ...report.proposals].map((name) => `<li>${name}</li>`).join("")}</ul>` : '<p class="dialog-copy">No outstanding decisions are on your desk.</p>'}${intelligenceBriefing(report, name)}<button class="btn" data-action="close-dialog">Back to the bath</button>`;
}
