import { available } from "./progression.js";
import { earn, rate } from "./economy.js";
export function expireChallenge(s, now) {
  if (s.activeChallenge && now >= s.activeChallenge.endsAt) {
    s.activeChallenge = null;
    return true;
  }
  return false;
}
export const cooldown = (s, id, now, c) =>
  s.challenges[id]?.lastStarted == null
    ? 0
    : Math.max(
        0,
        (c.challenges.find((x) => x.id === id)?.cooldownSeconds || 0) * 1000 -
          (now - (s.challenges[id]?.lastStarted || 0)),
      );
export function startChallenge(s, id, now, c) {
  expireChallenge(s, now);
  const def = c.challenges.find((x) => x.id === id);
  if (s.activeChallenge || !available(s, def, c) || cooldown(s, id, now, c) > 0)
    return false;
  s.challenges[id] = { ...s.challenges[id], lastStarted: now };
  s.activeChallenge = {
    id,
    progress: 0,
    endsAt: now + def.durationSeconds * 1000,
  };
  return true;
}
export function challengeAction(s, kind, now, c) {
  if (expireChallenge(s, now) || !s.activeChallenge) return null;
  const def = c.challenges.find((x) => x.id === s.activeChallenge.id);
  if (def.kind !== kind) return null;
  s.activeChallenge.progress++;
  if (s.activeChallenge.progress < def.target) return null;
  const reward = Math.max(
    def.reward.minimum,
    rate(s, c) * def.reward.productionSeconds,
  );
  earn(s, reward, c);
  s.challenges[def.id].completed = Math.min(
    Number.MAX_SAFE_INTEGER,
    s.challenges[def.id].completed + 1,
  );
  s.activeChallenge = null;
  return { id: def.id, reward };
}
