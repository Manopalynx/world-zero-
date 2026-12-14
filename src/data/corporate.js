export const CORPORATE = {
  departments: [
    {
      id: "operations",
      name: "Operations",
      icon: "tool",
      policy: "build",
      baseCost: 250000,
      benefit:
        "Resource production +4% per level; levels 2–3 reduce construction prices by 5% each.",
      path: [
        "Establish investment management",
        "Efficient purchasing · 5% construction discount",
        "Advanced operations · 10% construction discount",
      ],
    },
    {
      id: "research",
      name: "Research & Development",
      icon: "research",
      policy: "research",
      baseCost: 350000,
      benefit:
        "Independent knowledge +15% per level. Level 2 unlocks research priorities.",
      path: [
        "Establish a knowledge department",
        "Configurable research priorities",
        "Advanced knowledge coordination",
      ],
    },
    {
      id: "commerce",
      name: "Commerce",
      icon: "resource",
      policy: "events",
      baseCost: 300000,
      benefit:
        "Resource production +3% per level. Develop investment proposals and routine economic policy.",
      path: [
        "Establish economic administration",
        "Strategic investment opportunities",
        "Advanced executive opportunities",
      ],
    },
  ],
  proposalInterval: 180,
  deferSeconds: 300,
  residence: [
    {
      cost: 3000000,
      autonomy: 50,
      name: "Executive waterside residence",
    },
    {
      cost: 9000000,
      autonomy: 75,
      name: "The Coconut Pavilion",
    },
  ],
  proposals: [
    {
      id: "throughput",
      department: "operations",
      group: "operations",
      level: 1,
      cost: 1000000,
      name: "Maximum throughput",
      benefit: "Automated manufacturing +40%.",
      tradeoff: "Independent knowledge −15%. More dinner; fewer questions.",
      effects: [
        {
          stat: "production",
          buildings: ["automated_factory"],
          multiply: 1.4,
        },
        {
          stat: "knowledge",
          multiply: 0.85,
        },
      ],
    },
    {
      id: "precision",
      department: "operations",
      group: "operations",
      level: 1,
      cost: 1000000,
      name: "Precision over volume",
      benefit: "Independent knowledge +25%.",
      tradeoff:
        "Automated manufacturing −15%. Fewer biscuits, more accurate biscuits.",
      effects: [
        {
          stat: "knowledge",
          multiply: 1.25,
        },
        {
          stat: "production",
          buildings: ["automated_factory"],
          multiply: 0.85,
        },
      ],
    },
    {
      id: "central_lab",
      department: "research",
      group: "research",
      level: 1,
      cost: 1300000,
      name: "Centralise the laboratories",
      benefit: "Independent knowledge +50%.",
      tradeoff:
        "Corporate resource buildings −15%. Researchers commandeer the delivery vans.",
      effects: [
        {
          stat: "knowledge",
          multiply: 1.5,
        },
        {
          stat: "production",
          buildings: [
            "chalk_hq",
            "automated_factory",
            "communications",
            "robotics_lab",
          ],
          multiply: 0.85,
        },
      ],
    },
    {
      id: "open_learning",
      department: "research",
      group: "research",
      level: 1,
      cost: 1300000,
      name: "Teach the wider civilisation",
      benefit: "Foragers, farms and settlements +35%.",
      tradeoff: "Independent knowledge −20%. The researchers are out teaching.",
      effects: [
        {
          stat: "production",
          buildings: ["forager", "farm", "village"],
          multiply: 1.35,
        },
        {
          stat: "knowledge",
          multiply: 0.8,
        },
      ],
    },
    {
      id: "licensing",
      department: "commerce",
      group: "commerce",
      level: 1,
      cost: 1100000,
      name: "License everything",
      benefit: "All passive resource output +15%.",
      tradeoff: "Loyalty −10. The towels now have terms and conditions.",
      effects: [
        {
          stat: "production",
          multiply: 1.15,
        },
        {
          stat: "loyalty",
          add: -10,
        },
      ],
    },
    {
      id: "dividend",
      department: "commerce",
      group: "commerce",
      level: 1,
      cost: 1100000,
      name: "A civilisation dividend",
      benefit: "+10 loyalty; community buildings +35%.",
      tradeoff:
        "Corporate resource buildings −10%. The bath budget survives the vote.",
      effects: [
        {
          stat: "loyalty",
          add: 10,
        },
        {
          stat: "production",
          buildings: ["forager", "farm", "village"],
          multiply: 1.35,
        },
        {
          stat: "production",
          buildings: [
            "chalk_hq",
            "automated_factory",
            "communications",
            "robotics_lab",
          ],
          multiply: 0.9,
        },
      ],
    },
    {
      id: "infrastructure",
      department: "operations",
      group: "doctrine",
      level: 2,
      cost: 1800000,
      name: "Infrastructure before intelligence",
      when: {
        event: "founding",
        choice: "expansion",
      },
      benefit: "Automated manufacturing +30%.",
      tradeoff:
        "Independent knowledge −10%. Some roads lead exclusively to the bath.",
      effects: [
        {
          stat: "production",
          buildings: ["automated_factory"],
          multiply: 1.3,
        },
        {
          stat: "knowledge",
          multiply: 0.9,
        },
      ],
    },
    {
      id: "blue_sky",
      department: "research",
      group: "doctrine",
      level: 2,
      cost: 1800000,
      name: "A very blue-sky laboratory",
      when: {
        event: "founding",
        choice: "innovation",
      },
      benefit: "Independent knowledge +40%.",
      tradeoff:
        "All resource production −5%. Horizon scanning takes electricity.",
      effects: [
        {
          stat: "knowledge",
          multiply: 1.4,
        },
        {
          stat: "production",
          multiply: 0.95,
        },
      ],
    },
    {
      id: "public_comfort",
      department: "commerce",
      group: "doctrine",
      level: 2,
      cost: 1800000,
      name: "Public comfort programme",
      when: {
        event: "founding",
        choice: "prosperity",
      },
      benefit: "+5 loyalty; community output +40%.",
      tradeoff:
        "Corporate resource buildings −10%. The public also has heating now.",
      effects: [
        {
          stat: "loyalty",
          add: 5,
        },
        {
          stat: "production",
          buildings: ["forager", "farm", "village"],
          multiply: 1.4,
        },
        {
          stat: "production",
          buildings: [
            "chalk_hq",
            "automated_factory",
            "communications",
            "robotics_lab",
          ],
          multiply: 0.9,
        },
      ],
    },
    {
      id: "public_spring",
      department: "commerce",
      group: "soup_legacy",
      level: 2,
      cost: 800000,
      name: "The spring becomes a public canteen",
      when: {
        event: "soup",
        choice: "share",
      },
      benefit: "Community output +25%.",
      tradeoff:
        "Corporate resource output −5%. The shared soup promise is being honoured.",
      effects: [
        {
          stat: "production",
          buildings: ["forager", "farm", "village"],
          multiply: 1.25,
        },
        {
          stat: "production",
          buildings: [
            "chalk_hq",
            "automated_factory",
            "communications",
            "robotics_lab",
          ],
          multiply: 0.95,
        },
      ],
    },
    {
      id: "thermal_rights",
      department: "commerce",
      group: "soup_legacy",
      level: 2,
      cost: 800000,
      name: "Expand the thermal licence",
      when: {
        event: "soup",
        choice: "monetise",
      },
      benefit: "Corporate resource output +20%.",
      tradeoff:
        "Loyalty −5. Existing soup subscribers are reading the small print.",
      effects: [
        {
          stat: "production",
          buildings: [
            "chalk_hq",
            "automated_factory",
            "communications",
            "robotics_lab",
          ],
          multiply: 1.2,
        },
        {
          stat: "loyalty",
          add: -5,
        },
      ],
    },
    {
      id: "private_research",
      department: "research",
      group: "soup_legacy",
      level: 2,
      cost: 800000,
      name: "Private thermal research",
      when: {
        all: [
          {
            event: "soup",
            choice: "mine",
          },
          {
            stat: "autonomy",
            gte: 60,
          },
        ],
      },
      benefit: "Independent knowledge +30%.",
      tradeoff:
        "All resource output −5%. Exclusivity has an infrastructure bill.",
      effects: [
        {
          stat: "knowledge",
          multiply: 1.3,
        },
        {
          stat: "production",
          multiply: 0.95,
        },
      ],
    },
  ],
};
