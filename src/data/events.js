export const EVENTS = [
  {
    id: "soup",
    title: "The Great Soup Dispute",
    unlock: {
      stat: "total",
      gte: 400,
    },
    text: "Other mammals have discovered your private hot spring. Winter is coming, and they would quite like not to freeze. They request permission to use it.",
    choices: [
      {
        id: "share",
        name: "Share the soup",
        desc: "+20 loyalty. Foragers, farms and settlements produce 30% more.",
        result:
          "The spring belongs to everyone. A suspiciously warm civilisation begins.",
        effects: [
          {
            stat: "loyalty",
            add: 20,
          },
          {
            stat: "production",
            buildings: ["forager", "farm", "village"],
            multiply: 1.3,
          },
        ],
        tags: ["cooperative"],
      },
      {
        id: "monetise",
        name: "Monetise the soup",
        desc: "All passive production +25%. Loyalty −20.",
        result: "Thermal subscriptions are live. Towels sold separately.",
        effects: [
          {
            stat: "loyalty",
            add: -20,
          },
          {
            stat: "production",
            multiply: 1.25,
          },
        ],
        tags: ["efficient"],
      },
      {
        id: "mine",
        name: "Soup mine. 🗿",
        desc: "+4 resources per gather. Loyalty −10.",
        result:
          "The mammal erects a sign. It says “soup mine”. This is the constitution.",
        effects: [
          {
            stat: "loyalty",
            add: -10,
          },
          {
            stat: "click",
            add: 4,
          },
        ],
        tags: ["balanced"],
      },
    ],
    unlockText: "Unlocks at 400 lifetime resources.",
  },
  {
    id: "founding",
    title: "The founding of Chalk Industries",
    era: 3,
    routine: false,
    unlock: {
      owned: "chalk_hq",
      gte: 1,
    },
    unlockText:
      "Establish Chalk Industries Headquarters to convene the founding board.",
    text: "Managing workers has become work. The mammal is appalled. A company is incorporated to manage the people managing the work. Its first board meeting concerns the temperature of his bath. What should this organisation stand for?",
    choices: [
      {
        id: "expansion",
        name: "Expansion",
        desc: "Manufacturing facilities +25% output. Operations upgrades cost 15% less. Unlock infrastructure opportunities.",
        result: "Growth is the strategy. The bath is the destination.",
        effects: [
          {
            stat: "production",
            buildings: ["automated_factory"],
            multiply: 1.25,
          },
        ],
      },
      {
        id: "innovation",
        name: "Innovation",
        desc: "Independent knowledge +35%. R&D upgrades cost 15% less. Unlock scientific opportunities.",
        result:
          "The company will invent things until cooking dinner is no longer a problem.",
        effects: [
          {
            stat: "knowledge",
            multiply: 1.35,
          },
        ],
      },
      {
        id: "prosperity",
        name: "Prosperity",
        desc: "+15 loyalty; foragers, farms and settlements +20% output. Commerce upgrades cost 15% less. Unlock community opportunities.",
        result:
          "A comfortable civilisation is a productive civilisation. Everyone gets a towel.",
        effects: [
          {
            stat: "loyalty",
            add: 15,
          },
          {
            stat: "production",
            buildings: ["forager", "farm", "village"],
            multiply: 1.2,
          },
        ],
      },
    ],
  },
  {
    id: "experimental_breakthrough",
    title: "A result that survives checking",
    routine: false,
    era: 3,
    unlock: {
      research: "scientific_method",
    },
    unlockText: "Complete Scientific Method to review this breakthrough.",
    text: "The laboratories have reproduced a result twice. Management had budgeted for once. The researchers ask how to make this rare behaviour routine.",
    choices: [
      {
        id: "replication",
        name: "Fund careful replication",
        desc: "Project speed +8%. Independent knowledge −5%: time is spent checking the work.",
        result:
          "The laboratories begin checking results before putting them on the quarterly report.",
        effects: [
          {
            stat: "researchSpeed",
            multiply: 1.08,
          },
          {
            stat: "knowledge",
            multiply: 0.95,
          },
        ],
      },
      {
        id: "field_science",
        name: "Take the science into the field",
        desc: "Community production +8%. Independent knowledge −3% while researchers teach.",
        result:
          "The farms receive a field manual. It contains fewer diagrams of the chairman than expected.",
        effects: [
          {
            stat: "production",
            buildings: ["forager", "farm", "village"],
            multiply: 1.08,
          },
          {
            stat: "knowledge",
            multiply: 0.97,
          },
        ],
      },
    ],
  },
  {
    id: "instrumentation_breakthrough",
    title: "More signal. Less meeting.",
    routine: false,
    era: 3,
    unlock: {
      research: "information_theory",
    },
    unlockText: "Complete Information Theory to review this breakthrough.",
    text: "The researchers can now distinguish useful information from the communications department. They propose two ways to invest the discovery.",
    choices: [
      {
        id: "instruments",
        name: "Build finer instruments",
        desc: "One additional laboratory capacity unit. Independent knowledge −5% for instrument calibration.",
        result:
          "The laboratories get more precise instruments. The bath gets a thermometer with unnecessary decimal places.",
        capacity: 1,
        effects: [
          {
            stat: "knowledge",
            multiply: 0.95,
          },
        ],
      },
      {
        id: "archives",
        name: "Build a better scientific archive",
        desc: "Independent knowledge +8%. No additional laboratory capacity.",
        result:
          "The civilisation can finally find a document without establishing another department.",
        effects: [
          {
            stat: "knowledge",
            multiply: 1.08,
          },
        ],
      },
    ],
  },
];
