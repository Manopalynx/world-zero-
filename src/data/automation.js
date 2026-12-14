export const POLICIES = [
  {
    id: "build",
    name: "Automatic construction",
    icon: "tool",
    description:
      "Purchase one building per second. Uses the priority set below.",
    requires: "delegation",
    action: "build",
  },
  {
    id: "research",
    name: "Prioritise research investment",
    icon: "research",
    description:
      "Research the next affordable discovery. Requires An unattended empire.",
    requires: "systems",
    action: "research",
  },
  {
    id: "events",
    name: "Delegate routine decisions",
    icon: "story",
    description:
      "Resolve routine decisions using your civilisation policy. Requires An unattended empire.",
    requires: "systems",
    action: "events",
  },
];
export const PRIORITIES = [
  {
    id: "balanced",
    name: "Comfort first · cheapest building / private soup",
    construction: "cheapest",
    choiceTag: "balanced",
  },
  {
    id: "efficient",
    name: "Corporate · best return / monetise soup",
    construction: "efficient",
    choiceTag: "efficient",
  },
  {
    id: "cooperative",
    name: "Cooperative · cheapest building / shared soup",
    construction: "cheapest",
    choiceTag: "cooperative",
  },
];
// Intentionally disabled until the design team supplies unlocks, rewards and upgrades.
