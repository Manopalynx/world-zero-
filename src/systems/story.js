import { available } from "./progression.js";
import { meets } from "./rules.js";
export const pendingEvents = (s, c) =>
  c.events.filter(
    (e) => !s.events[e.id] && available(s, e, c) && meets(s, e.unlock, c),
  );
export function choose(s, choiceId, eventId, c) {
  const event = pendingEvents(s, c).find((e) => e.id === eventId);
  if (!event?.choices.some((x) => x.id === choiceId)) return false;
  s.events[eventId] = choiceId;
  return true;
}
