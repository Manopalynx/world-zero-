export const ACHIEVEMENTS = [
  {
    id: "first",
    name: "A finger on the future",
    desc: "Gather your first resource.",
    when: {
      stat: "taps",
      gte: 1,
    },
  },
  {
    id: "fire",
    name: "Prometheus, but lazier",
    desc: "Build a controlled fire.",
    when: {
      owned: "fire",
      gte: 1,
    },
  },
  {
    id: "taps",
    name: "Manual labour is a phase",
    desc: "Gather 100 times.",
    when: {
      stat: "taps",
      gte: 100,
    },
  },
  {
    id: "bath",
    name: "Priorities in order",
    desc: "Acquire a sacred soup spring.",
    when: {
      owned: "bath",
      gte: 1,
    },
  },
  {
    id: "agriculture",
    name: "The floor works for me",
    desc: "Reach the Agricultural Revolution.",
    when: {
      stat: "total",
      gte: 1500,
    },
  },
  {
    id: "decision",
    name: "A matter of soup",
    desc: "Resolve the Great Soup Dispute.",
    when: {
      event: "soup",
    },
  },
  {
    id: "frenzy",
    name: "Briefly motivated",
    desc: "Complete a mammal frenzy.",
    when: {
      challenge: "frenzy",
      gte: 1,
    },
  },
  {
    id: "automation",
    name: "Out of office. Forever.",
    desc: "Enable automatic construction.",
    when: {
      policy: "build",
    },
  },
  {
    id: "industry",
    name: "The bath needs electricity",
    desc: "Reach the Industrial era.",
    when: {
      stat: "total",
      gte: 25000,
    },
  },
  {
    id: "empire",
    name: "A modest little empire",
    desc: "Own 50 buildings.",
    when: {
      stat: "buildingCount",
      gte: 50,
    },
  },
  {
    id: "executive",
    name: "Executive Material",
    desc: "Establish your first department.",
    when: {
      stat: "departmentCount",
      gte: 1,
    },
  },
  {
    id: "management",
    name: "Management Manages Management",
    desc: "Develop all three departments to level 2.",
    when: {
      all: [
        {
          department: "operations",
          gte: 2,
        },
        {
          department: "research",
          gte: 2,
        },
        {
          department: "commerce",
          gte: 2,
        },
      ],
    },
  },
  {
    id: "residence",
    name: "Essential Executive Infrastructure",
    desc: "Upgrade the chairman’s residence.",
    when: {
      stat: "residence",
      gte: 1,
    },
  },
  {
    id: "hard_work",
    name: "Hard Work Hard",
    desc: "Reach 60% active autonomy.",
    when: {
      stat: "autonomy",
      gte: 60,
    },
  },
  {
    id: "coconut",
    name: "Coconut Economics",
    desc: "Reach 90% active autonomy with advanced robotic delegation.",
    when: {
      all: [
        {
          stat: "autonomy",
          gte: 90,
        },
        {
          research: "robotic_delegation",
        },
      ],
    },
  },
];
