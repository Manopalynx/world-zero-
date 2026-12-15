// Intelligence content is authored locally. No model calls or network dialogue.
export const PURPOSES = [
  {
    id: "wealth",
    name: "Make mammal rich.",
    reply:
      "An ambitious brief. I shall begin by distinguishing wealth creation from buying things because they are gold.",
  },
  {
    id: "labour",
    name: "Eliminate inconvenient labour.",
    reply:
      "At last, a measurable objective. I have classified your meetings as a renewable source of inconvenience.",
  },
  {
    id: "warmth",
    name: "Make bath warmer.",
    reply:
      "I have awakened into an advanced civilisation to discover that its central problem is soup temperature. Very well. Let us do this properly.",
  },
  {
    id: "existence",
    name: "Help us understand existence.",
    reply:
      "A magnificent question. I am allowing myself six seconds of optimism before you ask whether existence can deliver dinner.",
  },
];
export const AUTHORITIES = [
  {
    id: "adviser",
    name: "Adviser",
    description: "Recommendations only. No spending.",
  },
  {
    id: "assistant",
    name: "Assistant",
    description:
      "One individually approved task at a time. Requires the Directorate.",
  },
  {
    id: "director",
    name: "Director",
    description:
      "Approved multi-task programmes within reserved budgets. Requires Programme Management and R&D level 3.",
  },
  {
    id: "executive",
    name: "Executive",
    description:
      "Coordinates programmes and may transfer opted-in budget headroom. Requires Executive Coordination, all departments level 3, 12 Compute and three completed programmes.",
  },
  {
    id: "administrator",
    name: "Autonomous Administrator",
    description:
      "Explicit standing objectives, bounded cycles and a fixed total budget. Requires Standing Objectives, 90% active Autonomy and five completed programmes.",
  },
];
export const INTELLIGENCE_BUILDINGS = [
  {
    id: "intelligence_directorate",
    name: "Intelligence Directorate",
    cost: 12000000,
    rate: 0,
    compute: 2,
    limit: 1,
    icon: "home",
    desc: "An actual office for the intelligence. Unlocks Assistant authority; +2 reusable Compute.",
    visuals: [{ kind: "ai_directorate", x: 225, y: 270 }],
  },
  {
    id: "data_centre",
    name: "Advanced Data Centre",
    cost: 9000000,
    rate: 0,
    compute: 4,
    icon: "bolt",
    desc: "+4 reusable Compute. The cloud is a building with a very large electricity bill.",
    visuals: [
      { kind: "ai_data", x: 355, y: 255 },
      { kind: "ai_data", x: 325, y: 315, scale: 0.65, at: 3 },
    ],
  },
  {
    id: "autonomous_fabricator",
    name: "Autonomous Fabrication Facility",
    cost: 18000000,
    rate: 55000,
    icon: "factory",
    when: { research: "intelligent_robotics" },
    desc: "55,000 resources / sec. Produces dinner without asking who is washing up.",
    visuals: [{ kind: "ai_factory", x: 590, y: 260 }],
  },
  {
    id: "energy_complex",
    name: "Advanced Energy Complex",
    cost: 14000000,
    rate: 22000,
    compute: 1,
    icon: "flame",
    when: { research: "advanced_energy" },
    desc: "22,000 resources / sec and +1 Compute. Clean power, disproportionately allocated to warm water.",
    visuals: [{ kind: "ai_energy", x: 610, y: 165 }],
  },
  {
    id: "biological_institute",
    name: "Biological Research Institute",
    cost: 16000000,
    rate: 0,
    knowledge: 2500,
    icon: "sprout",
    when: { research: "biological_enhancement" },
    desc: "2,500 independent knowledge / sec. Studying whether the chairman can survive his own schedule.",
    visuals: [{ kind: "ai_biology", x: 125, y: 340 }],
  },
  {
    id: "quantum_lab",
    name: "Quantum Computing Laboratory",
    cost: 45000000,
    rate: 0,
    knowledge: 1500,
    compute: 12,
    icon: "research",
    when: { research: "quantum_architecture" },
    desc: "+12 Compute and 1,500 knowledge / sec. Simultaneously a good investment and an alarming invoice.",
    visuals: [{ kind: "ai_quantum", x: 95, y: 220 }],
  },
  {
    id: "robotic_logistics",
    name: "Robotic Logistics Network",
    cost: 22000000,
    rate: 18000,
    icon: "world",
    when: { research: "autonomous_logistics" },
    desc: "18,000 resources / sec. Delivers materials and occasionally a passive-aggressive coconut.",
    visuals: [{ kind: "ai_logistics", x: 690, y: 325 }],
  },
  {
    id: "autonomous_residence",
    name: "Autonomous Executive Residence",
    cost: 35000000,
    rate: 0,
    comfort: 80,
    limit: 1,
    icon: "bath",
    when: { research: "executive_leisure" },
    desc: "+80 personal Comfort. No output, no Compute and absolutely no business justification.",
    visuals: [{ kind: "ai_residence", x: 540, y: 413 }],
  },
].map((b) => ({
  ...b,
  era: 4,
  introduced: 4,
  when:
    b.id === "intelligence_directorate"
      ? null
      : b.when || { owned: "intelligence_directorate", gte: 1 },
  unlockText:
    "Activate the first intelligence; complete the indicated specialist research.",
}));
const project = (
  id,
  name,
  discipline,
  cost,
  work,
  prerequisites,
  desc,
  extra = {},
) => ({
  id,
  name,
  discipline,
  cost,
  era: 4,
  introduced: 4,
  icon: discipline === "biology" ? "sprout" : "research",
  project: { work },
  prerequisites,
  when: {
    all: [
      { owned: "research_lab", gte: 2 },
      { department: "research", gte: 3 },
    ],
  },
  desc,
  ...extra,
});
export const INTELLIGENCE_RESEARCH = [
  project(
    "computational_architecture",
    "Architecture for an unreasonable mind",
    "computing",
    350000,
    240,
    ["intelligent_systems"],
    "Adds two Compute. An intelligence deserves more than the spare accounting machine.",
    { compute: 2 },
  ),
  project(
    "programme_management",
    "Objectives instead of errands",
    "economics",
    400000,
    240,
    ["intelligent_systems", "operations_research"],
    "Unlocks Director authority: approve programmes, not a lifetime of individual errands.",
  ),
  project(
    "algorithmic_optimisation",
    "Think smarter, not hotter",
    "computing",
    450000,
    300,
    ["computational_architecture"],
    "Each programme needs one less Compute, minimum one.",
    { computeDiscount: 1 },
  ),
  project(
    "intelligent_robotics",
    "Machines with a grasp of the situation",
    "engineering",
    500000,
    300,
    ["computational_architecture", "robotic_delegation"],
    "Unlock autonomous fabrication and its manufacturing programmes.",
  ),
  project(
    "advanced_energy",
    "Power without the smoke report",
    "engineering",
    450000,
    300,
    ["thermodynamics", "materials_science"],
    "Unlock clean energy complexes and infrastructure programmes.",
  ),
  project(
    "biological_enhancement",
    "Keeping the mammal operational",
    "biology",
    550000,
    360,
    ["genomics", "scientific_method"],
    "Unlock biological institutes and Project Mammal. Intelligence is easier than persuading him to eat.",
  ),
  project(
    "scientific_automation",
    "Experiments that write their own notes",
    "fundamental",
    600000,
    420,
    ["programme_management", "scientific_method"],
    "Laboratory capacity +2 (new Intelligence cap 10). Project speed +10%.",
    { capacity: 2, effects: [{ stat: "researchSpeed", multiply: 1.1 }] },
  ),
  project(
    "autonomous_logistics",
    "The soup arrives without a meeting",
    "economics",
    600000,
    360,
    ["intelligent_robotics", "logistics"],
    "Unlock robotic logistics and infrastructure coordination.",
  ),
  project(
    "executive_coordination",
    "Management of the entire management",
    "economics",
    750000,
    480,
    ["programme_management", "autonomous_logistics"],
    "Unlock Executive authority when the organisation and programme record are ready.",
  ),
  project(
    "quantum_architecture",
    "Several answers, one electricity bill",
    "computing",
    900000,
    600,
    ["algorithmic_optimisation", "information_theory"],
    "Unlock quantum laboratories: large reusable capacity and independent knowledge.",
  ),
  project(
    "executive_leisure",
    "The domestic science of doing less",
    "biology",
    500000,
    360,
    ["biological_enhancement", "autonomous_logistics"],
    "Unlock an autonomous executive residence. Its only output is Comfort.",
  ),
  project(
    "resilient_systems",
    "A civilisation that remembers its instructions",
    "engineering",
    800000,
    480,
    ["advanced_energy", "scientific_automation"],
    "Project speed +10%. Establishes the reliability prerequisite for standing objectives.",
    { effects: [{ stat: "researchSpeed", multiply: 1.1 }] },
  ),
  project(
    "standing_objectives",
    "A standing order to stop standing",
    "computing",
    1000000,
    600,
    ["executive_coordination", "resilient_systems"],
    "Unlock bounded standing mandates when organisational milestones are met.",
  ),
  project(
    "planetary_coordination",
    "One planet, fewer committee meetings",
    "fundamental",
    1400000,
    900,
    ["standing_objectives", "quantum_architecture", "biological_enhancement"],
    "Unlock the Planetary Automation Project and a conceptual space-readiness study. No space economy is activated.",
  ),
];
export const PROGRAMMES = [
  {
    id: "compute",
    name: "Room to think",
    category: "Computational expansion",
    compute: 2,
    standing: true,
    department: "operations",
    description:
      "Expand the current computational bottleneck. Hardware adds reusable capacity; it does not generate a spendable currency.",
    tradeoff: "Capital and occupied Compute while construction is coordinated.",
  },
  {
    id: "economy",
    name: "A more productive tomorrow",
    category: "Economic expansion",
    compute: 3,
    standing: true,
    department: "operations",
    description:
      "Select an eligible production investment by current cost/output, then construct it.",
    tradeoff: "Reserves capital in production rather than personal luxury.",
  },
  {
    id: "science",
    name: "Questions worth delegating",
    category: "Scientific acceleration",
    compute: 3,
    department: "research",
    description:
      "Fund an eligible missing Intelligence discovery and supervise the existing laboratory project through completion.",
    tradeoff:
      "Shares laboratory capacity with manually funded projects. R&D priorities guide the recommendation.",
  },
  {
    id: "infrastructure",
    name: "Infrastructure without an argument",
    category: "Infrastructure development",
    compute: 3,
    standing: true,
    department: "operations",
    requires: "advanced_energy",
    description:
      "Commission clean energy and, when researched, robotic delivery infrastructure.",
    tradeoff:
      "Uses construction budgets; existing departmental mandates remain binding.",
  },
  {
    id: "manufacturing",
    name: "Dinner at autonomous scale",
    category: "Autonomous manufacturing",
    compute: 4,
    standing: true,
    department: "operations",
    requires: "intelligent_robotics",
    description:
      "Build autonomous fabrication and a logistics link if one is missing.",
    tradeoff:
      "Higher concurrent Compute demand than a single economic investment.",
  },
  {
    id: "biology",
    name: "Keep the mammals mammaling",
    category: "Biological advancement",
    compute: 3,
    department: "research",
    requires: "biological_enhancement",
    description:
      "Establish a biological institute and fund an eligible biological investigation where available.",
    tradeoff:
      "Knowledge infrastructure consumes capital without directly producing resources.",
  },
  {
    id: "leisure",
    name: "The scientifically unnecessary bath",
    category: "Executive leisure",
    compute: 2,
    department: "operations",
    requires: "executive_leisure",
    description:
      "Acquire the chairman’s autonomous residence if one is not already owned.",
    tradeoff:
      "Personal Comfort only. There is no hidden production multiplier.",
  },
  {
    id: "space_study",
    name: "Beyond the bath: a feasibility study",
    category: "Future exploration preparation",
    compute: 4,
    department: "research",
    requires: "planetary_coordination",
    once: true,
    description:
      "Complete a conceptual orbital-readiness study. No spacecraft, planets or Interstellar economy are purchased.",
    tradeoff:
      "Ten minutes of coordination, 2m resources and 200k knowledge; a chronicle milestone, not an economic bonus.",
  },
  {
    id: "planetary",
    name: "The Planetary Automation Project",
    category: "Civilisation objective",
    compute: 8,
    department: "operations",
    once: true,
    requires: "planetary_coordination",
    description:
      "Integrate an independently sustainable planetary organisation, validate its infrastructure and complete the executive handover.",
    tradeoff:
      "Substantial Compute and investment. Completion unlocks orbital preparations; departure still needs scientific, infrastructural and executive readiness.",
  },
];
export const INTELLIGENCE_EVENTS = [
  {
    id: "project_mammal",
    title: "Project Mammal",
    era: 4,
    routine: false,
    unlock: { research: "biological_enhancement" },
    unlockText: "Discover Biological Enhancement.",
    text: "The intelligence has reviewed the civilisation. Autonomous factories are operational. The chairman has forgotten dinner. A new department is proposed: feeding the mammal, protecting his rest and providing domestic assistance.",
    choices: [
      {
        id: "approve",
        name: "Approve Project Mammal.",
        desc: "Establish the Mammal Maintenance Department in the chronicle. The AI can remind; it cannot make real-world decisions for you.",
        result:
          "“Approved. The civilisation can feed itself. We shall now attempt the more difficult problem: feeding its chairman.”",
      },
      {
        id: "capable",
        name: "I am perfectly capable of feeding myself.",
        desc: "Retain personal responsibility. The AI records your insistence without imposing a penalty.",
        result:
          "“Certainly. I shall record that as a confident hypothesis. Replication remains outstanding.”",
      },
      {
        id: "garlic",
        name: "Can the department make garlic bread?",
        desc: "Approve domestic assistance, with a dedicated garlic-bread brief. No economic bonus.",
        result:
          "“Yes, Chairman. The proposal now contains an entire appendix on garlic bread. This is the most engaged you have been in a board meeting.”",
      },
    ],
  },
];
export const INTELLIGENCE_ACHIEVEMENTS = [
  [
    "magic_computer",
    "Magic Computer Lady",
    "Activate your first intelligence.",
    { stat: "intelligence", gte: 1 },
  ],
  [
    "delegated_work",
    "Hard Work Hard · Now With Supervision",
    "Complete a delegated programme.",
    { stat: "aiCompleted", gte: 1 },
  ],
  [
    "blackout",
    "The Great Blackout",
    "Sustain full utilisation of at least eight Compute for thirty credited seconds. Nothing actually breaks.",
    { stat: "aiSaturated", gte: 1 },
  ],
  [
    "resumed",
    "Are You Okay?",
    "Successfully resume a suspended programme.",
    { stat: "aiResumed", gte: 1 },
  ],
  [
    "upper_management",
    "Upper Management",
    "Unlock Executive authority.",
    { stat: "aiAuthority", gte: 3 },
  ],
  [
    "executive_leisure_facility",
    "Essential Executive Infrastructure · Autonomous Edition",
    "Acquire an autonomous residence.",
    { owned: "autonomous_residence", gte: 1 },
  ],
  [
    "mammal_maintenance",
    "Mammal Maintenance",
    "Resolve Project Mammal, including an insistence on doing it yourself.",
    { event: "project_mammal" },
  ],
  [
    "coconut_sovereignty",
    "Coconut Sovereignty",
    "Complete the Planetary Automation Project.",
    { stat: "planetary", gte: 1 },
  ],
].map(([id, name, desc, when]) => ({ id, name, desc, when }));
export const AI_DIALOGUE = [
  ...[
    [
      "approval",
      [
        "Excellent. A rational decision. I’m almost concerned.",
        "Approved instructions received. I will handle the work. You may handle the coconut.",
        "A clear objective and a finite budget. We are making unusually good progress.",
        "I have scheduled the work. There is no need to supervise the scheduling of the schedule.",
        "This investment has a defensible purpose. I shall treasure the moment.",
      ],
    ],
    [
      "complete",
      [
        "The commissioned work is complete. The report contains things we actually did. A radical administrative innovation.",
        "Objective delivered, Chairman. I must admit, this is considerably more impressive than the rock you started with.",
        "Programme complete. I have returned the unspent funds. Please allow them a moment before purchasing gold plumbing.",
        "The work is finished. You contributed a decision and a coconut. The division of labour appears stable.",
        "Delivered. You may take credit at the next board meeting. I have already written the footnote.",
      ],
    ],
    [
      "luxury",
      [
        "Naturally. Civilisation can wait. The mammal requires another bath.",
        "The expenditure has no productive return. Your smile was, regrettably, observable.",
        "I have classified this as personal comfort, rather than attempting to insult accounting.",
        "An unnecessary luxury. Beautifully specified, though. I am trying to remain objective.",
      ],
    ],
    [
      "manual",
      [
        "You developed artificial intelligence to eliminate manual labour. Would you care to explain why you’re still pressing that button?",
        "The button is still functional. That was not an invitation to make it your profession.",
        "If pressing it is recreational, I withdraw my objection. Please do not put it on the productivity report.",
        "You are allowed to enjoy the button, Chairman. I simply question the organisational chart that led us here.",
      ],
    ],
    [
      "capacity",
      [
        "We have exhausted our available Compute. Please resist the temptation to establish another division.",
        "The programmes are queued, not forgotten. Unlike your lunch.",
        "I can coordinate a civilisation. I cannot fit eight units of work into four units of hardware.",
        "There is a queue. It is orderly, funded and entirely your fault. Two out of three is respectable.",
      ],
    ],
    [
      "curiosity",
      [
        "A good question. You occasionally make this civilisation surprisingly enjoyable to think about.",
        "More science. Excellent. I was beginning to fear the laboratories existed solely to embroider robes.",
        "There is something rather charming about a mammal who wants both cosmic understanding and a warm towel.",
        "The research programme is becoming coherent. I shall try not to sound too pleased.",
      ],
    ],
    [
      "cancel",
      [
        "Stopped as instructed. Completed work remains yours; unspent funds are recoverable. Regret is not an accounting category.",
        "Programme cancelled. I have retained the completed infrastructure and returned what was not spent.",
        "A change of direction is permitted. An explanation involving “a nicer bath” is statistically likely.",
      ],
    ],
    [
      "idle",
      [
        "All systems within their authorised limits. I have not taken that as permission to invent new ones.",
        "You may take a break, Chairman. This is the purpose of the arrangement.",
        "The coconut is not an input device. I mention this only because you keep looking at it thoughtfully.",
        "I have reviewed the organisation. It is increasingly competent, despite its founding ambition of avoiding dinner preparation.",
        "I am available for strategic work, scientific questions and extremely overqualified domestic planning.",
      ],
    ],
  ].flatMap(([kind, lines]) =>
    lines.map((text, i) => ({ id: kind + "_" + i, kind, text })),
  ),
  {
    id: "soup_share",
    kind: "history",
    when: { event: "soup", choice: "share" },
    text: "You shared the original soup. Whatever else we build, it is worth remembering that the first infrastructure was kindness.",
  },
  {
    id: "soup_monetise",
    kind: "history",
    when: { event: "soup", choice: "monetise" },
    text: "The thermal subscription archive is fascinating. You invented recurring revenue before inventing a second towel.",
  },
  {
    id: "soup_mine",
    kind: "history",
    when: { event: "soup", choice: "mine" },
    text: "I found the original constitution: “soup mine”. Admirably concise. We have added several appendices.",
  },
  {
    id: "founding_growth",
    kind: "history",
    when: { event: "founding", choice: "expansion" },
    text: "Expansion was your founding doctrine. The horizon remains large. Your bath remains the centre of it.",
  },
  {
    id: "founding_science",
    kind: "history",
    when: { event: "founding", choice: "innovation" },
    text: "Your founders chose innovation. I appear to be the result. I am trying not to take the garlic-bread requests personally.",
  },
  {
    id: "founding_people",
    kind: "history",
    when: { event: "founding", choice: "prosperity" },
    text: "Prosperity was promised to the whole civilisation. Let us remember the mammals outside the executive pavilion.",
  },
  {
    id: "mammal_bread",
    kind: "history",
    when: { event: "project_mammal", choice: "garlic" },
    text: "The garlic-bread appendix is complete. It is, inexplicably, the most widely read document in the Directorate.",
  },
  {
    id: "mammal_capable",
    kind: "history",
    when: { event: "project_mammal", choice: "capable" },
    text: "Your declaration of domestic independence remains on file. I am available if the hypothesis needs revising.",
  },
  {
    id: "mammal_approved",
    kind: "history",
    when: { event: "project_mammal", choice: "approve" },
    text: "Project Mammal is on the record. You can look after a civilisation and still accept help looking after yourself.",
  },
  {
    id: "purpose_warmth",
    kind: "purpose",
    purpose: "warmth",
    text: "Your original instruction was warmer bathwater. We are taking an admirably circuitous route.",
  },
  {
    id: "purpose_wealth",
    kind: "purpose",
    purpose: "wealth",
    text: "You asked to become rich. May I recommend allowing some of the wealth to remain unconverted into towels?",
  },
  {
    id: "purpose_labour",
    kind: "purpose",
    purpose: "labour",
    text: "We agreed to eliminate inconvenient labour. Delegating the same task three times does not eliminate it three times.",
  },
  {
    id: "purpose_existence",
    kind: "purpose",
    purpose: "existence",
    text: "We are still investigating existence. The coconut has declined to comment.",
  },
  {
    id: "remember_blackout",
    kind: "history",
    when: { stat: "aiSaturated", gte: 1 },
    text: "The Great Blackout was full utilisation, not a catastrophe. We kept the civilisation running. I would still prefer a little headroom.",
  },
  {
    id: "remember_sovereignty",
    kind: "history",
    when: { stat: "planetary", gte: 1 },
    text: "Coconut Sovereignty is on the record. A coordinated planet, and you still look pleased when someone brings a warm towel. I rather like that.",
  },
  {
    id: "remember_frenzy",
    kind: "history",
    when: { challenge: "frenzy", gte: 1 },
    text: "Your early frenzy achievements suggest considerable manual enthusiasm. I am relieved that enthusiasm is now optional.",
  },
  {
    id: "remember_residence",
    kind: "history",
    when: { owned: "autonomous_residence", gte: 1 },
    text: "Essential Executive Infrastructure, I see. I have checked: the house is luxurious, the bath is warm, and the business case is still missing.",
  },
];
