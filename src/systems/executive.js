import { spend } from "./statistics.js";
import { pendingEvents } from "./story.js";
import { meets } from "./rules.js";
import { autonomy } from "./organisation.js";
export function eligibleProposals(s, c) {
  const defs = c.corporate?.proposals || [];
  return defs.filter(
    (p) =>
      (s.corporate.departments[p.department]?.level || 0) >= p.level &&
      meets(s, p.when, c) &&
      !defs.some(
        (other) =>
          other.group === p.group &&
          s.corporate.proposals[other.id]?.status === "approved",
      ),
  );
}
export function executiveTick(s, seconds, c) {
  if (!s.owned.chalk_hq) return;
  const org = s.corporate;
  org.officeSeconds = Math.min(
    c.economy.cap,
    org.officeSeconds +
      Math.max(0, Math.min(60, Number.isFinite(seconds) ? seconds : 0)),
  );
  if (
    Object.values(org.proposals).some((p) => p.status === "pending") ||
    org.officeSeconds < org.nextProposalAt
  )
    return;
  const next = eligibleProposals(s, c).find(
    (p) =>
      !org.proposals[p.id] ||
      (org.proposals[p.id].status === "deferred" &&
        org.proposals[p.id].until <= org.officeSeconds),
  );
  if (next) {
    org.proposals[next.id] = { status: "pending", until: 0 };
    org.nextProposalAt = org.officeSeconds + c.corporate.proposalInterval;
  }
}
export function resolveProposal(s, id, action, c) {
  const p = c.corporate?.proposals.find((p) => p.id === id),
    record = s.corporate.proposals[id];
  if (
    !p ||
    !record ||
    !["pending", "deferred"].includes(record.status) ||
    !["approve", "decline", "defer"].includes(action)
  )
    return false;
  if (action === "approve") {
    if (!eligibleProposals(s, c).some((p) => p.id === id) || s.money < p.cost)
      return false;
    s.money -= p.cost;
    spend(s, "investments", p.cost);
    record.status = "approved";
    for (const other of c.corporate.proposals)
      if (
        other.id !== id &&
        other.group === p.group &&
        s.corporate.proposals[other.id]
      )
        s.corporate.proposals[other.id].status = "withdrawn";
  } else {
    record.status = action === "decline" ? "declined" : "deferred";
    record.until =
      action === "defer"
        ? s.corporate.officeSeconds + c.corporate.deferSeconds
        : 0;
  }
  return true;
}
export function residenceCost(s, c) {
  return c.corporate?.residence[s.corporate.residence]?.cost ?? Infinity;
}
export function upgradeResidence(s, c) {
  const def = c.corporate?.residence[s.corporate.residence];
  if (
    !s.owned.chalk_hq ||
    !def ||
    s.money < def.cost ||
    autonomy(s, c).active < def.autonomy
  )
    return false;
  s.money -= def.cost;
  spend(s, "luxury", def.cost);
  s.corporate.residence++;
  return true;
}
export function briefing(s, earnings, c) {
  return {
    ...earnings,
    commentary: s.ai.active
      ? earnings.seconds >= 7200
        ? "Welcome back, Chairman. The civilisation continued within your authorisations. I hope your absence involved something more interesting than supervising it."
        : earnings.ai?.programmes.length
          ? "Authorised objectives completed. Actual work, with receipts. You may enjoy that sentence from the bath."
          : "Your production has been counted. Any blocked work remains waiting for your direction; I have not improvised permission."
      : null,
    pendingEvents: pendingEvents(s, c).map((e) => e.title),
    proposals: (c.corporate?.proposals || [])
      .filter((p) =>
        ["pending", "deferred"].includes(s.corporate.proposals[p.id]?.status),
      )
      .map((p) => p.name),
  };
}

export function requestAlternative(s, from, to, c) {
  const original = c.corporate.proposals.find((p) => p.id === from),
    next = eligibleProposals(s, c).find((p) => p.id === to);
  if (
    !original ||
    !next ||
    original.group !== next.group ||
    s.corporate.proposals[from]?.status !== "pending" ||
    s.corporate.proposals[to]?.status === "approved"
  )
    return false;
  s.corporate.proposals[from] = { status: "withdrawn", until: 0 };
  s.corporate.proposals[to] = { status: "pending", until: 0 };
  return true;
}
