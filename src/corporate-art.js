const windows = (xs, ys, colour = "#e4c47d") =>
  xs
    .flatMap((x) =>
      ys.map((y) => `<path d="M${x} ${y}v9l7 3v-9Z" fill="${colour}"/>`),
    )
    .join("");
export function campusBuilding(kind, x, y) {
  const h =
      kind === "headquarters" ? 108 : kind === "advancedFactory" ? 58 : 48,
    w = kind === "headquarters" ? 51 : 42;
  return `<g transform="translate(${x} ${y})"><ellipse cy="15" rx="${w + 15}" ry="15" fill="#244737" opacity=".18"/><path d="M-${w}-${h}V5L0 26 ${w} 5v-${h}Z" fill="#d0c5a1"/><path d="M0-${h - 22}V26L${w} 5V-${h}Z" fill="#a6b29a"/><path d="m-${w}-${h} ${w}-21 ${w} 21-${w} 22Z" fill="#355b48"/>${windows([-37, -21, -5], [-h + 18, -h + 37])}<path d="M12-${h - 35}v12l12-5v-12Zm17-7v12l12-5v-12Z" fill="#8ebbb0"/><path d="M-14 21V-5L0 1v25Z" fill="#416450"/>
 ${kind === "headquarters" ? `<path d="M-38-${h + 12}v-32m0 2 30 11-30 4" fill="#ad7041" stroke="#694f35" stroke-width="2"/><path d="M-41-39 0-21v17l-41-17Z" fill="#244b3b"/><text x="-36" y="-19" transform="skewY(23)" fill="#eed8a4" font-size="9" font-family="sans-serif" font-weight="bold">CHALK</text>` : ""}
 ${kind === "laboratory" || kind === "robotics" ? `<path d="M-12-${h + 12}v-23h16v23" fill="#c7d2c0"/><ellipse cy="-${h + 12}" rx="21" ry="10" fill="#a1c1b6"/><path d="M-14-${h + 17}q14-24 28 0" stroke="#718f7d" fill="none" stroke-width="2"/><circle cx="24" cy="-22" r="5" fill="#d4ac66" class="campus-light"/>` : ""}
 ${kind === "advancedFactory" ? `<path d="M20-${h}v-54l12-4 12 4v49" fill="#6f8a7a"/><path d="M-39 0 6 20v12l-45-18Z" fill="#557463"/><g class="campus-conveyor"><circle cx="-26" cy="12" r="4" fill="#d5b579"/><circle cx="-11" cy="19" r="4" fill="#d5b579"/></g>` : ""}
 ${kind === "robotics" ? `<path d="M10 14v-23l12-9 15 7v13" stroke="#d4b277" fill="none" stroke-width="6"/><circle cx="22" cy="-18" r="5" fill="#5c7c65"/>` : ""}</g>`;
}
export function network(x, y) {
  return `<g transform="translate(${x} ${y})"><path d="M-7 14 0-84 7 14m-12-28 10-18m-8-12 6-15" stroke="#426851" stroke-width="3" fill="none"/><circle cy="-83" r="5" fill="#d7b771"/><g class="network-signal" stroke="#6d9a83" fill="none" stroke-width="2"><path d="M-10-94q-11 12 0 23m20-23q11 12 0 23M-17-99q-17 17 0 34m34-34q17 17 0 34"/></g></g>`;
}
export function residence(level) {
  return `<g transform="translate(540 413)"><ellipse cy="18" rx="73" ry="15" fill="#36543b" opacity=".16"/><path d="M-57-29v30L0 25 59 0v-29Z" fill="#d3c6a0"/><path d="M0-4v29L59 0v-29Z" fill="#b7ba99"/><path d="m-66-29 61-34 70 34L0-2Z" fill="#42644c"/><path d="M13-1v14l13-5v-14Zm22-9V4l13-5v-14Z" fill="#eed49b"/><path d="M-38-14v18l16 7V-7Z" fill="#8fb5a1"/>${level > 1 ? '<path d="M-75 15v-68m0 12q-25-26-39-7 31-1 39 7m0-1q20-35 38-17-24 3-38 17" fill="#4c794e" stroke="#76633d" stroke-width="4"/>' : ""}<ellipse cx="1" cy="39" rx="45" ry="12" fill="#c9a65e"/><ellipse cx="1" cy="36" rx="38" ry="9" fill="#85b7ac"/><path d="M-8 23q-7-8 0-18m15 17q-7-9 0-18" class="steam" stroke="#f0e8ca" stroke-width="2" fill="none"/></g>`;
}
