import { meets } from "./rules.js";
export function eraIndex(s, c) {
  let current = 0;
  for (let i = 0; i < c.eras.length; i++) {
    const e = c.eras[i];
    if (e.future || !meets(s, e.unlock, c)) break;
    current = i;
  }
  return current;
}
export const available = (s, definition, c) =>
  !!definition &&
  (!("era" in definition) || eraIndex(s, c) >= definition.era) &&
  meets(s, definition.when, c);
