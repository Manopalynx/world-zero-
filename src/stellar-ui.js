import { CATALOG as c } from "./content.js";
import {
  fmt,
  stellarReadiness,
  stellarRequirements,
  stellarChart,
  stellarQuote,
  stellarRates,
  stellarRegional,
  rate,
  comfort,
  compute,
} from "./engine.js";
import {
  IDENTITIES,
  PLANET_TYPES,
  SPECIALISATIONS,
  STAGES,
  VESSELS,
  NPCS,
  ANOMALIES,
} from "./data/interstellar.js";
import { escapeText as esc, duration } from "./discovery-ui.js";
import { avatar } from "./intelligence-ui.js";
import { residenceScene } from "./executive-ui.js";
import {
  worldName,
  playerWorlds,
  itinerary,
  journeySeconds,
  personalTravelQuote,
} from "./systems/interstellar.js";
const action = (kind, label, attrs = "") =>
  `<button class="btn secondary" data-star-review="${kind}" ${attrs}>${label}</button>`;
const goto = (tab, label) =>
  `<button class="btn secondary" data-star-tab="${tab}" data-star-open>${label} ↗</button>`;
const check = (rows) =>
  `<ul class="stellar-checklist">${rows.map(([label, met]) => `<li class="${met ? "met" : ""}"><b>${met ? "✓" : "○"}</b>${esc(label)}</li>`).join("")}</ul>`;
const fleetName = (s, id) =>
  s.stellar.fleets.find((f) => f.id === id)?.name || "No vessel";
export function stellarOverview(s) {
  const x = s.stellar;
  if (!s.ai.stats.planetary && !x.initialised) return "";
  if (!x.initialised)
    return `<section class="card stellar-overview"><span class="eyebrow">THE HORIZON HAS CHANGED</span><h2>The sky is becoming a destination.</h2><p>Complete the orbital science programme and build an orbital yard to prepare the first departure.</p><button class="btn" data-goto="stellar">Review orbital readiness</button><button class="btn secondary" data-goto="research">Scientific programme</button></section>`;
  const ships = x.fleets.filter(
      (f) => f.owner === "player" && f.status === "travel",
    ),
    pending =
      x.npcs.filter((n) => n.contacted && !n.contact).length +
      Object.values(x.systems).filter((r) => r.anomaly === "decision").length,
    cargo = x.fleets
      .filter((f) => f.owner === "player")
      .reduce((n, f) => n + f.cargo, 0);
  return `<section class="card stellar-overview"><span class="eyebrow">${esc(x.name)} · ${esc(x.title)}</span><h2>${x.departed ? "A civilisation with a wider view." : "The first departure awaits your authority."}</h2><div class="stellar-summary"><span><strong>${Object.values(x.systems).filter((r) => r.discovered).length} / 16</strong> systems charted</span><span><strong>${x.stats.surveys}</strong> surveyed beyond home</span><span><strong>${x.stats.colonies}</strong> colonies</span><span><strong>${ships.length}</strong> vessels in transit</span><span><strong>${fmt(cargo)}</strong> materials aboard ships</span><span><strong>${pending}</strong> discoveries / contacts awaiting decisions</span></div><div class="executive-actions"><button class="btn" data-goto="stellar">${x.departed ? "Open stellar cartography" : "Prepare the departure"}</button>${goto("colonies", "Colonies & ports")}${goto("fleets", "Fleet & logistics")}${goto("diplomacy", "Diplomacy")}</div></section>`;
}
function readinessView(s) {
  const x = s.stellar;
  return `<section class="card stellar-readiness"><div>${avatar()}<span class="eyebrow">FROM A SLIGHTLY BETTER STICK TO THE STARS</span><h2>The first departure.</h2><p>The homeworld will remain yours. Its buildings, residence, museum, decisions and history continue alongside the new civilisation.</p>${check(stellarReadiness(s))}<div class="executive-actions"><button class="btn secondary" data-goto="research">Orbital science</button><button class="btn secondary" data-goto="build">Orbital infrastructure</button>${x.initialised ? action("vessel", "Fit an exploration vessel", 'data-vessel="explorer"') : ""}</div></div><form id="stellar-departure-form" class="departure-form"><label>Homeworld<input id="stellar-home-name" maxlength="32" value="${esc(x.homeName)}" placeholder="Chalk Prime"></label><label>Civilisation<input id="stellar-civilisation-name" maxlength="48" value="${esc(x.name)}"></label><label>Executive title<input id="stellar-executive-title" list="executive-titles" maxlength="24" value="${esc(x.title)}"><datalist id="executive-titles"><option>Chairman</option><option>Chancellor</option><option>Director</option><option>Sovereign</option><option>Emperor</option></datalist></label><fieldset><legend>Founding identity · a lasting strategic choice</legend>${IDENTITIES.map((i, index) => `<label class="stellar-identity"><input type="radio" name="stellar-identity" value="${i.id}" ${index === 0 ? "checked" : ""}><span><strong>${i.name}</strong><small>${i.desc}</small></span></label>`).join("")}</fieldset><p class="form-note">Departure authorises one survey journey using your idle exploration vessel. Its exact travel fee is reviewed before launch. No diplomatic decisions or additional missions are authorised.</p><button class="btn" type="button" data-star-departure-review ${stellarReadiness(s).some(([, met]) => !met) ? "disabled" : ""}>Review our first departure</button></form></section>`;
}
export function stellarView(s) {
  const x = s.stellar;
  return `${!x.departed ? readinessView(s) : `<section class="stellar-title"><div><span class="eyebrow">ERA 06 · INTERSTELLAR SOVEREIGNTY</span><h2>${esc(x.name)}</h2><p>${esc(IDENTITIES.find((i) => i.id === x.identity)?.name)} · ${esc(x.title)} · Homeworld: ${esc(x.homeName)}</p></div><div class="stellar-orbit-mark" aria-hidden="true">✦</div></section>`}${
    x.initialised
      ? `<nav class="stellar-tabs" aria-label="Interstellar administration">${[
          ["map", "Cartography"],
          ["colonies", "Colonies & ports"],
          ["fleets", "Fleets & routes"],
          ["diplomacy", "Diplomacy"],
          ["personal", "The chairman"],
          ["sovereignty", "Stellar Sovereignty"],
        ]
          .map(
            ([id, name]) =>
              `<button class="btn ${x.tab === id ? "" : "secondary"}" data-star-tab="${id}" aria-pressed="${x.tab === id}">${name}</button>`,
          )
          .join(
            "",
          )}</nav>${{ map: mapView, colonies: coloniesView, fleets: fleetsView, diplomacy: diplomacyView, personal: personalView, sovereignty: sovereigntyView }[x.tab](s)}`
      : ""
  }`;
}
function mapView(s) {
  const x = s.stellar,
    g = stellarChart(s),
    known = g.systems.filter((n) => x.systems[n.id].discovered);
  return `<div class="stellar-map-grid"><section class="card stellar-map-card"><div class="stellar-map-heading"><div><span class="eyebrow">LOCAL REGION 01 · SEED ${x.seed}</span><h3>Somewhere, someone else owns soup.</h3></div><div class="map-zoom"><button class="btn secondary" data-star-zoom="-0.2" aria-label="Zoom map out">−</button><button class="btn secondary" data-star-zoom="0.2" aria-label="Zoom map in">+</button></div></div><div class="stellar-map-scroll" tabindex="0" aria-label="Stellar chart. Scroll to pan; a system list follows."><svg class="stellar-map" viewBox="0 0 1220 760" style="width:${Math.round(850 * x.zoom)}px" role="img" aria-label="${known.length} known systems. Select a system or use the accessible list."><defs><radialGradient id="stellar-nebula"><stop stop-color="#35588a" stop-opacity=".38"/><stop offset="1" stop-color="#142039" stop-opacity="0"/></radialGradient></defs><rect width="1220" height="760" fill="#091224"/><ellipse cx="620" cy="370" rx="600" ry="380" fill="url(#stellar-nebula)"/>${Array.from({ length: 80 }, (_, i) => `<circle cx="${(i * 157 + (x.seed % 100)) % 1220}" cy="${(i * 79 + (x.seed % 71)) % 760}" r="${i % 9 === 0 ? 1.5 : 0.7}" fill="#c1d5ed" opacity="${i % 3 === 0 ? 0.6 : 0.25}"/>`).join("")}${g.edges
    .filter(([a, b]) => x.systems[a].discovered && x.systems[b].discovered)
    .map(([a, b]) => {
      const p = g.systems.find((n) => n.id === a),
        q = g.systems.find((n) => n.id === b);
      return `<path d="M${p.x} ${p.y} ${q.x} ${q.y}" stroke="${x.systems[a].surveyed && x.systems[b].surveyed ? "#578ca2" : "#37445f"}" stroke-width="2" stroke-dasharray="${x.systems[a].surveyed && x.systems[b].surveyed ? "0" : "6 8"}"/>`;
    })
    .join("")}${known
    .map((n) => {
      const r = x.systems[n.id],
        npc = NPCS.find((f) => f.id === r.owner),
        color =
          r.owner === "player"
            ? "#98dfce"
            : npc
              ? npc.color
              : r.surveyed
                ? "#e1cd9b"
                : "#7c91ae";
      return `<g class="stellar-system" role="button" tabindex="0" data-star-system="${n.id}" aria-label="${esc(r.name)}, ${r.owner === "player" ? "controlled" : r.owner ? "inhabited" : r.surveyed ? "surveyed" : "unexplored"}" transform="translate(${n.x} ${n.y})"><circle class="system-hit" r="${Math.max(32, 32 / x.zoom)}" fill="transparent"/><circle r="${x.selected === n.id ? 26 : 20}" fill="none" stroke="${color}" stroke-opacity="${x.selected === n.id ? 1 : 0.3}" stroke-width="${x.selected === n.id ? 2 : 1}"/><circle class="stellar-star ${n.star}" r="${n.star === "binary" ? 8 : 7}" fill="${n.star === "blue" ? "#a4d9f1" : n.star === "red" ? "#df947e" : "#ecd5a6"}"/>${n.star === "binary" ? '<circle cx="12" cy="3" r="4" fill="#b9d8ed"/>' : ""}${r.owner ? `<path d="M-14-26h28m-14-7v7" stroke="${color}" stroke-width="3"/>` : ""}<text y="46" text-anchor="middle" fill="${color}" font-size="14">${esc(r.name)}</text><text y="64" text-anchor="middle" fill="#8b9eb9" font-size="11">${r.owner === "player" ? "CONTROLLED" : r.owner ? "INHABITED" : r.surveyed ? "SURVEYED" : "UNEXPLORED"}</text></g>`;
    })
    .join("")}${x.fleets
    .filter(
      (f) =>
        f.journey &&
        (f.owner === "player" ||
          x.npcs.find((n) => n.id === f.owner)?.contacted) &&
        f.journey.path.every((id) => x.systems[id].discovered),
    )
    .map(
      (f) =>
        `<g class="stellar-ship" data-star-map-fleet="${f.id}" aria-label="${esc(f.name)} in transit"><path d="m0-8 6 14-6-3-6 3Z" fill="${f.owner === "player" ? "#b8e9e4" : NPCS.find((n) => n.id === f.owner).color}"/></g>`,
    )
    .join(
      "",
    )}</svg></div><div class="map-key"><span>✦ Unexplored</span><span>○ Surveyed</span><span>⌁ Inhabited</span><span>◇ Controlled</span><span>▲ In transit</span></div><p class="form-note">Pan with a finger; use +/− for chart scale. Only discovered connections are shown. The region persists across saves and offline journeys.</p><details class="stellar-list" open><summary>Accessible system list · ${known.length} charted</summary><div>${known.map((n) => `<button class="btn secondary" data-star-system="${n.id}" aria-pressed="${x.selected === n.id}">${esc(x.systems[n.id].name)} · ${x.systems[n.id].owner === "player" ? "controlled" : x.systems[n.id].owner ? "inhabited" : x.systems[n.id].surveyed ? "surveyed" : "frontier"}</button>`).join("")}</div></details></section><aside>${systemView(s, x.selected)}</aside></div>`;
}
function systemView(s, id) {
  const x = s.stellar,
    g = stellarChart(s),
    n = g.systems.find((n) => n.id === id),
    r = x.systems[id];
  if (!r?.discovered) return "";
  const npc = x.npcs.find((f) => f.id === r.owner),
    faction = npc?.contacted
      ? NPCS.find((f) => f.id === npc.id).name
      : r.owner
        ? "An inhabited system"
        : "Unclaimed";
  const a = ANOMALIES.find((a) => a.id === n.anomaly);
  return `<section class="card stellar-inspection"><span class="eyebrow">${n.star.toUpperCase()} STELLAR ENVIRONMENT</span><h2>${esc(r.name)}</h2><p>${r.owner === "player" ? "Controlled by " + esc(x.name) : esc(faction)} · ${r.surveyed ? "Survey complete" : "Planetary details await survey"}</p>${r.surveyed ? `<div class="planet-portrait ${n.planets[0].type}" style="--planet:${PLANET_TYPES[n.planets[0].type].color}"><span></span><i></i></div><h3>${PLANET_TYPES[n.planets[0].type].name}</h3><p>${n.planets[1].name} · ${r.protected ? "Protected from settlement" : "Local conditions affect specialisation."}</p><button class="text-btn" data-star-rename="system" data-star-id="${id}">Rename surveyed system</button>` : '<div class="stellar-unknown" aria-hidden="true">✧</div><p>There is a point of light. Its floor-food policy remains unknown.</p>'}<div class="stellar-inspection-actions">${!r.surveyed ? action("survey", "Review survey", `data-system="${id}"`) : ""}${r.surveyed && !r.owner && !r.protected ? action("colonise", "Review colony mission", `data-system="${id}"`) : ""}${r.anomaly === "pending" ? action("investigate", "Investigate " + esc(a.name), `data-system="${id}"`) : ""}${r.anomaly === "decision" ? `<button class="btn" data-star-discovery="${id}">Resolve ${esc(a.name)}</button>` : ""}${r.owner === "player" ? goto("colonies", "Inspect this port") : ""}${npc?.contacted ? goto("diplomacy", "Contact " + esc(faction)) : ""}</div>${r.anomaly === "complete" ? `<p class="form-note">Discovery recorded: ${esc(a.name)}. ${esc(a.choices.find((v) => v.id === x.decisions[a.id])?.result || "")}</p>` : ""}</section>`;
}
function coloniesView(s) {
  const x = s.stellar;
  return `<section class="card stellar-economy-note"><h2>One civilisation. Actual distances.</h2><p>Resources are empire-wide finance. Knowledge is shared by relayed worlds; isolated research is archived locally. Fabrication Materials exist at a port, committed to construction, or aboard a vessel. They never teleport between wallets.</p><p>Homeworld buildings and production continue in World and Build. Colonies use strategic development packages rather than repeat that catalogue.</p></section><div class="stellar-colony-grid">${playerWorlds(
    s,
  )
    .map(([id, w]) => {
      const p = stellarChart(s).systems.find((n) => n.id === id).planets[0],
        type = PLANET_TYPES[p.type],
        r = stellarRates(s, id),
        regional = stellarRegional(s, id),
        job = x.orders.find(
          (o) =>
            o.system === id &&
            ["develop", "refit", "relay", "node"].includes(o.kind) &&
            o.status !== "complete",
        );
      return `<article class="card stellar-colony"><div class="colony-horizon" style="--planet:${type.color};--terrain:${type.terrain};--sky:${type.sky}"><span class="colony-moon"></span><div class="colony-silhouette">${"▰ ".repeat(w.stage + 1)}</div></div><div class="colony-body"><span class="eyebrow">${id === "s0" ? "ORIGINAL HOMEWORLD" : STAGES[w.stage]}</span><h2>${esc(w.name)}</h2><p>${type.name} · ${SPECIALISATIONS.find((v) => v.id === w.specialisation).name}</p><dl class="stellar-numbers"><dt>Local materials</dt><dd data-star-materials="${id}">${fmt(w.materials)}</dd><dt>Material generation</dt><dd>${fmt(r.materials)} / sec</dd><dt>Protected materials</dt><dd>${fmt(w.reserve)}</dd>${id !== "s0" ? `<dt>Economic output</dt><dd>${fmt(r.resources)} / sec</dd><dt>Independent Knowledge</dt><dd>${fmt(r.knowledge)} / sec ${w.relay ? "shared" : "archived locally"}</dd><dt>Local archive</dt><dd>${fmt(w.archive)}</dd><dt>Regional Compute</dt><dd>${regional.available} available / ${regional.total}</dd>` : ""}</dl><p>${w.relay ? "Communications linked" : "Relay not yet installed"} · ${w.node ? "Regional node established" : "No regional node"}</p>${job ? `<p class="stellar-blocker">Funded work: ${esc(job.label)} · <span data-star-order-eta="${job.id}">${duration(job.due - s.played)}</span> remaining</p>` : ""}<div class="executive-actions">${id !== "s0" && w.stage < 4 ? action("develop", "Develop world", `data-system="${id}"`) : ""}${id !== "s0" && w.stage >= 2 ? action("refit", "Change specialisation", `data-system="${id}"`) : ""}${id !== "s0" && !w.relay ? action("relay", "Build relay", `data-system="${id}"`) : ""}${id !== "s0" && w.relay && !w.node ? action("node", "Install node", `data-system="${id}"`) : ""}<button class="btn secondary" data-star-rename="world" data-star-id="${id}">Rename</button></div><label class="stellar-reserve-field">Local material reserve<input type="number" id="star-reserve-${id}" min="0" max="1e12" value="${w.reserve}"><button class="btn secondary" data-star-save-reserve="${id}">Save local reserve</button></label></div></article>`;
    })
    .join("")}</div>`;
}
function fleetsView(s) {
  const x = s.stellar;
  return `<section class="card stellar-yard"><span class="eyebrow">ORBITAL CONSTRUCTION YARD · ${esc(x.homeName)}</span><h2>Vessels with somewhere to be.</h2><p>Each vessel has one location and one mission. Colony vessels become settlement infrastructure on arrival. Logistics budgets cover outward and return travel. Ordinary transfers do not require the chairman aboard.</p><div class="executive-actions">${Object.entries(
    VESSELS,
  )
    .map(([id, v]) => action("vessel", "Fit " + v.name, `data-vessel="${id}"`))
    .join(
      "",
    )}</div><button class="btn secondary" data-goto="directorate">Delegate strategic programmes</button></section><div class="stellar-fleet-grid">${
    x.fleets
      .filter((f) => f.owner === "player")
      .map((f) => {
        const o = x.orders.find((o) => o.id === f.order),
          j = f.journey;
        return `<article class="card stellar-fleet"><span class="eyebrow">${f.type.toUpperCase()} · ${f.status === "settled" ? "CONVERTED TO OUTPOST" : f.status.toUpperCase()}</span><h3>${esc(f.name)}</h3><p>${j ? `${esc(worldName(s, f.location))} → ${esc(worldName(s, j.destination))}` : esc(worldName(s, f.location))}</p><div class="progress-track"><div class="progress-fill" data-star-fleet-progress="${f.id}" style="width:0%"></div></div><p data-star-fleet-eta="${f.id}">${j ? duration(j.due - s.played) + " until arrival" : o ? esc(o.label) : "Ready for instructions."}</p><p>${fmt(f.cargo)} materials aboard${f.route ? " · Authorised logistics route " + f.route : ""}</p><div class="executive-actions">${f.status === "idle" && !f.route ? action("move", "Travel to selected system", `data-system="${x.selected}" data-fleet="${f.id}"`) : ""}<button class="text-btn" data-star-rename="fleet" data-star-id="${f.id}">Rename vessel</button></div></article>`;
      })
      .join("") ||
    "<p>No vessels fitted yet. The yard is ready for an explicit instruction.</p>"
  }</div><h2 class="stellar-section-title">Authorised logistics</h2><div class="stellar-route-grid">${x.routes.map((r) => `<article class="card stellar-route"><span class="eyebrow">ROUTE ${r.id} · ${r.status.toUpperCase()}</span><h3>${esc(worldName(s, r.from))} → ${esc(worldName(s, r.to))}</h3><p>${esc(fleetName(s, r.fleet))} · ${r.amount} materials / delivery · ${r.delivered} / ${r.trips} delivered</p><p>${fmt(r.spent)} travel expenditure · ${fmt(r.remaining)} held for future journeys · ${fmt(r.refunded)} refunded</p>${r.blocker ? `<p class="stellar-blocker">${esc(r.blocker)}</p>` : ""}${r.status === "active" ? `<button class="btn secondary" data-star-cancel-route="${r.id}">Cancel future deliveries & recover funds</button>` : ""}</article>`).join("") || '<p class="section-intro">Select a colony on the map and authorise a route below, or delegate logistics to Mara. Only materials actually loaded are transported.</p>'}</div><section class="card stellar-route-builder"><h3>Set up a bounded recurring route</h3><p>Choose a controlled destination in Cartography. The route will load at an idle logistics vessel’s current port.</p>${action("route", "Review material route", `data-system="${x.selected}"`)}</section><h2 class="stellar-section-title">Recent interstellar activity</h2><ol class="card stellar-activity">${x.log
    .slice(-10)
    .reverse()
    .map(
      (e) =>
        `<li><small>+${duration(e.time)} civilisation time</small>${esc(e.text)}</li>`,
    )
    .join("")}</ol>`;
}
function diplomacyView(s) {
  const x = s.stellar,
    known = x.npcs.filter((n) => n.contacted);
  return `<section class="card stellar-diplomatic-intro"><h2>Other minds. Other priorities.</h2><p>Trust, openness and territorial tension coexist. Agreements are explicit commitments, never automatic declarations of war or unlimited resource transfers. Peaceful passage requires a non-aggression arrangement.</p></section>${
    known
      .map((n) => {
        const def = NPCS.find((v) => v.id === n.id);
        return `<article class="card stellar-faction" style="--faction:${def.color}"><div class="faction-emblem" aria-hidden="true">${n.id === "cantors" ? "◉" : n.id === "ledger" ? "◇" : "✧"}</div><div><span class="eyebrow">${def.style}</span><h2>${def.name}</h2><p>“${def.greeting}”</p><p>${def.objective}</p>${n.offer ? `<p class="stellar-blocker">${def.name} has offered ${n.offer} cooperation. The agreement below requires your approval.</p>` : ""}<p>Observed development level ${n.level} · ${n.surveyed.length} systems surveyed · ${Object.values(x.systems).filter((r) => r.owner === n.id).length} controlled worlds · ${n.actions} simulated initiatives</p>${
          !n.contact
            ? `<h3>First contact requires your direction</h3><div class="executive-actions"><button class="btn" data-star-diplomacy="exchange" data-faction="${n.id}">Offer careful exchange</button><button class="btn secondary" data-star-diplomacy="cautious" data-faction="${n.id}">Establish cautious communications</button><button class="btn secondary" data-star-diplomacy="sovereign" data-faction="${n.id}">Assert our sovereignty</button></div>`
            : `<dl class="stellar-numbers"><dt>Trust</dt><dd>${n.relations.trust}</dd><dt>Openness</dt><dd>${n.relations.openness}</dd><dt>Territorial tension</dt><dd>${n.relations.tension}</dd></dl><p class="form-note">These are separate diplomatic conditions. They do not form a universal friendship or affection score.</p><div class="executive-actions">${!n.treaties.nonaggression ? `<button class="btn secondary" data-star-treaty="nonaggression" data-faction="${n.id}">Review non-aggression & passage</button>` : '<span class="badge">PEACEFUL PASSAGE AGREED</span>'}${!n.treaties.science ? `<button class="btn secondary" data-star-treaty="science" data-faction="${n.id}">Review scientific cooperation</button>` : `<span class="badge">${n.exchanges} scientific exchanges completed</span>`}${!n.treaties.trade && !n.tradeRemaining ? `<button class="btn secondary" data-star-treaty="trade" data-faction="${n.id}">Review bounded material trade</button>` : `<button class="btn secondary" data-star-diplomacy="cancel_trade" data-faction="${n.id}">Cancel future trade / recover ${fmt(n.tradeRemaining)}</button>`}${n.relations.tension ? `<button class="btn secondary" data-star-diplomacy="border" data-faction="${n.id}">Negotiate a mutual border review</button>` : ""}</div><p>Trade: ${n.tradeTrips} shipments commissioned · ${fmt(n.tradeSpent)} spent · ${fmt(n.tradeRemaining)} reserved. Cargo must still arrive physically.</p><p>Relations with other contacted civilisations: ${
                Object.entries(n.links)
                  .filter(([id]) => x.npcs.find((v) => v.id === id)?.contacted)
                  .map(
                    ([id, status]) =>
                      NPCS.find((v) => v.id === id).name + " · " + status,
                  )
                  .join("; ") ||
                "No observed inter-civilisation arrangements yet."
              }</p>`
        }</div></article>`;
      })
      .join("") ||
    '<section class="card stellar-empty">No other civilisation has been contacted. Survey inhabited systems; the map will not invent an introduction.</section>'
  }`;
}
export function discoveryView(s, id) {
  const n = stellarChart(s).systems.find((v) => v.id === id),
    a = ANOMALIES.find((a) => a.id === n.anomaly);
  return `<span class="eyebrow">SCIENTIFIC DISCOVERY · ${esc(worldName(s, id))}</span><h2>${a.name}</h2><p class="dialog-copy">${a.text}</p><p class="form-note">This is a lasting narrative decision. No response is selected offline.</p><div class="stellar-discovery-choices">${a.choices.map((choice) => `<button class="choice" data-star-decision="${choice.id}" data-system="${id}"><span><strong>${choice.name}</strong><small>${choice.knowledge ? fmt(choice.knowledge) + " Knowledge from the authorised investigation." : "A historical outcome; no economic reward."}${a.id === "living_ocean" && choice.id === "study" ? " This protects the world from future settlement." : ""}</small></span></button>`).join("")}</div>`;
}
export function treatyView(s, id, actionId) {
  const def = NPCS.find((v) => v.id === id),
    description = {
      nonaggression:
        "Agree peaceful non-aggression and reciprocal transit through claimed systems. No war or spending authority is granted.",
      science: `Invest 1 million Resources in a cooperation charter. Up to ${s.stellar.identity === "federation" ? 4 : 3} actual NPC scientific milestones may share ${fmt(def.exchange)} Knowledge each through communications. No further spending is authorised.`,
      trade: `Reserve 300,000 Resources for at most three shipments of ${def.cargo} Fabrication Materials. Each costs 100,000 when dispatched. The partner must supply real materials and an actual vessel; delivery takes time. Future unused funds can be recovered.`,
    }[actionId];
  return `<span class="eyebrow">DIPLOMATIC COMMITMENT</span><h2>${def.name}</h2><p class="dialog-copy">${description}</p><button class="btn" data-star-diplomacy="${actionId}" data-faction="${id}">Explicitly approve this agreement</button>`;
}
export function missionReview(s, request) {
  const q = stellarQuote(s, request),
    x = s.stellar,
    kind = request.kind,
    system = request.system || "s0";
  const ships = x.fleets.filter(
    (f) => f.owner === "player" && f.status === "idle" && !f.route,
  );
  const field = (label, key, options, value) =>
    `<label>${label}<select data-star-field="${key}">${options.map(([id, name]) => `<option value="${id}" ${String(value) === String(id) ? "selected" : ""}>${esc(name)}</option>`).join("")}</select></label>`;
  return `<span class="eyebrow">REVIEW AN EXPLICIT AUTHORISATION</span><h2>${kind === "vessel" ? "Fit a persistent vessel" : kind === "route" ? "A funded logistics connection" : kind === "validation" ? "The Stellar Sovereignty Project" : kind[0].toUpperCase() + kind.slice(1) + " · " + esc(worldName(s, system))}</h2><div class="stellar-mission-fields">${
    kind === "vessel"
      ? field(
          "Vessel category",
          "vessel",
          Object.entries(VESSELS).map(([id, v]) => [id, v.name]),
          request.vessel,
        )
      : ["survey", "investigate", "colonise", "route", "move"].includes(kind)
        ? field(
            "Idle vessel",
            "fleet",
            [
              ["", "Select an idle vessel"],
              ...ships.map((f) => [
                f.id,
                f.name + " · " + worldName(s, f.location),
              ]),
            ],
            request.fleet,
          )
        : ""
  }${
    ["develop", "refit"].includes(kind)
      ? field(
          "World specialisation",
          "specialisation",
          SPECIALISATIONS.map((v) => [v.id, v.name + " · " + v.desc]),
          request.specialisation || x.worlds[system]?.specialisation,
        )
      : ""
  }${kind === "route" ? `<label>Materials per delivery<input type="number" min="1" max="160" data-star-field="amount" value="${request.amount || 100}"></label><label>Maximum deliveries (1–10)<input type="number" min="1" max="10" data-star-field="trips" value="${request.trips || 3}"></label>` : ""}</div><dl class="stellar-numbers"><dt>Resources authorised</dt><dd>${fmt(q.money)}</dd><dt>Knowledge authorised</dt><dd>${fmt(q.science)}</dd><dt>Local materials needed</dt><dd>${fmt(q.materials)}</dd><dt>Expected baseline duration</dt><dd>${duration(q.seconds)}</dd><dt>Destination</dt><dd>${esc(worldName(s, system))}</dd></dl>${q.blocker ? `<p class="stellar-blocker">${esc(q.blocker)}</p>` : ""}<p class="form-note">${kind === "vessel" ? "Fitting takes two credited minutes at the homeworld yard." : kind === "route" ? "Unused future travel funds are held separately. Each round trip is prepaid only when its real cargo loads; local material reserves are protected." : kind === "colonise" ? "The origin supplies a 100-material settlement kit and 100 materials aboard the vessel. The ship becomes the outpost; it is not duplicated or silently removed." : "Travel and already funded work may complete offline, subject to the eight-hour cap. Major narrative decisions remain yours."} Global funds and local materials are checked again at authorisation.</p><button class="btn" data-star-confirm ${q.blocker || s.money - q.money < s.corporate.reserve || s.science - q.science < s.corporate.scienceReserve ? "disabled" : ""}>Authorise this instruction</button>`;
}
export function departureReview(s, options) {
  const x = s.stellar,
    g = stellarChart(s),
    target = g.edges.find((e) => e.includes("s0")).find((id) => id !== "s0"),
    f = x.fleets.find(
      (f) =>
        f.owner === "player" &&
        f.type === "explorer" &&
        f.location === "s0" &&
        f.status === "idle",
    ),
    route = itinerary(s, "s0", target, { survey: true }),
    seconds = journeySeconds(s, route);
  return `<div class="stellar-departure-image" aria-hidden="true">✦ <span>◇</span> ✧</div><h2>${esc(options.name || "Chalk Commonwealth")}</h2><p class="dialog-copy">Depart ${esc(options.homeName || "Chalk Prime")} aboard ${esc(f?.name || "your exploration vessel")}. Travel takes approximately ${duration(seconds)}, followed by a three-minute survey (Scientific Federation: 20% shorter survey work).</p><p class="dialog-copy">${IDENTITIES.find((i) => i.id === options.identity).desc}</p><p class="form-note">Travel fee: ${fmt(Math.ceil(seconds * 2000 * (options.identity === "commonwealth" ? 0.8 : 1)))} Resources. This also establishes your lasting political identity. The homeworld remains accessible.</p><button class="btn" data-star-confirm-departure>Authorise the first departure</button>`;
}
function personalView(s) {
  const x = s.stellar,
    p = x.personal,
    id = p.journey?.destination || p.location,
    system = stellarChart(s).systems.find((n) => n.id === id),
    environment = PLANET_TYPES[system.planets[0].type];
  let scene = residenceScene(s)
    .replace(
      'class="residence-scene"',
      'class="residence-scene stellar-personal-scene"',
    )
    .replace("A civilisation worth staying in.", "A place among the stars.");
  if (id !== "s0") {
    for (const [old, newColor] of [
      [c.eras[5].world.art.meadow, environment.terrain],
      [c.eras[5].world.art.foreground, environment.terrain],
      [c.eras[5].world.art.sky, environment.sky],
    ])
      scene = scene.replaceAll(old, newColor);
  }
  return `<section class="card stellar-personal"><div class="stellar-personal-heading"><span class="eyebrow">${esc(x.title)} · PERSONAL LOCATION</span><h2>${p.journey ? "Between familiar places." : esc(worldName(s, p.location))}</h2><p>${p.journey ? `Travelling to ${esc(worldName(s, p.journey.destination))} · ${duration(p.journey.due - s.played)} until arrival` : "The executive office remains accessible from here."}</p><p>Comfort ${comfort(s)} · ${p.ship ? "Executive spacecraft acquired" : "No personal spacecraft yet"}</p></div><div class="stellar-personal-window" style="--planet:${environment.color};--sky:${environment.sky}"><div class="personal-planet"></div><span>${p.journey ? "IN TRANSIT · A PRIVATE WINDOW ON THE UNIVERSE" : system.star.toUpperCase() + " STAR · " + environment.name.toUpperCase()}</span></div>${scene}${p.ship ? `<div class="executive-ship-features" aria-label="Installed executive spacecraft features"><span class="ship-feature ${p.upgrades.includes("lounge") ? "installed" : ""}">◇<small>Observation lounge</small></span><span class="ship-feature ${p.upgrades.includes("garden") ? "installed" : ""}">♧<small>Private garden</small></span><span class="ship-feature ${p.upgrades.includes("bath") ? "installed" : ""}">♨<small>Private bathing deck</small></span></div>` : ""}<div class="stellar-personal-controls">${
    !p.ship
      ? `<button class="btn" data-star-personal="ship">Acquire executive spacecraft · ${fmt(20000000)} Resources</button>`
      : `<h3>Mobile residence</h3><p>Personal travel is separate from operational fleets. No colony requires your physical presence.</p><div class="executive-actions">${playerWorlds(
          s,
        )
          .filter(([world]) => world !== p.location)
          .map(
            ([world, w]) =>
              `<button class="btn secondary" data-star-personal="visit" data-star-id="${world}" ${p.journey ? "disabled" : ""}>Visit ${esc(w.name)} · ${duration(personalTravelQuote(s, world)?.seconds ?? Infinity)} · ${fmt(personalTravelQuote(s, world)?.money ?? 0)} Resources</button>`,
          )
          .join("")}</div><div class="executive-actions">${[
          ["lounge", "Panoramic observation lounge"],
          ["garden", "Private travelling garden"],
          ["bath", "A conspicuously mobile bath"],
        ]
          .map(([key, name]) =>
            p.upgrades.includes(key)
              ? `<span class="badge">${name} · OWNED</span>`
              : `<button class="btn secondary" data-star-personal="upgrade" data-star-id="${key}" ${key === "garden" && !s.research.includes("mammalian_longevity") ? "disabled" : ""}>${name} · ${fmt(10000000)}</button>`,
          )
          .join("")}</div>`
  }<h3>Colonial retreats</h3><div class="executive-actions">${
    playerWorlds(s)
      .filter(([id]) => id !== "s0")
      .map(([id, w]) =>
        p.retreats.includes(id)
          ? `<span class="badge">Retreat at ${esc(w.name)}</span>`
          : `<button class="btn secondary" data-star-personal="retreat" data-star-id="${id}">Establish retreat at ${esc(w.name)} · ${fmt(8000000)}</button>`,
      )
      .join("") || "<p>Found a colony to establish a retreat.</p>"
  }</div><p class="form-note">Every personal purchase is optional and grants Comfort only. Existing wardrobe and decorations remain yours. The original rock and its museum remain at home.</p><div class="executive-actions"><button class="btn secondary" data-goto="residence">Customise the original residence</button><button class="btn secondary" data-goto="conversations">Talk with ${esc(s.ai.name)}</button><button class="btn secondary" data-goto="world">Observe the homeworld</button></div></div></section>`;
}
function sovereigntyView(s) {
  return `<section class="card stellar-sovereignty">${avatar()}<span class="eyebrow">A MATURE CIVILISATION · THE FINAL OBJECTIVE OF THIS ERA</span><h2>The Stellar Sovereignty Project</h2><p>${s.stellar.stats.complete ? "Complete. A civilisation capable of inhabiting its ambition. The next era remains unopened." : "Several worlds must function together, scientifically, materially and diplomatically. Acquiring a larger bank balance is not enough."}</p>${check(stellarRequirements(s))}<button class="btn" data-ai-review="stellar_validation" ${stellarRequirements(s).some(([, met]) => !met) || s.stellar.stats.complete ? "disabled" : ""}>Review delegated Stellar Sovereignty validation</button><p class="form-note">Validation uses a thirty-minute funded project, explicit budgets and Compute. Multiversal Monopoly, Mammal Ascendant and destructive prestige remain disabled.</p></section>`;
}
export function updateStellar(s) {
  const x = s.stellar;
  if (!x.initialised) return;
  document
    .querySelectorAll("[data-star-materials]")
    .forEach(
      (el) =>
        (el.textContent = fmt(
          x.worlds[el.dataset.starMaterials]?.materials || 0,
        )),
    );
  document.querySelectorAll("[data-star-order-eta]").forEach((el) => {
    const o = x.orders.find((o) => o.id === Number(el.dataset.starOrderEta));
    if (o) el.textContent = duration(Math.max(0, o.due - s.played));
  });
  for (const f of x.fleets) {
    const j = f.journey,
      ratio = j
        ? Math.max(0, Math.min(1, (s.played - j.started) / (j.due - j.started)))
        : 0;
    const bar = document.querySelector(`[data-star-fleet-progress="${f.id}"]`);
    if (bar) bar.style.width = ratio * 100 + "%";
    const eta = document.querySelector(`[data-star-fleet-eta="${f.id}"]`);
    if (eta && j)
      eta.textContent =
        duration(Math.max(0, j.due - s.played)) + " until arrival";
    const ship = document.querySelector(`[data-star-map-fleet="${f.id}"]`);
    if (ship && j) {
      const g = stellarChart(s),
        points = j.path.map((id) => g.systems.find((n) => n.id === id)),
        legs = points
          .slice(1)
          .map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y)),
        total = legs.reduce((a, b) => a + b, 0);
      let distance = ratio * total,
        index = 0;
      while (index < legs.length - 1 && distance > legs[index])
        distance -= legs[index++];
      const t = legs[index] ? distance / legs[index] : 0,
        a = points[index],
        b = points[index + 1] || a;
      ship.setAttribute(
        "transform",
        `translate(${a.x + (b.x - a.x) * t} ${a.y + (b.y - a.y) * t}) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90})`,
      );
    }
  }
}
export function stellarBriefing(report) {
  if (!report?.active) return "";
  const a = report.activity;
  return `<section class="stellar-return"><h3>Interstellar operations</h3><p>${a.surveys} surveys · ${a.investigations} investigations · ${a.colonies} colony foundations · ${a.deliveries} deliveries · ${a.npcActions} autonomous civilisational actions</p><p>${fmt(a.spent)} actual interstellar expenditure · ${fmt(a.materialProduced)} local materials generated · ${fmt(a.materialDelivered)} materials delivered · ${report.pending} discoveries / first contacts awaiting decisions</p><ul>${report.entries.map((e) => `<li>${esc(e.text)}</li>`).join("")}</ul><p class="form-note">Only previously authorised activities progressed. No discovery response, political identity or diplomatic agreement was selected.</p></section>`;
}
