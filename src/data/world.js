export const WORLD = {
  landmarks: [
    {
      kind: "tent",
      x: 231,
      y: 253,
      when: {
        all: [
          {
            not: {
              owned: "village",
              gte: 1,
            },
          },
          {
            not: {
              owned: "chalk_hq",
              gte: 1,
            },
          },
        ],
      },
    },
    {
      kind: "campusRoad",
      x: 0,
      y: 0,
      when: {
        owned: "communications",
        gte: 1,
      },
    },
  ],
  emptyFire: {
    kind: "unlitFire",
    x: 315,
    y: 359,
    when: {
      not: {
        owned: "fire",
        gte: 1,
      },
    },
  },
};
