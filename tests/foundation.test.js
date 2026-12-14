import test from "node:test";
import assert from "node:assert/strict";
import { CATALOG } from "../src/content.js";
import { createEngine, engine, SAVE_KEY } from "../src/engine.js";
import { createSaveStore } from "../src/persistence/store.js";
import { visualInstances, renderVisual, world } from "../src/world.js";
const clone = () => structuredClone(CATALOG);
const memory = () => {
  const m = new Map();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, v),
    m,
  };
};
const legacy = () => ({
  version: 2,
  money: 100,
  total: 30000,
  taps: 120,
  science: 25,
  owned: {
    fire: 1,
    forager: 2,
    bath: 1,
    farm: 1,
    village: 0,
    workshop: 0,
    factory: 0,
    grid: 0,
  },
  research: ["tools", "crops", "delegation"],
  choice: "monetise",
  awards: ["first", "fire", "taps"],
  policies: { build: true, research: false, events: false },
  priority: "efficient",
  frenzies: 2,
  lastFrenzy: 1000,
  last: 2000,
  played: 123,
});
test("live v2 saves migrate every field and round-trip without losing progress", () => {
  const old = legacy(),
    decoded = engine.decodeSave(JSON.stringify(old));
  assert.ok(decoded.ok);
  const s = decoded.state;
  assert.equal(s.version, 7);
  for (const k of [
    "money",
    "total",
    "taps",
    "science",
    "last",
    "played",
    "priority",
  ])
    assert.deepEqual(s[k], old[k]);
  for (const k of ["research", "policies", "awards"])
    assert.deepEqual(s[k], old[k]);
  for (const [id, count] of Object.entries(old.owned))
    assert.equal(s.owned[id], count);
  assert.equal(s.events.soup, "monetise");
  assert.deepEqual(s.challenges.frenzy, { completed: 2, lastStarted: 1000 });
  assert.equal(
    engine.rate(s),
    engine.unitRate(s, CATALOG.buildings[0]) +
      2 * engine.unitRate(s, CATALOG.buildings[1]) +
      engine.unitRate(s, CATALOG.buildings[2]) +
      engine.unitRate(s, CATALOG.buildings[3]),
  );
  assert.deepEqual(engine.decodeSave(JSON.stringify(s)).state, s);
});
test("invalid, truncated and future saves never overwrite the stored empire", () => {
  for (const input of [
    "{",
    '{"version":99}',
    JSON.stringify({ ...legacy(), money: -1 }),
    JSON.stringify({ ...engine.fresh(), events: { soup: "invented" } }),
  ]) {
    const storage = memory();
    storage.setItem(SAVE_KEY, input);
    const store = createSaveStore(storage, CATALOG);
    const loaded = store.load();
    assert.ok(loaded.blocked);
    assert.throws(() => store.save(engine.fresh()));
    assert.equal(storage.getItem(SAVE_KEY), input);
    store.replace(engine.fresh());
    assert.equal(store.blocked, false);
    assert.ok(engine.decodeSave(storage.getItem(SAVE_KEY)).ok);
  }
});
test("legacy keys remain intact when a migration is saved under the stable key", () => {
  const storage = memory(),
    original = JSON.stringify(legacy());
  storage.setItem("world-zero-mammal-v2", original);
  const store = createSaveStore(storage, CATALOG),
    { state } = store.load();
  store.save(state);
  assert.equal(storage.getItem("world-zero-mammal-v2"), original);
  assert.equal(JSON.parse(storage.getItem(SAVE_KEY)).version, 7);
});
test("browser storage failures return a recoverable state and do not disguise successful saves", () => {
  const store = createSaveStore(
    {
      getItem() {
        throw Error();
      },
      setItem() {
        throw Error();
      },
    },
    CATALOG,
  );
  assert.ok(store.load().unavailable);
  assert.throws(() => store.save(engine.fresh()));
});
test("offline collection is capped, idempotent at a timestamp and safe across clock changes", () => {
  const s = engine.fresh(100000);
  s.owned.fire = 1;
  const r = engine.offline(s, 100000 + 999999999);
  assert.equal(r.reward, 14400);
  assert.equal(r.seconds, 28800);
  const money = s.money;
  const watermark = s.last;
  assert.equal(engine.offline(s, s.last).reward, 0);
  assert.equal(engine.offline(s, s.last - 1000).reward, 0);
  assert.equal(s.money, money);
  assert.equal(engine.offline(s, watermark).reward, 0);
});
test("new building, research, event, achievement, policy and era use the same unmodified engine", () => {
  const c = clone();
  c.eras[3] = {
    ...c.eras[3],
    future: false,
    unlock: { stat: "total", gte: 30000 },
    world: { ...c.eras[2].world },
  };
  c.buildings.push({
    id: "test_lab",
    name: "Fixture lab",
    era: 3,
    cost: 100,
    rate: 10,
    visuals: [{ kind: "hut", x: 20, y: 20 }],
  });
  c.research.push({
    id: "test_research",
    name: "Fixture discovery",
    cost: 1,
    era: 3,
    requires: "tools",
    effects: [{ stat: "production", buildings: ["test_lab"], multiply: 3 }],
  });
  c.events.push({
    id: "test_event",
    name: "Fixture event",
    unlock: {
      all: [{ research: "test_research" }, { event: "soup", choice: "share" }],
    },
    choices: [
      {
        id: "approve",
        tags: ["cooperative"],
        effects: [{ stat: "click", add: 6 }],
      },
    ],
  });
  c.achievements.push({
    id: "test_award",
    when: { event: "test_event", choice: "approve" },
  });
  c.policies.push({ id: "test_policy", requires: "tools", action: "research" });
  const e = createEngine(c),
    s = e.fresh();
  s.money = s.total = 30000;
  s.science = 1000;
  assert.equal(e.era(s), 3);
  assert.ok(e.buy(s, "test_lab"));
  assert.equal(e.rate(s), 10);
  assert.ok(e.research(s, "tools"));
  s.policies.test_policy = true;
  e.automate(s);
  assert.ok(s.research.includes("embers"));
  assert.ok(e.research(s, "test_research"));
  assert.equal(e.rate(s), 30);
  assert.ok(e.choose(s, "share", "soup"));
  s.research.push("systems");
  s.policies.events = true;
  s.priority = "cooperative";
  e.automate(s);
  assert.equal(s.events.test_event, "approve");
  assert.equal(e.power(s), 9);
  assert.ok(e.awards(s).some((a) => a.id === "test_award"));
  assert.ok(e.valid(s));
  assert.ok(visualInstances(s, c).some((v) => v.x === 20));
});
test("content additions initialise new records without invalidating an older v3 save", () => {
  const c = clone();
  c.revision = 6;
  c.buildings.push({
    id: "new_building",
    introduced: 6,
    cost: 1,
    rate: 1,
    era: 0,
  });
  c.challenges.push({
    id: "new_challenge",
    introduced: 6,
    kind: "gather",
    target: 2,
    durationSeconds: 10,
    cooldownSeconds: 0,
    reward: { minimum: 1, productionSeconds: 0 },
  });
  c.policies.push({ id: "new_policy", introduced: 6, action: "build" });
  const e = createEngine(c),
    s = engine.fresh();
  s.money = s.total = 100;
  const r = e.decodeSave(JSON.stringify(s));
  assert.ok(r.ok);
  assert.equal(r.state.contentVersion, 6);
  assert.equal(r.state.owned.new_building, 0);
  assert.equal(r.state.challenges.new_challenge.completed, 0);
  assert.equal(r.state.policies.new_policy, false);
  assert.equal(r.state.money, 100);
});
test("catalog validation rejects broken references, duplicate IDs and dependency cycles", () => {
  for (const mutate of [
    (c) => c.buildings.push({ ...c.buildings[0] }),
    (c) => (c.research[0].requires = "missing"),
    (c) => (c.research[0].requires = "embers"),
    (c) =>
      (c.research[0].effects = [
        { stat: "production", buildings: ["missing"], multiply: 2 },
      ]),
    (c) => (c.eras[1].unlock = { research: "unknown" }),
    (c) => (c.challenges[0].target = 0),
  ]) {
    const c = clone();
    mutate(c);
    assert.throws(() => createEngine(c));
  }
});
test("challenge rewards once, resumes from a save and expires without losses", () => {
  const s = engine.fresh(100000);
  assert.ok(engine.startChallenge(s, "frenzy", 100000));
  for (let i = 0; i < 10; i++) engine.challengeAction(s, "gather", 101000);
  const resumed = engine.decodeSave(JSON.stringify(s)).state;
  assert.equal(resumed.activeChallenge.progress, 10);
  for (let i = 0; i < 10; i++)
    engine.challengeAction(resumed, "gather", 102000);
  assert.equal(resumed.money, 100);
  assert.equal(resumed.challenges.frenzy.completed, 1);
  assert.equal(engine.challengeAction(resumed, "gather", 102000), null);
  assert.equal(engine.startChallenge(resumed, "frenzy", 103000), false);
  assert.ok(engine.startChallenge(resumed, "frenzy", 161000));
  const money = resumed.money;
  assert.ok(engine.expireChallenge(resumed, 174000));
  assert.equal(resumed.money, money);
  assert.equal(resumed.challenges.frenzy.completed, 1);
});
test("a new challenge is an independent definition, including action type and cooldown", () => {
  const c = clone();
  c.challenges.push({
    id: "fixture",
    kind: "research",
    target: 2,
    durationSeconds: 20,
    cooldownSeconds: 5,
    reward: { minimum: 7, productionSeconds: 0 },
  });
  const e = createEngine(c),
    s = e.fresh(0);
  assert.ok(e.startChallenge(s, "fixture", 0));
  assert.equal(e.challengeAction(s, "gather", 10), null);
  e.challengeAction(s, "research", 10);
  assert.equal(e.challengeAction(s, "research", 11).reward, 7);
  assert.equal(s.challenges.fixture.completed, 1);
  assert.equal(e.cooldown(s, "fixture", 12), 4988);
});
test("ascension is disabled in shipped content and cannot reset a real game", () => {
  const s = engine.fresh();
  s.money = s.total = 100000;
  const before = structuredClone(s);
  assert.equal(engine.ascensionGain(s), 0);
  assert.equal(engine.ascend(s), false);
  assert.deepEqual(s, before);
});
test("test-only ascension rules reset the run, preserve permanent upgrades and round-trip", () => {
  const c = clone();
  c.prestige = {
    enabled: true,
    unlock: { stat: "total", gte: 100 },
    gain: { stat: "total", per: 100 },
    upgrades: [
      { id: "fixture", cost: 1, effects: [{ stat: "click", add: 2 }] },
    ],
  };
  const e = createEngine(c),
    s = e.fresh();
  s.money = s.total = 200;
  s.owned.fire = 2;
  s.events.soup = "share";
  assert.ok(e.ascend(s, 1000));
  assert.equal(s.money, 0);
  assert.equal(s.total, 0);
  assert.equal(s.owned.fire, 0);
  assert.deepEqual(s.events, {});
  assert.equal(s.ascension.points, 2);
  assert.ok(e.buyAscension(s, "fixture"));
  assert.equal(e.power(s), 3);
  s.money = s.total = 100;
  assert.ok(e.ascend(s, 2000));
  assert.equal(e.power(s), 3);
  assert.equal(s.ascension.count, 2);
  assert.equal(s.ascension.totalResources, 300);
  assert.ok(e.valid(s));
  assert.deepEqual(e.decodeSave(JSON.stringify(s)).state, s);
});
test("visual buildings are tied to ownership, not a free era transformation", () => {
  const s = engine.fresh();
  s.total = 25000;
  assert.ok(visualInstances(s).some((v) => v.kind === "tent"));
  assert.ok(!visualInstances(s).some((v) => v.kind === "hut"));
  s.owned.village = 1;
  assert.ok(!visualInstances(s).some((v) => v.kind === "tent"));
  assert.ok(visualInstances(s).some((v) => v.kind === "hut"));
  for (const v of visualInstances(s)) assert.match(renderVisual(v), /<g/);
});

test("transient read failures cannot cause a later autosave to overwrite unknown progress", () => {
  let writes = 0;
  const store = createSaveStore(
    {
      getItem() {
        throw Error("read failed");
      },
      setItem() {
        writes++;
      },
    },
    CATALOG,
  );
  assert.ok(store.load().blocked);
  assert.throws(() => store.save(engine.fresh()));
  assert.equal(writes, 0);
  store.replace(engine.fresh());
  assert.equal(writes, 1);
});
test("live v2 saves migrate after a later content revision adds persistent records", () => {
  const c = clone();
  c.revision = 5;
  c.buildings.push({ id: "added", introduced: 5, cost: 5, rate: 1, era: 0 });
  const e = createEngine(c),
    result = e.decodeSave(legacy());
  assert.ok(result.ok);
  assert.equal(result.state.owned.added, 0);
  assert.equal(result.state.owned.fire, 1);
  assert.equal(result.state.events.soup, "monetise");
});
test("every playable era renders a complete world from declarative stage data", () => {
  for (const total of [0, 1500, 25000]) {
    const s = engine.fresh();
    s.total = total;
    assert.match(world(s), /aria-label="Your/);
  }
});
