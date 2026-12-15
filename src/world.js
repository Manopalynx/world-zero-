import {
  intelligenceBuilding,
  intelligenceActivity,
} from "./intelligence-art.js";
import { outfit, luxuries, environmentActivity } from "./chairman-art.js";
import { campusBuilding, network, residence } from "./corporate-art.js";
import { eraIndex } from "./systems/progression.js";
import { meets } from "./systems/rules.js";
import { CATALOG } from "./content.js";
const tree = (x, y, k = 1, art) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cy="6" rx="18" ry="5" fill="#203b2d" opacity=".12"/><path d="M-2 4V-40h4V4" fill="#605a3a"/><path d="m0-90-20 38h10l-18 28h18l-20 24h60L10-24h18L10-52h10Z" fill="${art?.tree || "#3d6a44"}"/><path d="M0-90v90h30L10-24h18L10-52h10Z" fill="${art?.treeShade || "#254d35"}"/></g>`;
const hut = (x, y, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cy="8" rx="48" ry="12" fill="#33462b" opacity=".12"/><path d="M-34-24v32L0 22 34 8v-32Z" fill="#c29a68"/><path d="M0-10v32L34 8v-32Z" fill="#9d744b"/><path d="m-45-20 43-44 47 44-43 19Z" fill="#9e6d35"/><path d="M-2-64 0-1l45-19Z" fill="#775329"/><path d="M11 16V-4l12-5V11" fill="#5c5140"/><path d="M-30-12v12l13 5V-7Z" fill="#ead0a1"/><path d="m-32-29 29-29M-22-24 0-52M12-9l23-10" stroke="#d0ac70" stroke-width="2" opacity=".5"/></g>`;
const fire = (x, y) =>
  `<g transform="translate(${x} ${y})"><ellipse cy="7" rx="27" ry="10" fill="#354b31" opacity=".15"/><g fill="#8a8d73"><ellipse cx="-19" cy="2" rx="7" ry="5"/><ellipse cx="-10" cy="10" rx="7" ry="5"/><ellipse cx="8" cy="11" rx="7" ry="5"/><ellipse cx="21" cy="3" rx="7" ry="5"/></g><path d="m-16 3 30-9m-26-1 24 14" stroke="#736047" stroke-width="6" stroke-linecap="round"/><g class="flames"><path d="M0-43C9-28 6-29 12-23c18 17 2 32-11 29C-20 3-20-10-11-21c-1 10 7 11 7 5 0-9-5-10 4-27Z" fill="#cf602c"/><path d="M0-20c14 12 11 22 0 23s-14-8 0-23" fill="#f6ca75"/></g><g class="smoke" fill="#e6e6d7" opacity=".55"><circle cy="-58" r="6"/><circle cx="4" cy="-76" r="9"/><circle cx="-2" cy="-98" r="12"/></g></g>`;
const field = (x, y) =>
  `<g transform="translate(${x} ${y})"><path d="m-56 0 62-29 59 25L3 27Z" fill="#a58b58"/>${Array.from({ length: 5 }, (_, i) => `<path d="m${-44 + i * 12} ${i * 5} 53-25" stroke="#c5ad72" stroke-width="4"/>${Array.from({ length: 4 }, (_, j) => `<path d="m${-38 + i * 12 + j * 12} ${i * 5 - j * 6}v-14m-3 5 3 3 4-5" fill="none" stroke="#dfc777" stroke-width="2"/>`).join("")}`).join("")}</g>`;
const factory = (x, y) =>
  `<g transform="translate(${x} ${y})"><ellipse cy="10" rx="65" ry="15" fill="#33462b" opacity=".15"/><path d="M-50-47v55L4 29 54 8v-55Z" fill="#ad8063"/><path d="M4-24v53L54 8v-55Z" fill="#866d58"/><path d="m-50-47 50-21 54 21L4-24Z" fill="#667769"/><path d="M22-55v-61l14-5 13 5v60l-13 7Z" fill="#847e68"/><path d="m22-116 14 5 13-5-13-5Z" fill="#4a574c"/><g class="smoke" fill="#dde0d5" opacity=".65"><circle cx="37" cy="-137" r="12"/><circle cx="43" cy="-164" r="17"/><circle cx="34" cy="-195" r="22"/></g>${[-35, -15].map((x) => `<path d="M${x}-27v17l12 5v-17Z" fill="#edcf8e"/>`).join("")}<path d="M17-12v14l12-5v-14Zm20-8v14l12-5v-14Z" fill="#dec587"/><path d="M-25 18V-1l17 7v20" fill="#555b49"/></g>`;

const SPRITES = {
  ...Object.fromEntries(
    [
      "directorate",
      "data",
      "factory",
      "energy",
      "biology",
      "quantum",
      "logistics",
      "residence",
    ].map((kind) => ["ai_" + kind, (x, y) => intelligenceBuilding(kind, x, y)]),
  ),
  campusRoad: (x, y) =>
    `<g transform="translate(${x} ${y})"><path d="M165 319 257 282 385 295 569 314 628 356" stroke="#98a78b" stroke-width="16" fill="none"/><path d="M165 319 257 282 385 295 569 314 628 356" stroke="#c0c8ac" stroke-width="11" fill="none"/><path d="M165 319 257 282 385 295 569 314 628 356" stroke="#eee6c3" stroke-width="1.5" stroke-dasharray="6 9" fill="none"/></g>`,
  headquarters: (x, y) => campusBuilding("headquarters", x, y),
  laboratory: (x, y) => campusBuilding("laboratory", x, y),
  advancedFactory: (x, y) => campusBuilding("advancedFactory", x, y),
  robotics: (x, y) => campusBuilding("robotics", x, y),
  network,
  fire,
  field,
  factory,
  hut,
  forager: (x, y) =>
    `<g class="world-worker"><g transform="translate(${x - 199} ${y - 338})"><g transform="translate(199 338)"><ellipse cy="10" rx="11" ry="4" fill="#7b8969"/><path d="m-4-14-6 23m15-23 5 23" stroke="#6e6250" stroke-width="6"/><ellipse cy="-17" rx="11" ry="14" fill="#8d7e5d"/><circle cy="-39" r="10" fill="#b9a47a"/><path d="m5-20 14 6" stroke="#b9a47a" stroke-width="5"/><path d="m16-14 6 14" stroke="#786b48" stroke-width="3"/><path d="m12-2 19 1-3 14H15Z" fill="#b9915d"/></g></g></g>`,
  grid: (x, y) =>
    `<g transform="translate(${x - 0} ${y - 0})"><g stroke="#666b53" stroke-width="4" fill="none"><path d="M682 385V270m-20 19h40m-35-8h30M554 425V310m-20 19h40m-35-8h30"/><path d="M663 289q-48 70-129 40m168-40q-38 71-129 40" stroke-width="1.5"/></g></g>`,
  spring: (x, y) =>
    `<g transform="translate(${x - 530} ${y - 380})"><g transform="translate(530 380)"><path d="M-21-7q-3 28 20 28T22-7" fill="#809b86"/><ellipse cy="-7" rx="23" ry="9" fill="#c4d4b1"/><path d="M-8-26q-6-9 0-15m14 13q-5-7 0-14" stroke="#f5edd2" stroke-width="2" class="steam" fill="none"/></g></g>`,
  tent: (x, y) =>
    `<g transform="translate(${x - 231} ${y - 253})"><path d="m192 254 42-70 45 70-44 15Z" fill="#bead80"/><path d="m234 184 1 85 44-15Z" fill="#9f936a"/><path d="m225 266 10-34 11 31" fill="#5a6550"/></g>`,
  unlitFire: (x, y) =>
    `<g transform="translate(${x - 315} ${y - 359})"><g transform="translate(315 359)"><ellipse cy="5" rx="26" ry="9" fill="#91957a"/><path d="m-15 0 29 6m-26 0 23-6" stroke="#74674a" stroke-width="5" stroke-linecap="round"/></g></g>`,
};
export function renderVisual(v) {
  const renderer = SPRITES[v.kind];
  if (!renderer) throw Error("Unknown world sprite: " + v.kind);
  return `<g ${v.buildingId ? `class="world-target" tabindex="0" role="button" data-world-building="${v.buildingId}" aria-label="Inspect ${CATALOG.buildings.find((b) => b.id === v.buildingId)?.name || v.buildingId}"` : ""} transform="translate(${v.x} ${v.y}) scale(${v.scale ?? 1})">${renderer(0, 0, 1)}${v.buildingId ? (v.kind === "ai_directorate" ? '<rect class="world-hit" x="-58" y="-165" width="116" height="200" pointer-events="none"/>' : v.kind === "grid" ? '<circle class="world-hit" cx="682" cy="320" r="36"/><circle class="world-hit" cx="554" cy="310" r="25"/>' : '<circle class="world-hit" cx="0" cy="-30" r="50"/>') : ""}</g>`;
}
export function visualInstances(s, c = CATALOG) {
  const replacements = {
    chalk_hq: "intelligence_directorate",
    research_lab: "data_centre",
    automated_factory: "autonomous_fabricator",
    robotics_lab: "biological_institute",
    communications: "robotic_logistics",
    factory: "energy_complex",
  };
  return [
    ...c.world.landmarks,
    ...(c.world.emptyFire ? [c.world.emptyFire] : []),
  ]
    .filter((v) => meets(s, v.when))
    .concat(
      c.buildings.flatMap((b) =>
        (replacements[b.id] && s.owned[replacements[b.id]]
          ? []
          : b.visuals || []
        )
          .filter(
            (v) => (s.owned[b.id] || 0) >= (v.at || 1) && meets(s, v.when),
          )
          .map((v) => ({ ...v, buildingId: b.id })),
      ),
    );
}
export function world(s, c = CATALOG) {
  const e = eraIndex(s, c),
    stage = c.eras[e].world;
  return `<svg class="landscape era-${e}" viewBox="0 0 800 480" role="group" aria-label="Your ${stage.description}. ${Object.values(s.owned).reduce((a, b) => a + b, 0)} buildings. A mammal relaxes in the permanent bathtub.">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${stage.sky}"/><stop offset="1" stop-color="#f4edcf"/></linearGradient><linearGradient id="water" x2="1" y2="1"><stop stop-color="${stage.art?.riverTop || "#76b4a6"}"/><stop offset="1" stop-color="${stage.art?.riverBottom || "#4a9587"}"/></linearGradient><pattern id="grain" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".55" fill="#526b3e" opacity=".08"/></pattern></defs>
<rect width="800" height="480" fill="url(#sky)"/><circle cx="635" cy="85" r="34" fill="#f9edbd"/><circle cx="635" cy="85" r="47" fill="#f9edbd" opacity=".25"/>
<g fill="#f5f3dd" opacity=".65"><path d="M60 76c0-20 40-23 45-7 21-14 50 4 39 17H48q-4-10 12-10"/><path d="M423 52c0-15 25-18 31-5 22-10 39 4 30 13h-75q-3-9 14-8"/></g>
<path d="M0 178 85 99l68 54 69-79 85 102 87-69 102 90 88-64 116 73V310H0Z" fill="${stage.art?.mountain || "#90a485"}"/><path d="m85 99 68 54-44-15ZM222 74l85 102-66-29ZM394 107l102 90-82-45Z" fill="${stage.art?.highlight || "#becbb0"}"/><path d="M0 215q104-77 221-12t235-4 344 29v204H0Z" fill="${stage.art?.hills || "#678861"}"/>
<path d="M0 281Q164 166 386 245T800 255v225H0Z" fill="${stage.art?.meadow || "#87a56d"}"/><path d="M0 386q122-62 225-41t241-37 334 50v122H0Z" fill="${stage.art?.foreground || "#a4b77c"}"/>
<path d="M800 240c-102-24-117 14-177 29s-167-9-171 36 166 40 108 82S354 414 366 480h133c-44-39 139-32 161-84s-135-69-142-91 91-8 128-27 114-8 154 3Z" fill="url(#water)"/><g stroke="#c3dfc2" fill="none" opacity=".65"><path d="m615 281 48-7m-184 39 38 10m30 56-28 12m-80 63 38-8m226-187 26 1"/></g>
<path d="M45 480q45-93 158-115t166-46 134 26" fill="none" stroke="${stage.art?.pathShade || "#d3c69d"}" stroke-width="32"/><path d="M45 480q45-93 158-115t166-46 134 26" fill="none" stroke="${stage.art?.path || "#e1d3ab"}" stroke-width="24"/>
<rect width="800" height="480" fill="url(#grain)"/>
${s.owned.orbital_yard?`<g class="world-target orbital-yard" role="button" tabindex="0" data-world-building="orbital_yard" aria-label="Inspect orbital yard"><path d="M540 101q90-75 210 5" fill="none" stroke="#d1e3e8" stroke-opacity=".45" stroke-width="2" stroke-dasharray="4 8"/><g transform="translate(658 66)"><path d="m-28-7 29-13 27 14-28 14Z" fill="#cadde2"/><path d="m-28-7 28 15 28-14v13L0 22-28 7Z" fill="#557d90"/><path d="m-57-6 24-12 10 4-24 12Zm88 10 24-12 10 4-24 12Z" fill="#42617f" stroke="#a5cedc"/><circle cy="-8" r="5" fill="#b4edf0"/></g><rect x="596" y="32" width="126" height="73" fill="transparent"/></g>`:''}

${[
  [31, 267, 1],
  [75, 255, 0.8],
  [119, 226, 0.85],
  [166, 256, 0.65],
  [719, 254, 0.8],
  [770, 281, 1.2],
  [673, 224, 0.75],
  [23, 343, 1.2],
  [749, 355, 1.1],
  [698, 331, 0.7],
]
  .map((t) => tree(...t, stage.art))
  .join("")}
${visualInstances(s, c).map(renderVisual).join("")}
${environmentActivity(s, e)}
${intelligenceActivity(s)}
${s.corporate?.residence && !s.owned.autonomous_residence ? `<g class="world-target" role="button" tabindex="0" data-world-chairman aria-label="Inspect the chairman’s residence">${residence(s.corporate.residence)}</g>` : ""}
<g class="world-target" role="button" tabindex="0" data-world-chairman aria-label="Inspect the chairman, comfort and wardrobe" transform="translate(432 366)"><ellipse cy="38" rx="68" ry="15" fill="#4b6343" opacity=".15"/><path d="M-48 3v27m89-27v27" stroke="#777c64" stroke-width="9" stroke-linecap="round"/><path d="M-64-9q0 42 58 47T61-9Z" fill="#d7d6b6"/><path d="M-4-9v47q57-2 65-47" fill="#b6bea0"/><ellipse cy="-9" rx="65" ry="21" fill="#e9e4c6"/><ellipse cy="-9" rx="55" ry="14" fill="#a2c5ae"/>
<g class="mammal"><ellipse cy="-23" rx="29" ry="24" fill="#85775a"/><circle cx="-20" cy="-68" r="10" fill="#74674f"/><circle cx="20" cy="-68" r="10" fill="#74674f"/><circle cx="-20" cy="-68" r="5" fill="#b39e76"/><circle cx="20" cy="-68" r="5" fill="#b39e76"/><path d="M-28-49q0-29 28-29t28 29v12q0 22-28 22t-28-22Z" fill="#8c7049"/><path d="M0-78q28 0 28 29v12q0 22-28 22Z" fill="#765d3c"/><ellipse cy="-38" rx="17" ry="12" fill="#c2ad83"/><path d="m-12-52 5 1m14 0 5-1" stroke="#343e2e" stroke-width="3" stroke-linecap="round"/><path d="m-4-40 4 5 4-5Z" fill="#3f4432"/><path d="M0-35v4m-5 0q5 4 10 0" stroke="#544d37" stroke-width="1.5" fill="none"/><path d="m-23-17-22 4m66-4 22 3" stroke="#8c7049" stroke-width="11" stroke-linecap="round"/>${outfit(s, e)}</g>
<g fill="#e5edce"><circle cx="-33" cy="-7" r="9"/><circle cx="-21" cy="-5" r="7"/><circle cx="29" cy="-5" r="8"/><circle cx="39" cy="-9" r="10"/></g><path d="M-18-93q-8-11 0-22m18 17q-7-12 0-23m18 29q-7-12 0-22" stroke="#f4f1da" stroke-width="3" stroke-linecap="round" opacity=".7" class="steam" fill="none"/>${luxuries(s)}<rect class="world-hit" pointer-events="none" x="-75" y="-130" width="185" height="185" rx="25"/></g>
<g fill="#e8dcad">${[
    [95, 420],
    [655, 435],
    [65, 359],
    [295, 287],
    [716, 401],
  ]
    .map(([x, y]) => `<path d="m${x} ${y} 3-5 3 5-3 3Z"/>`)
    .join("")}</g>
<g stroke="#788862" stroke-width="2"><path d="m90 407-3-8m3 8 4-10m-4 10v-13m580 40-3-8m3 8 4-10m-4 10v-13"/></g>
</svg>`;
}
