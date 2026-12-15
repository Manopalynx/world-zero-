export const MAP_VERSION = 1;
const positions = [
  [100, 380],
  [250, 220],
  [250, 550],
  [400, 100],
  [430, 370],
  [410, 670],
  [580, 90],
  [590, 300],
  [580, 610],
  [750, 200],
  [740, 520],
  [890, 80],
  [880, 400],
  [1010, 210],
  [1010, 610],
  [1140, 400],
];
const connections = [
  [0, 1],
  [0, 2],
  [1, 3],
  [1, 4],
  [2, 4],
  [2, 5],
  [3, 6],
  [4, 7],
  [5, 8],
  [6, 9],
  [7, 9],
  [7, 10],
  [8, 10],
  [9, 11],
  [10, 12],
  [11, 13],
  [12, 13],
  [12, 14],
  [13, 15],
  [14, 15],
];
export function random(seed) {
  let n = seed >>> 0;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
// Keep version 1 stable. Future sectors should add generators, not alter existing coordinates.
export function galaxy(seed, version = MAP_VERSION) {
  if (version !== 1) throw Error("Unsupported stellar map version");
  const rng = random(seed),
    prefix = [
      "Amber",
      "Coconut",
      "Pale",
      "Aster",
      "Velvet",
      "Quiet",
      "Chalk",
      "Lumen",
      "Morrow",
      "Silver",
      "Tern",
      "Halcyon",
      "Sable",
      "Glass",
      "Ochre",
      "Far",
    ];
  const types = [
      "temperate",
      "oceanic",
      "arctic",
      "desert",
      "biological",
      "barren",
      "volcanic",
    ],
    spectra = ["amber", "blue", "red", "binary"];
  const systems = positions.map(([x, y], i) => ({
    id: "s" + i,
    x: x + Math.round(rng() * 34 - 17),
    y: y + Math.round(rng() * 34 - 17),
    name: i === 0 ? "Home" : prefix[i] + " " + (10 + Math.floor(rng() * 80)),
    star: spectra[Math.floor(rng() * 4)],
    planets: [
      {
        id: "s" + i + "-p0",
        type:
          i === 0 || i === 1
            ? "temperate"
            : i === 2
              ? "oceanic"
              : types[Math.floor(rng() * types.length)],
        name: "Primary world",
      },
      {
        id: "s" + i + "-p1",
        type: "barren",
        name: i % 2 ? "Asteroid belt" : "Airless moon",
      },
    ],
    anomaly:
      i > 0 && i <= 10
        ? [
            "warm_signal",
            "glass_archive",
            "living_ocean",
            "garden_void",
            "coconut_orbit",
            "ancient_dock",
            "binary_song",
            "first_footprints",
            "quiet_machine",
            "rock_star",
          ][(i - 1 + (seed % 10)) % 10]
        : null,
  }));
  return { systems, edges: connections.map(([a, b]) => ["s" + a, "s" + b]) };
}
export const neighbours = (g, id) =>
  g.edges.filter((e) => e.includes(id)).map((e) => (e[0] === id ? e[1] : e[0]));
export function path(g, from, to, allowed = () => true) {
  if (
    !g.systems.some((s) => s.id === from) ||
    !g.systems.some((s) => s.id === to)
  )
    return null;
  const queue = [[from]],
    seen = new Set([from]);
  while (queue.length) {
    const p = queue.shift(),
      at = p.at(-1);
    if (at === to) return p;
    for (const n of neighbours(g, at))
      if (!seen.has(n) && allowed(n)) {
        seen.add(n);
        queue.push([...p, n]);
      }
  }
  return null;
}
export const distance = (g, p) =>
  p.slice(1).reduce((sum, id, i) => {
    const a = g.systems.find((s) => s.id === p[i]),
      b = g.systems.find((s) => s.id === id);
    return sum + Math.hypot(a.x - b.x, a.y - b.y);
  }, 0);
