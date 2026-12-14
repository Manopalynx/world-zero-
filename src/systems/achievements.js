import { meets } from "./rules.js";
export function awards(s, c) {
  const gained = c.achievements.filter(
    (a) => !s.awards.includes(a.id) && meets(s, a.when, c),
  );
  s.awards.push(...gained.map((a) => a.id));
  return gained;
}
