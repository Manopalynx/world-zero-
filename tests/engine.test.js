import test from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  valid,
  migrate,
  era,
  cost,
  rate,
  power,
  buy,
  gather,
  research,
  choose,
  automate,
  tick,
  awards,
} from "../src/engine.js";

test("a fresh mammal can gather, buy fire, and earn research passively", () => {
  const s = fresh();
  assert.ok(valid(s));
  assert.equal(buy(s, "fire"), false);
  for (let i = 0; i < 15; i++) gather(s);
  assert.equal(buy(s, "fire"), true);
  assert.equal(s.money, 0);
  assert.equal(rate(s), 0.5);
  assert.equal(cost(s, "fire"), 18);
  tick(s, 50);
  assert.equal(s.money, 25);
  assert.equal(s.total, 40);
  assert.equal(s.science, 1.6);
  assert.equal(awards(s).length, 2);
  assert.equal(awards(s).length, 0);
});
test("era locks use lifetime production rather than current balance", () => {
  const s = fresh();
  s.money = 20000;
  s.total = 20000;
  assert.equal(era(s), 1);
  assert.equal(buy(s, "factory"), false);
  assert.ok(buy(s, "farm"));
  assert.equal(era(s), 1);
  s.total = 25000;
  assert.equal(era(s), 2);
  assert.ok(buy(s, "factory"));
});
test("research respects dependency, balance and era, and changes production", () => {
  const s = fresh();
  s.science = 1000;
  assert.equal(research(s, "delegation"), false);
  assert.equal(research(s, "embers"), false);
  assert.ok(research(s, "tools"));
  assert.equal(power(s), 3);
  assert.ok(research(s, "embers"));
  s.owned.fire = 1;
  assert.equal(rate(s), 1);
  assert.equal(research(s, "embers"), false);
  assert.equal(research(s, "crops"), false);
});
test("soup paths are permanent and produce different economic effects", () => {
  for (const [id, expected] of [
    ["share", 2.6],
    ["monetise", 2.5],
    ["mine", 2],
  ]) {
    const s = fresh();
    assert.equal(choose(s, id), false);
    s.total = 400;
    s.owned.forager = 1;
    assert.ok(choose(s, id));
    assert.equal(rate(s), expected);
    assert.equal(power(s), id === "mine" ? 5 : 1);
    assert.equal(choose(s, "share"), false);
  }
});
test("automation requires research and selects construction by policy", () => {
  const s = fresh();
  s.money = s.total = 5000;
  s.policies.build = true;
  automate(s);
  assert.equal(s.owned.fire, 0);
  s.research = ["tools", "crops", "delegation"];
  automate(s);
  assert.equal(s.owned.fire, 1);
  s.priority = "efficient";
  automate(s);
  assert.equal(s.owned.farm, 1);
  s.policies.events = true;
  s.priority = "cooperative";
  automate(s);
  assert.equal(s.events.soup, undefined);
  s.research.push("systems");
  automate(s);
  assert.equal(s.events.soup, "share");
});
test("offline production is limited to eight hours and ignores backward clocks", () => {
  const s = fresh();
  s.owned.fire = 2;
  tick(s, 999999);
  assert.equal(s.money, 28800);
  const m = s.money;
  tick(s, -12);
  tick(s, NaN);
  assert.equal(s.money, m);
});
test("save validation rejects malformed and hostile imports", () => {
  for (const patch of [
    { money: Infinity },
    { money: 1 },
    { events: { soup: "oops" } },
    { research: ["imaginary"] },
    { research: ["tools", "tools"] },
    { awards: ["<script>"] },
    { policies: {} },
    { owned: {} },
    { priority: "unknown" },
    { last: -1 },
  ])
    assert.equal(!!valid({ ...fresh(), ...patch }), false);
  const s = fresh();
  s.owned.fire = 1.1;
  assert.equal(valid(s), false);
  assert.equal(migrate({ money: 5 }), null);
});
test("legacy prototype progress maps to the new content", () => {
  const s = migrate({
    money: 100,
    total: 5000,
    taps: 12,
    science: 18,
    last: 1,
    owned: [1, 2, 3, 4, 5, 6],
    tech: [true, true, true],
    choice: 1,
  });
  assert.ok(valid(s));
  assert.equal(s.owned.factory, 6);
  assert.equal(s.owned.village, 2);
  assert.equal(s.events.soup, "monetise");
  assert.ok(s.research.includes("delegation"));
});
