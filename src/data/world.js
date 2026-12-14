export const WORLD = {
  landmarks: [
    {
      kind: "tent",
      x: 231,
      y: 253,
      when: { not: { owned: "village", gte: 1 } },
    },
  ],
  emptyFire: {
    kind: "unlitFire",
    x: 315,
    y: 359,
    when: { not: { owned: "fire", gte: 1 } },
  },
};
