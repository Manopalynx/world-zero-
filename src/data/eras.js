export const ERAS = [
  {
    name: "Primitive Mammal",
    short: "Primitive",
    goal: 1500,
    title: "A very small beginning.",
    description: "A little warmth. A little soup. Unreasonable potential.",
    quote: "“Mammal have plan. Plan is do less.”",
    hq: "A reasonably comfortable rock",
    id: "primitive",
    unlock: {
      stat: "total",
      gte: 0,
    },
    world: {
      label: "THE FIRST SETTLEMENT",
      status: "Life is simple. For now.",
      description: "primitive camp",
      sky: "#d8e3c5",
    },
  },
  {
    name: "Agricultural Revolution",
    short: "Agricultural",
    goal: 25000,
    title: "Someone else can do that.",
    description: "Plant a seed. Build a village. Invent middle management.",
    quote: "“Food grow out of floor now. Floor promoted.”",
    hq: "The Department of Warm Water",
    id: "agriculture",
    unlock: {
      stat: "total",
      gte: 1500,
    },
    world: {
      label: "THE GROWING SETTLEMENT",
      status: "The floor is officially productive.",
      description: "agricultural settlement",
      sky: "#d8e3c5",
    },
  },
  {
    name: "Industrial Mammal",
    short: "Industrial",
    goal: null,
    title: "Progress, on an industrial scale.",
    description: "The smoke is a sign of progress. Probably.",
    quote: "“Factory make dinner. Mammal make appointments.”",
    hq: "Chalk Industries · founding office",
    id: "industry",
    unlock: {
      stat: "total",
      gte: 25000,
    },
    world: {
      label: "THE INDUSTRIAL EMPIRE",
      status: "The future smells like biscuits.",
      description: "industrial town",
      sky: "#aabfb1",
    },
  },
  {
    name: "Chalk Industries",
    short: "Corporate",
    future: true,
    id: "corporate",
    unlock: {
      stat: "total",
      gte: null,
    },
  },
  {
    name: "Age of Intelligence",
    short: "Intelligence",
    future: true,
    id: "intelligence",
    unlock: {
      stat: "total",
    },
  },
  {
    name: "Interstellar Sovereignty",
    short: "Interstellar",
    future: true,
    id: "interstellar",
    unlock: {
      stat: "total",
    },
  },
  {
    name: "Multiversal Monopoly",
    short: "Multiversal",
    future: true,
    id: "multiversal",
    unlock: {
      stat: "total",
    },
  },
  {
    name: "Mammal Ascendant",
    short: "Ascendant",
    future: true,
    id: "ascendant",
    unlock: {
      stat: "total",
    },
  },
];
