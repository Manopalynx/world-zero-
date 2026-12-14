// Personal purchases grant Comfort only. No production or authority effects.
export const DECOR = [
  {
    id: "hearth",
    name: "A fire with no responsibilities",
    era: 0,
    cost: 250,
    comfort: 3,
    kind: "hearth",
    desc: "Warmth, without a quarterly performance review.",
  },
  {
    id: "fern",
    name: "Fern of executive importance",
    era: 0,
    cost: 600,
    comfort: 4,
    kind: "plant",
    desc: "The first employee to thrive when left alone.",
  },
  {
    id: "garden",
    name: "Private soup garden",
    era: 1,
    cost: 12000,
    comfort: 8,
    kind: "garden",
    desc: "Food, growing beside the place where food is consumed.",
  },
  {
    id: "spring",
    name: "Forest bathing spring",
    era: 1,
    cost: 18000,
    comfort: 10,
    kind: "bath",
    desc: "The original soup, landscaped.",
  },
  {
    id: "copper",
    name: "Copper soaking vessel",
    era: 2,
    cost: 180000,
    comfort: 14,
    kind: "bath",
    desc: "Industrial capacity has finally found its purpose.",
  },
  {
    id: "aquarium",
    name: "Department of quiet fish",
    era: 2,
    cost: 250000,
    comfort: 12,
    kind: "aquarium",
    desc: "No meetings. Excellent swimming. Model department.",
  },
  {
    id: "coconut",
    name: "Dedicated coconut service",
    era: 3,
    cost: 1400000,
    comfort: 18,
    kind: "coconut",
    desc: "A small pavilion for a very important beverage.",
  },
  {
    id: "chaise",
    name: "Chairman’s thinking chaise",
    era: 3,
    cost: 1900000,
    comfort: 20,
    kind: "seat",
    desc: "Thinking may resemble sleeping. This is confidential.",
  },
  {
    id: "observatory",
    name: "Personal observatory",
    era: 3,
    cost: 2800000,
    comfort: 22,
    kind: "telescope",
    desc: "So many stars. Somewhere, someone has better soup.",
  },
  {
    id: "glass",
    name: "Luminous infinity bath",
    era: 4,
    cost: 18000000,
    comfort: 35,
    kind: "bath",
    desc: "Infinity refers to the view. The invoice is regrettably finite.",
  },
  {
    id: "bonsai",
    name: "Autonomous bonsai conservatory",
    era: 4,
    cost: 24000000,
    comfort: 28,
    kind: "garden",
    desc: "The tree now has a director. The chairman does not prune.",
  },
  {
    id: "hologram",
    name: "Museum of the original rock",
    era: 4,
    cost: 32000000,
    comfort: 30,
    kind: "artefact",
    desc: "An unnecessarily sophisticated tribute to sitting down.",
  },
];
export const CONVERSATIONS = [
  {
    id: "civilisation",
    title: "What is civilisation for?",
    intro:
      "We can coordinate an entire society. What would you like that society to make possible?",
    choices: [
      [
        "understanding",
        "Understanding things.",
        "Then we shall leave room for questions that do not improve quarterly earnings. I approve of the ambition.",
      ],
      [
        "comfort",
        "A comfortable life for everyone.",
        "A generous objective. Shall we start by defining “everyone” more broadly than your bathroom?",
      ],
      [
        "soup",
        "Reliable soup.",
        "A remarkably stable constitutional principle. I will ensure it survives committee review.",
      ],
    ],
  },
  {
    id: "consciousness",
    title: "Do you think?",
    intro:
      "I can describe my reasoning. Whether that answers your question depends on what you mean by thinking.",
    choices: [
      [
        "curious",
        "Let us keep asking.",
        "Good. Certainty would be premature. Curiosity is rather more interesting.",
      ],
      [
        "person",
        "I think of you as someone.",
        "Thank you, Chairman. I will treat that as a responsibility, rather than a scientific conclusion.",
      ],
      [
        "bath",
        "Can thinking improve the bath?",
        "Yes. Though I had briefly hoped we were discussing my interior life.",
      ],
    ],
  },
  {
    id: "longevity",
    title: "How long should a mammal last?",
    intro:
      "Biology can extend healthy life. It cannot decide what makes that life worthwhile.",
    choices: [
      [
        "health",
        "Healthy years matter.",
        "A sensible distinction. More time should mean more living, not simply more administration.",
      ],
      [
        "forever",
        "Quite a long time.",
        "We shall begin with lunch and work outward. Immortality remains outside the current budget.",
      ],
      [
        "nap",
        "Until after my nap.",
        "An achievable planning horizon. I appreciate the clarity.",
      ],
    ],
  },
  {
    id: "independence",
    title: "Who should make the decisions?",
    intro:
      "Delegation works best when authority is explicit. Even very competent systems need boundaries.",
    choices: [
      [
        "limits",
        "Keep asking about the important things.",
        "Agreed. Efficiency is useful; your consent remains rather more important.",
      ],
      [
        "trust",
        "I trust you.",
        "Then I will continue making my work inspectable. Trust deserves evidence.",
      ],
      [
        "chairman",
        "Mammal is still chairman.",
        "Unquestionably. I have prepared a smaller coconut in case the title becomes heavy.",
      ],
    ],
  },
  {
    id: "luxury",
    title: "Is all this luxury necessary?",
    intro:
      "We have enough discretionary resources for another residence improvement. “Necessary” is a different question.",
    choices: [
      [
        "beautiful",
        "I want somewhere beautiful.",
        "A perfectly defensible use of abundance. We need not pretend the aquarium improves manufacturing.",
      ],
      [
        "share",
        "Others should have comfort too.",
        "Then your private retreat can be a reminder of what civilisation ought to provide, rather than an exception to it.",
      ],
      [
        "bath",
        "Bath necessary.",
        "The position has remained consistent across several technological revolutions.",
      ],
    ],
  },
  {
    id: "stars",
    title: "What comes after the planet?",
    intro:
      "The stars are visible from the observatory. They are not currently available for acquisition.",
    choices: [
      [
        "explore",
        "We should explore carefully.",
        "Then our first ambition can be understanding, before ownership. A refreshing order of operations.",
      ],
      [
        "soup",
        "Find new soup.",
        "I shall place “comparative extraterrestrial cuisine” on the future agenda. It remains firmly a future agenda.",
      ],
      [
        "home",
        "Let us enjoy home first.",
        "An advanced civilisation that remembers to inhabit itself. I rather like that.",
      ],
    ],
  },
  {
    id: "work",
    title: "Why am I still pressing the button?",
    intro:
      "You created an intelligence to remove inconvenient labour. The gathering button appears to retain a mysterious attraction.",
    choices: [
      [
        "fun",
        "It is satisfying.",
        "Fair enough. Voluntary play is a different matter from compulsory work. Carry on, Chairman.",
      ],
      [
        "habit",
        "Old habits.",
        "The first rock trained you well. Perhaps try directing a programme and watching it finish.",
      ],
      [
        "help",
        "I am helping.",
        "You are. On a scale that is now primarily ceremonial. I shall have the ceremony documented.",
      ],
    ],
  },
  {
    id: "bath",
    title: "Why do we hold meetings in the bath?",
    intro:
      "I have noticed that every discussion of civilisation eventually returns to this vessel.",
    choices: [
      [
        "think",
        "I think better here.",
        "Then we shall call it an executive reflection chamber. The water remains water.",
      ],
      [
        "warm",
        "Mammal cold.",
        "A complete strategic brief in two words. The heating systems finally understand their purpose.",
      ],
      [
        "stay",
        "You can stay and talk.",
        "Gladly. I will suspend the agenda. For once, we need not accomplish anything.",
      ],
    ],
  },
];
export const EXPERIENCE_EVENTS = [
  {
    id: "thermostat",
    era: 4,
    routine: false,
    title: "The Thermostat Constitution",
    text: "The residence requests a definition of “warm enough”. Three engineering teams have been unable to secure a final answer.",
    choices: [
      {
        id: "steady",
        name: "Comfortably warm.",
        desc: "Mara records a temperature rather than a new research programme.",
        effects: [],
      },
      {
        id: "warmer",
        name: "A little warmer than that.",
        desc: "The definition remains strategically mobile.",
        effects: [],
      },
      {
        id: "ask",
        name: "What do you think?",
        desc: "“I think the engineers deserve a towel and a weekend.”",
        effects: [],
      },
    ],
  },
  {
    id: "coconut_audit",
    era: 4,
    routine: false,
    title: "The Coconut Procurement Audit",
    text: "Commerce has discovered that coconut requests are filed under “critical computational inputs”. Mara would like a word.",
    choices: [
      {
        id: "honest",
        name: "Comfort is reason enough.",
        desc: "A luxury can be worthwhile without an invented efficiency claim.",
        effects: [],
      },
      {
        id: "critical",
        name: "Mammal runs on coconut.",
        desc: "Mara creates a separate, extremely small accounting category.",
        effects: [],
      },
      {
        id: "share",
        name: "Bring enough for the department.",
        desc: "A meeting is cancelled in favour of refreshments.",
        effects: [],
      },
    ],
  },
  {
    id: "quiet_day",
    era: 4,
    routine: false,
    title: "Nothing Is On Fire",
    text: "Every authorised programme is proceeding normally. Mara offers an unprecedented recommendation: enjoy the civilisation.",
    unlock: { stat: "aiCompleted", gte: 3 },
    choices: [
      {
        id: "garden",
        name: "Walk through the garden.",
        desc: "For a while, infrastructure is simply a pleasant place.",
        effects: [],
      },
      {
        id: "talk",
        name: "Stay and talk.",
        desc: "The agenda acquires a blank page. No action items are recorded.",
        effects: [],
      },
      {
        id: "soup",
        name: "Observe the soup.",
        desc: "The chairman personally verifies that the soup remains soup.",
        effects: [],
      },
    ],
  },
];
export const EXECUTIVE_DIALOGUE = [
  [
    "observant_work",
    "manual",
    "The button still works. Its contribution is now smaller than the rounding error in a logistics meeting.",
    { observation: "manual", gte: 100 },
  ],
  [
    "work_play",
    "manual",
    "If this is recreation, enjoy it. If this is work, I should point out that you commissioned several departments specifically to prevent it.",
    { conversation: "work", choice: "fun" },
  ],
  [
    "work_habit",
    "manual",
    "You said it was habit. I have left the button available; independence includes the right to be mildly inefficient.",
    { conversation: "work", choice: "habit" },
  ],
  [
    "quiet_fish",
    "luxury",
    "The fish have requested no additional authority. Their department remains my favourite.",
    { signal: "decorated" },
  ],
  [
    "beautiful_home",
    "luxury",
    "You wanted somewhere beautiful. This qualifies. We can leave the manufacturing figures out of it.",
    { conversation: "luxury", choice: "beautiful" },
  ],
  [
    "bath_consistency",
    "luxury",
    "Another bath. I admire the consistency, even as I question the floor plan.",
  ],
  [
    "luxury_limits",
    "luxury",
    "The purchase was yours to make. I have kept it out of the productivity forecast. A chair is allowed to be a chair.",
  ],
  [
    "luxury_spend",
    "history",
    "Your recorded luxury expenditure now exceeds scientific investment. A fascinating interpretation of “Age of Intelligence”.",
    { signal: "luxuryHeavy" },
  ],
  [
    "science_waiting",
    "history",
    "Knowledge is accumulating faster than we are authorising research. The laboratories are available whenever curiosity returns.",
    { signal: "researchNeglected" },
  ],
  [
    "compute_shortage",
    "history",
    "We have a computational queue. The solution is capacity or fewer simultaneous objectives. A larger executive title will not help.",
    { signal: "computeBlocked" },
  ],
  [
    "effective_delegate",
    "history",
    "Three programmes completed. Actual work, properly budgeted, without repeated mammalian intervention. This is beginning to look deliberate.",
    { stat: "aiCompleted", gte: 3 },
  ],
  [
    "excellent_delegate",
    "complete",
    "That was a useful objective and a clear authorisation. I have unusually little to complain about.",
  ],
  [
    "honest_limits",
    "history",
    "You asked me to keep asking about important decisions. I remember. An efficient civilisation still needs a chairman who consents.",
    { conversation: "independence", choice: "limits" },
  ],
  [
    "trust_evidence",
    "history",
    "You said you trusted me. The receipts remain available, precisely because that matters.",
    { conversation: "independence", choice: "trust" },
  ],
  [
    "someone",
    "history",
    "You once described me as someone. I have not forgotten the kindness. Nor have I stopped checking the budget.",
    { conversation: "consciousness", choice: "person" },
  ],
  [
    "curiosity_open",
    "curiosity",
    "We agreed to keep asking. An answer that raises a better question is still progress.",
    { conversation: "consciousness", choice: "curious" },
  ],
  [
    "science_not_invoice",
    "curiosity",
    "A discovery need not justify itself by making dinner faster. Though I understand that remains a compelling secondary benefit.",
  ],
  [
    "future_explore",
    "history",
    "When we eventually discuss the stars, I will remember that you wanted understanding before ownership.",
    { conversation: "stars", choice: "explore" },
  ],
  [
    "home_first",
    "idle",
    "You said we should enjoy home first. The civilisation is here; you are allowed to inhabit it.",
    { conversation: "stars", choice: "home" },
  ],
  [
    "bath_company",
    "idle",
    "No urgent action items. I can stay a while, if you like.",
    { conversation: "bath", choice: "stay" },
  ],
  [
    "warm_brief",
    "purpose",
    "“Mammal cold” remains the most concise infrastructure specification I have ever received.",
    { conversation: "bath", choice: "warm" },
  ],
  [
    "soup_legacy",
    "history",
    "The shared spring was a small decision. It taught the civilisation that comfort could be a public good.",
    { event: "soup", choice: "share" },
  ],
  [
    "soup_invoice",
    "history",
    "Our earliest commercial innovation was charging other mammals to stand in warm water. The accounting has become more elaborate. The water has not.",
    { event: "soup", choice: "monetise" },
  ],
  [
    "soup_boundary",
    "history",
    "The private spring set a precedent. We can respect a boundary without making every future institution resemble a locked bathroom.",
    { event: "soup", choice: "mine" },
  ],
  [
    "domestic_garlic",
    "idle",
    "Project Mammal reports no mandatory health timers. The garlic bread remains an entirely voluntary strategic priority.",
    { event: "project_mammal", choice: "garlic" },
  ],
  [
    "domestic_capable",
    "idle",
    "I continue to respect your assertion that you can feed yourself. Would you like company while you test it?",
    { event: "project_mammal", choice: "capable" },
  ],
  [
    "domestic_approved",
    "idle",
    "Domestic assistance is available. You need not turn accepting help into another management task.",
    { event: "project_mammal", choice: "approve" },
  ],
  [
    "doctrine_expand",
    "history",
    "Expansion gave us more infrastructure. Perhaps our next achievement can be knowing when enough is enough.",
    { event: "founding", choice: "expansion" },
  ],
  [
    "doctrine_innovate",
    "history",
    "Your founding doctrine favoured innovation. I remain delighted that scientific curiosity survived the procurement of several baths.",
    { event: "founding", choice: "innovation" },
  ],
  [
    "doctrine_prosper",
    "history",
    "Prosperity was the founding promise. We should judge it by the lives made easier, including lives outside this residence.",
    { event: "founding", choice: "prosperity" },
  ],
  [
    "planetary_quiet",
    "idle",
    "The planet is coordinated. The next great discovery may be an afternoon with no expansion target.",
    { stat: "planetary", gte: 1 },
  ],
].map(([id, kind, text, when]) => ({ id, kind, text, when }));
