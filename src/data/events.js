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
];
