export function outfit(s, era) {
  const robe = s.chairman.equipped.robe;
  const cloth =
    robe === "velvet_robe"
      ? "#674b56"
      : robe === "research_robe"
        ? "#d7ceb4"
        : robe === "linen_robe"
          ? "#e5dfc4"
          : era === 1
            ? "#81915a"
            : era === 2
              ? "#56605a"
              : era >= 3
                ? era === 4
                  ? "#25486c"
                  : "#304f53"
                : "#a08b5f";
  const dress =
    era > 0 || robe !== "auto"
      ? `<path d="M-22-23-9-17 0-24 9-17 22-23 25-4q-25 12-50 0Z" fill="${cloth}"/><path d="m-10-21 10 9 10-9" stroke="${era >= 3 ? (era === 4 ? "#88dfef" : "#e4c77e") : "#d3c19a"}" stroke-width="3" fill="none"/>`
      : "";
  const crown =
    era === 1
      ? `<path d="M-25-68q25-20 50 0" stroke="#69783f" stroke-width="4" fill="none"/>${[-20, -10, 0, 10, 20].map((x) => `<ellipse cx="${x}" cy="${-76 - Math.max(0, 6 - Math.abs(x) / 2)}" rx="5" ry="3" transform="rotate(${x / 2} ${x} -76)" fill="#b4bc69"/>`).join("")}`
      : era === 2
        ? '<path d="M-21-78q0-24 21-24t21 24Z" fill="#414b45"/><path d="M-30-78h60" stroke="#343e3a" stroke-width="6" stroke-linecap="round"/><path d="M-21-82h42" stroke="#af8951" stroke-width="4"/>'
        : era >= 3
          ? '<path d="M-20-79-18-108 18-108 20-79Z" fill="#223a40"/><path d="M-20-85h40" stroke="#d3b46e" stroke-width="5"/><path d="M-30-78h60" stroke="#253c41" stroke-width="6" stroke-linecap="round"/>'
          : "";
  const accessory =
    s.chairman.equipped.accessory === "monocle"
      ? '<circle cx="12" cy="-51" r="8" stroke="#d6b163" stroke-width="2" fill="#c8dcce" fill-opacity=".2"/><path d="m20-50 5 30" stroke="#d6b163" stroke-width="1"/>'
      : s.chairman.equipped.accessory === "notebook"
        ? '<path d="m-40-22 13 4-3 17-13-4Z" fill="#846b45" stroke="#d1bb82"/><path d="m-38-18 8 2m-9 2 8 2" stroke="#e4d4a6"/>'
        : "";
  return `<g aria-hidden="true">${dress}${crown}${accessory}</g>`;
}
export function luxuries(s) {
  const gold = s.chairman.equipped.drink === "coconut_flask";
  return `<g aria-hidden="true"><path d="M73 13h30m-24 0v18m18-18v18" stroke="#87724d" stroke-width="4"/><ellipse cx="87" cy="5" rx="12" ry="11" fill="${gold ? "#af8b45" : "#8b7046"}"/><ellipse cx="87" cy="-1" rx="10" ry="4" fill="#d3c49d"/><path d="M90 0v-18l8-4" stroke="${gold ? "#edd48e" : "#85965b"}" stroke-width="3" fill="none"/>${s.chairman.equipped.bath === "bath_cushion" ? '<ellipse cx="-43" cy="-20" rx="11" ry="8" fill="#e6d9ad" stroke="#b5b08c"/>' : ""}${s.chairman.equipped.bath === "gold_towel" ? '<path d="M-53-3q14 5 27 5v29l-27-11Z" fill="#e6c477"/><path d="m-49 18 18 7" stroke="#b99752" stroke-width="2"/>' : ""}</g>`;
}
export function environmentActivity(s, era) {
  let art = "";
  if (era === 1 && s.owned.farm) {
    art +=
      '<g class="field-wind" stroke="#e9d88f" stroke-width="2"><path d="M314 248v-15m5 13v-16m5 14v-15"/></g>';
    if (s.research.includes("irrigation"))
      art +=
        '<path d="m281 247 66-30 52 23" fill="none" stroke="#7ab5a2" stroke-width="3"/>';
  }
  if (era >= 1 && s.research.includes("logistics") && s.owned.village)
    art +=
      '<g class="world-delivery"><g transform="translate(195 375)"><path d="m-12-5 24 8v10l-24-8Z" fill="#a48956"/><circle cx="-7" cy="8" r="4" fill="#4e5e45"/><circle cx="9" cy="13" r="4" fill="#4e5e45"/></g></g>';
  if (era >= 2 && s.owned.factory && s.owned.grid)
    art +=
      '<g class="industrial-lights" fill="#f1c77b"><circle cx="565" cy="319" r="3"/><circle cx="680" cy="278" r="3"/></g>';
  if (era >= 3 && s.owned.automated_factory && s.owned.communications)
    art +=
      '<g class="world-delivery"><g transform="translate(471 319)"><path d="m-14-9 25 6 4 10-28-5Z" fill="#e1d7b9"/><path d="m-5-12 15 4 1 5-18-5Z" fill="#4d7777"/><circle cx="-7" cy="2" r="4" fill="#354f48"/><circle cx="10" cy="7" r="4" fill="#354f48"/></g></g>';
  if (
    era >= 3 &&
    s.research.includes("materials_science") &&
    s.owned.research_lab
  )
    art +=
      '<path d="m360 241 20-9v26l-20 9Z" fill="#9bc9c6" fill-opacity=".6" stroke="#e0d0a3"/>';
  return `<g aria-hidden="true" pointer-events="none">${art}</g>`;
}
