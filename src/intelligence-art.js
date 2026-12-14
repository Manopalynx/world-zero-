const windows = (x, y, n) =>
  Array.from(
    { length: n },
    (_, i) =>
      `<path d="m${x + i * 12} ${y + i * 3} 6 2v10l-6-2Z" fill="#78dcdf"/>`,
  ).join("");
export function intelligenceBuilding(kind, x, y) {
  const base =
    '<ellipse cy="19" rx="58" ry="15" fill="#112d48" opacity=".18"/>';
  let art = "";
  if (kind === "directorate")
    art = `<path d="M-48-93V3L0 28 48 3v-96L0-116Z" fill="#36546c"/><path d="M0-69V28L48 3v-96Z" fill="#1d354f"/><path d="m-48-93 48-23 48 23-48 24Z" fill="#91aebe"/>${windows(-40, -65, 3)}${windows(-40, -40, 3)}<path d="M11-54v22l25-13v-22Z" fill="#7bd9df"/><path d="M-38-21 0-3v16l-38-18Z" fill="#1a314c"/><text x="-34" y="-6" transform="skewY(25)" font-family="sans-serif" font-size="7" fill="#d5f3ef">DIRECTORATE</text><g class="ai-beacon" fill="none" stroke="#9ef1f1" stroke-width="2"><path d="m0-158 19 11v23l-19 11-19-11v-23Z"/><circle cy="-136" r="8"/></g>`;
  if (kind === "data")
    art = `<path d="m-45-55 42-21 48 25v57L3 28-45 4Z" fill="#426779"/><path d="M3-29v57l42-22v-57Z" fill="#203c56"/><path d="m-45-55 48 26 42-22-48-25Z" fill="#9ebac6"/>${[-31, -17, -3].map((q) => `<path d="M${q}-36v31l9 5v-31Z" fill="#172d43"/><path d="m${q + 2}-27 5 2m-5 6 5 2m-5 6 5 2" stroke="#7de4e8" stroke-width="2"/>`).join("")}<circle cx="22" cy="-13" r="5" fill="#89e5dd" class="campus-light"/>`;
  if (kind === "factory")
    art = `<path d="M-53-45-5-70 51-42V9L4 34-53 7Z" fill="#829eaa"/><path d="M4-17v51L51 9v-51Z" fill="#34556c"/><path d="M-53-45 4-17 51-42-5-70Z" fill="#243c56"/>${windows(-45, -27, 4)}<path d="m-48 9 57 26 22-10-57-26Z" fill="#527d89"/><g class="ai-robot-arm"><path d="M14 0v-28l16-16 14 8v16" fill="none" stroke="#8adbe0" stroke-width="6"/><circle cx="30" cy="-44" r="5" fill="#e1f0ed"/></g>`;
  if (kind === "energy")
    art =
      '<path d="m-54 8 40-19 29 15-39 20Z" fill="#a0b9c2"/><path d="m-50 1 37-19 23 12-37 20Z" fill="#25536d" stroke="#9edfe5"/><path d="m-40 5 36-18m-24 24 36-18m-40-1 23 12" stroke="#69bccd"/><path d="M22 11v-76l15-8 15 8v76l-15 8Z" fill="#7898a8"/><path d="M37-54v73l15-8v-76Z" fill="#345870"/><path d="M26-49v45m9-40v44" stroke="#91e4e5" stroke-width="3"/><ellipse cx="37" cy="-69" rx="19" ry="7" fill="#bdedf0"/>';
  if (kind === "biology")
    art = `<path d="M-45-25V8L0 30 45 8v-33L0-48Z" fill="#b6ccd0"/><path d="M0-3v33L45 8v-33Z" fill="#426d7c"/><path d="M-38-27q0-56 38-56t38 56L0-8Z" fill="#72bab9" fill-opacity=".8" stroke="#c7e9e4" stroke-width="2"/><path d="M0-23v-39m0 14q-23-24-26-5 8 15 26 5m0-5q22-22 25-4-9 13-25 4" stroke="#d1e6a7" fill="#82af80" stroke-width="2"/>${windows(-34, -12, 2)}`;
  if (kind === "quantum")
    art =
      '<path d="m-38-10 38-20 38 20v26L0 36-38 16Z" fill="#638398"/><path d="M0 8v28l38-20v-26Z" fill="#29465f"/><ellipse cy="-5" rx="43" ry="17" fill="none" stroke="#88daea" stroke-width="4"/><path d="m0-90 28 16v32L0-26-28-42v-32Z" fill="#bddae6"/><path d="M0-58v32l28-16v-32Z" fill="#5c93b1"/><path d="m-28-74 28 16 28-16" fill="none" stroke="#e4f7ff" stroke-width="2"/><path d="M-7-55 7-47v12l-14-8Z" fill="#56cfe0"/>';
  if (kind === "logistics")
    art =
      '<path d="M-6 16 0-83 7 16m-12-27 10-20m-9-16 7-17" fill="none" stroke="#7699b0" stroke-width="4"/><path d="m0-101 17 10v20L0-61-17-71v-20Z" fill="#5192a6" stroke="#b8eef1"/><circle cy="-81" r="6" fill="#c4f4ef"/><path d="m-35 17 37 18 21-11-37-18Z" fill="#a7c4cd"/><path d="m-30 16 23 11 13-7-23-11Z" fill="#305c74"/>';
  if (kind === "residence")
    art =
      '<path d="M-62-27V7L0 36 62 7v-34L0-57Z" fill="#d4e3e6"/><path d="M0 3v33L62 7v-34Z" fill="#6e9bab"/><path d="m-65-29 63-34 67 34L0 5Z" fill="#2d526c"/><path d="M-44-16v21l29 14V-2Zm57 15V22l34-16v-23Z" fill="#9ae3e3"/><ellipse cy="43" rx="51" ry="14" fill="#d9c28e"/><ellipse cy="39" rx="44" ry="11" fill="#95dcdf"/><path d="M-13 31q-8-11 0-22m21 23q-8-11 0-22" class="steam" stroke="#d4f2f4" stroke-width="2" fill="none"/>';
  return `<g transform="translate(${x} ${y})">${base}${art}</g>`;
}
export function intelligenceActivity(s) {
  if (!s.ai.active) return "";
  return `<g aria-hidden="true" pointer-events="none">${s.owned.robotic_logistics ? '<g class="ai-rover"><path d="m185 357 26 11 15-7-26-12Z" fill="#adcbd7"/><circle cx="193" cy="368" r="4" fill="#263f56"/><circle cx="212" cy="376" r="4" fill="#263f56"/><path d="m196 350 12 6v10l-12-6Z" fill="#66cbd9"/></g>' : ""}${s.owned.energy_complex ? '<path d="M570 275q30 22 79 3" stroke="#77d8df" stroke-width="2" stroke-dasharray="4 5" fill="none" class="ai-energy-route"/>' : ""}${s.research.includes("planetary_coordination") ? '<g stroke="#9ecce1" fill="none" opacity=".6"><path d="M275 128q120-50 255 2m-254-10q118-58 255 1" stroke-width="1"/><circle cx="530" cy="130" r="4" fill="#d0ecf2"/></g>' : ""}</g>`;
}
