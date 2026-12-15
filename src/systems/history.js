import { eraIndex } from "./progression.js";
import { autonomy } from "./organisation.js";
export function record(s, kind, subject, text, detail = "", migrated = false) {
  if (s.chronicle.length >= 2000) return false;
  const id = `${s.ascension.count}:${kind}:${subject}`;
  if (s.chronicle.some((e) => e.id === id)) return;
  s.chronicle.push({
    id,
    kind,
    subject,
    text,
    detail,
    run: s.ascension.count,
    elapsed: migrated ? null : s.played,
    migrated,
  });
}
export function synchronise(s, c, migrated = false) {
  const era = eraIndex(s, c);
  for (let i = 0; i <= era; i++)
    record(s, "era", c.eras[i].id, "Entered " + c.eras[i].name, "", migrated);
  for (const id of s.research) {
    const t = c.research.find((t) => t.id === id);
    record(s, "discovery", id, "Discovered " + t.name, t.desc, migrated);
  }
  for (const event of c.events) {
    const choice = event.choices.find((x) => x.id === s.events[event.id]);
    if (choice)
      record(
        s,
        "decision",
        event.id,
        event.title + " · " + choice.name,
        choice.result,
        migrated,
      );
  }
  for (const dept of c.corporate?.departments || []) {
    const level = s.corporate.departments[dept.id].level;
    if (level)
      record(
        s,
        "department",
        dept.id + ":" + level,
        (level === 1 ? "Established " : "Developed ") +
          dept.name +
          " · level " +
          level,
        "",
        migrated,
      );
  }
  for (const proposal of c.corporate?.proposals || [])
    if (s.corporate.proposals[proposal.id]?.status === "approved")
      record(
        s,
        "investment",
        proposal.id,
        "Approved " + proposal.name,
        proposal.benefit + " " + proposal.tradeoff,
        migrated,
      );
  if (s.corporate.residence)
    record(
      s,
      "residence",
      String(s.corporate.residence),
      "Residence upgraded · " +
        c.corporate.residence[s.corporate.residence - 1].name,
      "",
      migrated,
    );
  if (!migrated)
    for (const value of [30, 60, 90])
      if (
        value > s.scientific.autonomyBaseline &&
        autonomy(s, c).active >= value
      )
        record(
          s,
          "autonomy",
          String(value),
          "Reached " + value + "% active autonomy",
        );
}
export function exportChronicle(s) {
  return [
    "MAMMAL CLICKER · CIVILISATION CHRONICLE",
    "",
    ...s.chronicle.map(
      (e) =>
        `${e.elapsed === null ? "Time unknown · recovered from save" : "Civilisation +" + Math.floor(e.elapsed) + " seconds"} · Run ${e.run + 1}\n${e.text}${e.detail ? "\n" + e.detail : ""}`,
    ),
  ].join("\n\n");
}
