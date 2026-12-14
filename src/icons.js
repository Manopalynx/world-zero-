const paths = {
  world:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z"/>',
  flame:
    '<path d="M12 3c2 5-4 6-1 10 2-1 3-3 3-5 7 5 6 13-2 13S1 13 7 8c0 4 2 4 2 4-2-5 2-6 3-9Z"/>',
  leaf: '<path d="M20 3C7 2 2 8 5 15s16 6 15-12ZM4 21 16 8"/>',
  bath: '<path d="M3 12h18v3a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5ZM5 12V5a2 2 0 0 1 4 0M7 20v2m10-2v2m-6-14h4"/>',
  sprout:
    '<path d="M12 22V11M12 15C3 17 2 11 3 7c6-1 9 2 9 8Zm0-4c0-7 5-9 9-8 1 6-3 9-9 8Z"/>',
  home: '<path d="m3 11 9-8 9 8v10H3Zm6 10v-7h6v7"/>',
  tool: '<path d="m14 6 4-4a6 6 0 0 1-7 9l-8 8a2 2 0 0 0 3 3l8-8a6 6 0 0 0 8-8l-4 4Z"/>',
  factory: '<path d="M3 21V10l6 3V8l7 5V3h4l1 18ZM6 17h1m4 0h1m4 0h1"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-13h-7Z"/>',
  research:
    '<path d="M9 3h6m-5 0v6L4 19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2L14 9V3M7 15h10m-7 3h1"/>',
  story:
    '<path d="M4 3h13a3 3 0 0 1 3 3v15H6a3 3 0 0 1-3-3V6a3 3 0 0 1 1-3ZM4 16h16M8 7h8m-8 4h5"/>',
  settings:
    '<path d="m9 3-1 3-3 1-2 4 2 2v4l4 2 3-1 3 1 4-2v-4l2-2-2-4-3-1-1-3Z"/><circle cx="12" cy="11" r="3"/>',
  award: '<circle cx="12" cy="8" r="5"/><path d="m8 12-2 9 6-3 6 3-2-9"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 8a3 3 0 0 1 6 1c0 2-3 2-3 5m0 3h.01"/>',
  proposal: '<path d="M13 3H4v18h16v-9M9 15l2-5 7-7 3 3-7 7Zm8-11 3 3"/>',
  resource:
    '<path d="m12 2 9 5v10l-9 5-9-5V7Zm-9 5 9 5 9-5m-9 5v10M7 5l10 6"/>',
  head: '<path d="M5 20V8l4-5h7l4 7-2 10Zm4-10h1m4 0h1m-6 6h6"/>',
};
export const icon = (name, cls = "") =>
  `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.world}</svg>`;
