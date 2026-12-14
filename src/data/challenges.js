export const CHALLENGES = [
  {
    id: "frenzy",
    name: "Mammal frenzy",
    description:
      "Gather 20 times in 12 seconds. Earn 100 resources or 30 seconds of production, whichever is greater. Your normal progress is always safe.",
    kind: "gather",
    target: 20,
    durationSeconds: 12,
    cooldownSeconds: 60,
    reward: { minimum: 100, productionSeconds: 30 },
  },
];
