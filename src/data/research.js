export const RESEARCH = [
  {
    id: "tools",
    name: "A slightly better stick",
    cost: 5,
    era: 0,
    icon: "tool",
    desc: "+2 resources per gather. Technically an engineering degree.",
    effects: [
      {
        stat: "click",
        add: 2,
      },
    ],
  },
  {
    id: "embers",
    name: "Thermal common sense",
    cost: 15,
    era: 0,
    icon: "flame",
    desc: "Double the output of every controlled fire.",
    requires: "tools",
    effects: [
      {
        stat: "production",
        buildings: ["fire"],
        multiply: 2,
      },
    ],
  },
  {
    id: "crops",
    name: "Advanced floor management",
    cost: 45,
    era: 1,
    icon: "sprout",
    desc: "Farms and settlements produce 50% more.",
    requires: "tools",
    effects: [
      {
        stat: "production",
        buildings: ["farm", "village"],
        multiply: 1.5,
      },
    ],
  },
  {
    id: "delegation",
    name: "The art of delegation",
    cost: 80,
    era: 1,
    icon: "settings",
    desc: "Unlock the Control Centre and automatic building purchases.",
    requires: "crops",
  },
  {
    id: "steam",
    name: "Very energetic water",
    cost: 180,
    era: 2,
    icon: "factory",
    desc: "Factories and power grids produce 50% more.",
    requires: "crops",
    effects: [
      {
        stat: "production",
        buildings: ["factory", "grid"],
        multiply: 1.5,
      },
    ],
  },
  {
    id: "systems",
    name: "An unattended empire",
    cost: 300,
    era: 2,
    icon: "research",
    desc: "Unlock automatic research and routine story decisions.",
    requires: "delegation",
  },
];
