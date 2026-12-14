export const DISCIPLINES = [
  {
    id: "engineering",
    name: "Engineering",
    icon: "tool",
    description: "Infrastructure, energy and mechanical automation.",
  },
  {
    id: "biology",
    name: "Biology",
    icon: "sprout",
    description: "Agriculture, health and a longer mammalian life.",
  },
  {
    id: "computing",
    name: "Computing",
    icon: "bolt",
    description:
      "Communications, computation and intelligent-system preparation.",
  },
  {
    id: "economics",
    name: "Economics",
    icon: "resource",
    description: "Trade, organisation and deliberate resource allocation.",
  },
  {
    id: "fundamental",
    name: "Fundamental Science",
    icon: "research",
    description: "Measurement, experiments and the laws behind the bath.",
  },
];
export const COSMETICS = [
  {
    id: "bath_cushion",
    name: "An unnecessarily soft headrest",
    slot: "bath",
    cost: 100,
    era: 0,
    comfort: 3,
    desc: "A little comfort, for absolutely no measurable economic benefit.",
  },
  {
    id: "coconut_flask",
    name: "The executive coconut",
    slot: "drink",
    cost: 5000,
    era: 1,
    comfort: 5,
    when: { research: "barter" },
    desc: "Insulated coconut service. The contents remain a private matter.",
  },
  {
    id: "linen_robe",
    name: "A clean linen robe",
    slot: "robe",
    cost: 1500,
    era: 1,
    comfort: 5,
    when: { research: "sanitation" },
    desc: "A breakthrough in wearable bath-adjacent infrastructure.",
  },
  {
    id: "notebook",
    name: "The scientific notebook",
    slot: "accessory",
    cost: 7000,
    era: 1,
    comfort: 2,
    when: { research: "recordkeeping" },
    desc: "Mostly soup diagrams. Still an intellectual accessory.",
  },
  {
    id: "monocle",
    name: "A brass monocle",
    slot: "accessory",
    cost: 25000,
    era: 2,
    comfort: 3,
    when: { research: "precision_tools" },
    desc: "Inspect the civilisation with one unnecessarily expensive eye.",
  },
  {
    id: "velvet_robe",
    name: "The chairman’s velvet robe",
    slot: "robe",
    cost: 250000,
    era: 3,
    comfort: 10,
    desc: "Designed for important decisions made from warm water.",
  },
  {
    id: "research_robe",
    name: "The longevity research robe",
    slot: "robe",
    cost: 350000,
    era: 3,
    comfort: 12,
    when: { research: "genomics" },
    desc: "Embroidered with a double helix and the words “just five more minutes”.",
  },
  {
    id: "gold_towel",
    name: "The champagne-gold towel",
    slot: "bath",
    cost: 1000000,
    era: 3,
    comfort: 20,
    when: { stat: "residence", gte: 1 },
    desc: "The towel has a procurement team. It provides no production bonus.",
  },
];
export const ACTIVITIES = [
  {
    id: "patterns",
    name: "Pattern Observatory",
    kind: "patterns",
    when: { research: "observation" },
    description:
      "Analyse three patterns. Choose the explanation that fits the evidence; speed is irrelevant.",
    cooldown: 180,
    reward: { science: 10, knowledgeSeconds: 5, cap: 20000 },
  },
  {
    id: "circuits",
    name: "Circuit Workshop",
    kind: "circuits",
    when: { research: "power_distribution" },
    description:
      "Each switch flips its lamp and both neighbours. Restore all six lights. This is a voluntary training circuit, not a production outage.",
    cooldown: 180,
    reward: { resources: 100, productionSeconds: 10, cap: 50000 },
  },
];
export const PATTERNS = [
  {
    question: "The readings are 2, 4, 8, 16. Which reading follows?",
    answers: ["18", "24", "32"],
    correct: 2,
    explanation: "Each reading doubles. The next reading is 32.",
  },
  {
    question:
      "A sample gains 3 units every hour: 4, 7, 10, 13. What comes next?",
    answers: ["16", "26", "15"],
    correct: 0,
    explanation: "The difference is consistently 3, giving 16.",
  },
  {
    question:
      "A machine alternates heat and rest: hot, cool, hot, cool. What follows?",
    answers: ["Cool", "Hot", "Both"],
    correct: 1,
    explanation: "The repeating two-state cycle returns to hot.",
  },
  {
    question:
      "Three identical pumps fill 12 bowls per minute together. What can one fill?",
    answers: ["3 bowls", "4 bowls", "9 bowls"],
    correct: 1,
    explanation: "Divide the shared output by three: four bowls per pump.",
  },
  {
    question:
      "A trial measures 1, 4, 9, 16. Which next value fits consecutive squares?",
    answers: ["20", "24", "25"],
    correct: 2,
    explanation: "These are 1², 2², 3² and 4². The next is 5² = 25.",
  },
  {
    question: "Which comparison can isolate the effect of a new heater?",
    answers: [
      "Same bath, change only heater",
      "Change bath and heater",
      "Ask the heater",
    ],
    correct: 0,
    explanation: "Change one variable while keeping the others controlled.",
  },
  {
    question: "A signal repeats 5, 10, 5, 10. Which value comes next?",
    answers: ["15", "5", "20"],
    correct: 1,
    explanation: "It is a repeating pair, so the next value is 5.",
  },
  {
    question:
      "Two independent trials disagree. What is the strongest next step?",
    answers: [
      "Average without checking",
      "Delete the colder result",
      "Repeat with controlled conditions",
    ],
    correct: 2,
    explanation:
      "Reproducible, controlled trials help distinguish an effect from noise.",
  },
  {
    question:
      "Four containers each hold 6 units. What is their total capacity?",
    answers: ["24", "10", "46"],
    correct: 0,
    explanation: "Four times six gives 24 units.",
  },
];
