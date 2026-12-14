import {
  DECOR,
  CONVERSATIONS,
  EXPERIENCE_EVENTS,
  EXECUTIVE_DIALOGUE,
} from "./data/experience.js";
import {
  PURPOSES,
  AUTHORITIES,
  INTELLIGENCE_BUILDINGS,
  INTELLIGENCE_RESEARCH,
  INTELLIGENCE_EVENTS,
  INTELLIGENCE_ACHIEVEMENTS,
  PROGRAMMES,
  AI_DIALOGUE,
} from "./data/intelligence.js";
import {
  DISCIPLINES,
  COSMETICS,
  ACTIVITIES,
  PATTERNS,
} from "./data/discovery.js";
import { CORPORATE } from "./data/corporate.js";
import { ERAS } from "./data/eras.js";
import { BUILDINGS as BASE_BUILDINGS } from "./data/buildings.js";
import { RESEARCH as BASE_RESEARCH } from "./data/research.js";
import { EVENTS as BASE_EVENTS } from "./data/events.js";
import { ACHIEVEMENTS as BASE_ACHIEVEMENTS } from "./data/achievements.js";
import { LINES } from "./data/dialogue.js";
import {
  ECONOMY,
  CHALLENGES,
  POLICIES,
  PRIORITIES,
  PRESTIGE,
  WORLD,
} from "./data/config.js";
const BUILDINGS = [...BASE_BUILDINGS, ...INTELLIGENCE_BUILDINGS];
const RESEARCH = [...BASE_RESEARCH, ...INTELLIGENCE_RESEARCH];
const EVENTS = [...BASE_EVENTS, ...INTELLIGENCE_EVENTS, ...EXPERIENCE_EVENTS];
const ACHIEVEMENTS = [...BASE_ACHIEVEMENTS, ...INTELLIGENCE_ACHIEVEMENTS];
export {
  DISCIPLINES,
  COSMETICS,
  ACTIVITIES,
  PATTERNS,
  CORPORATE,
  ERAS,
  BUILDINGS,
  RESEARCH,
  EVENTS,
  ACHIEVEMENTS,
  LINES,
  ECONOMY,
  CHALLENGES,
  POLICIES,
  PRIORITIES,
  PRESTIGE,
  WORLD,
};
export const CATALOG = {
  revision: 5,
  eras: ERAS,
  buildings: BUILDINGS,
  research: RESEARCH,
  events: EVENTS,
  achievements: ACHIEVEMENTS,
  challenges: CHALLENGES,
  policies: POLICIES,
  priorities: PRIORITIES,
  prestige: PRESTIGE,
  economy: ECONOMY,
  corporate: CORPORATE,
  disciplines: DISCIPLINES,
  cosmetics: COSMETICS,
  activities: ACTIVITIES,
  patterns: PATTERNS,
  intelligence: {
    purposes: PURPOSES,
    authorities: AUTHORITIES,
    programmes: PROGRAMMES,
    dialogue: [...AI_DIALOGUE, ...EXECUTIVE_DIALOGUE],
  },
  experience: { decor: DECOR, conversations: CONVERSATIONS },
  world: WORLD,
};
