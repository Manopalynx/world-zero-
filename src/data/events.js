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
];
