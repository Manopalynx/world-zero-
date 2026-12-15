import assert from "node:assert/strict";
import { engine as e, SAVE_KEY } from "../src/engine.js";
export function executiveFixture() {
  const s = e.fresh();
  s.money = s.total = 1e9;
  s.science = 1e8;
  s.research = e.catalog.research.filter((t) => t.era <= 3).map((t) => t.id);
  Object.assign(s.owned, {
    chalk_hq: 1,
    research_lab: 2,
    communications: 2,
    robotics_lab: 1,
    automated_factory: 1,
  });
  for (const d of Object.values(s.corporate.departments)) d.level = 3;
  for (const k of Object.keys(s.policies)) s.policies[k] = true;
  s.events.soup = "share";
  s.events.founding = "innovation";
  e.activateAI(s, "Mara", "warmth");
  s.owned.intelligence_directorate = 1;
  s.research.push("programme_management");
  e.aiAuthority(s, 2);
  e.aiApprove(s, "compute");
  e.tick(s, 45);
  e.aiApprove(s, "compute");
  e.tick(s, 10);
  s.corporate.reserve = 1e8;
  s.corporate.scienceReserve = 1e8;
  s.corporate.residence = 2;
  e.buyCosmetic(s, "linen_robe");
  s.ai.stats.planetary = true;
  s.scientific.seenEras = e.catalog.eras.slice(0, 5).map((x) => x.id);
  s.version = 6;
  s.contentVersion = 4;
  delete s.experience;
  delete s.statistics;
  return s;
}
export async function executiveFlow(page, url, label = "executive") {
  const touch = async (l) =>
    (await page.evaluate(() => matchMedia("(pointer:coarse)").matches))
      ? l.tap()
      : l.click();
  const panel = async (id) => {
    await touch(page.locator('[data-view="empire"]'));
    await touch(page.locator(`[data-panel="${id}"]`));
  };
  const saved = () =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)), SAVE_KEY);
  const noOverflow = async () =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      label + " overflow",
    );
  await page.clock.install();
  await page.addInitScript(() => {
    window.__audioContexts = [];
    for (const key of ["AudioContext", "webkitAudioContext"]) {
      const C = window[key];
      if (C)
        window[key] = new Proxy(C, {
          construct(target, args) {
            const a = new target(...args);
            window.__audioContexts.push(a);
            return a;
          },
        });
    }
  });
  const old = executiveFixture();
  await page.goto(url + "/seed");
  await page.evaluate(
    ({ s, key }) => {
      s.last = Date.now();
      localStorage.clear();
      localStorage.setItem(key, JSON.stringify(s));
    },
    { s: old, key: SAVE_KEY },
  );
  await page.goto(url);
  await page.locator("#gather").waitFor();
  let state = await saved();
  assert.equal(state.version, 8);
  assert.equal(state.statistics.legacy, true);
  assert.equal(state.statistics.baseline.resources, old.total);
  assert.deepEqual(state.ai.programmes, old.ai.programmes);
  assert.equal(state.ai.stats.planetary, true);
  assert.deepEqual(state.chairman, old.chairman);
  assert.deepEqual(state.chronicle, old.chronicle);
  await touch(page.locator('[data-view="build"]'));
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  let box = await page.locator("#persistent-resources").boundingBox();
  assert.ok(
    box.y >= -1 && box.y < 2 && box.height < 100,
    label + " sticky bar",
  );
  await touch(page.locator('#persistent-resources [data-resource="money"]'));
  assert.match(
    await page.locator("#dialog").innerText(),
    /Programme budgets held separately/,
  );
  assert.match(
    await page.locator("#dialog").innerText(),
    /Protected reserve within wallet/,
  );
  await page
    .locator("#dialog")
    .evaluate((el) => (el.scrollTop = el.scrollHeight));
  const sticky = await page.locator(".dialog-sticky").boundingBox(),
    dialog = await page.locator("#dialog").boundingBox();
  assert.ok(
    sticky.y >= dialog.y - 2 && sticky.y < dialog.y + 45,
    label + " modal resources",
  );
  await touch(page.locator('#dialog [data-action="close-dialog"]'));
  await page.evaluate(() => scrollTo(0, 0));
  await page.locator("#construction-search").fill("advanced data centre");
  await page.clock.fastForward(250);
  assert.equal(await page.locator("[data-buy]").count(), 1);
  await touch(page.locator('[data-quantity="max"]'));
  assert.match(
    await page.locator('[data-buy="data_centre"]').innerText(),
    /Buy ×1/,
  );
  await touch(page.locator('[data-buy="data_centre"]'));
  state = await saved();
  assert.equal(state.owned.data_centre, 2);
  assert.equal(state.statistics.purchases.manual, 1);
  assert.equal(state.ai.programmes[1].spent.money, 0);
  await page.locator("#construction-search").fill("");
  await page.clock.fastForward(250);
  await touch(page.locator('[data-category="0"] summary'));
  assert.equal(
    await page.locator('[data-category="0"]').getAttribute("open"),
    null,
  );
  await touch(page.locator('[data-build-pref="unlocked"]'));
  await page.locator('[data-build-pref="sort"]').selectOption("efficiency");
  await touch(page.locator('[data-view="research"]'));
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  box = await page.locator("#persistent-resources").boundingBox();
  assert.ok(box.y < 2 && box.y >= -1);
  await touch(page.locator('[data-view="build"]'));
  assert.equal(
    await page.locator('[data-build-pref="sort"]').inputValue(),
    "efficiency",
  );
  assert.ok(await page.locator('[data-build-pref="unlocked"]').isChecked());
  await page.locator('[data-build-pref="sort"]').selectOption("era");
  assert.equal(
    await page.locator('[data-category="0"]').getAttribute("open"),
    null,
  );
  await page.evaluate(() => scrollTo(0, 1100));
  const priorScroll = await page.evaluate(() => scrollY);
  await touch(page.locator('[data-view="story"]'));
  await touch(page.locator('[data-view="build"]'));
  assert.ok(
    Math.abs((await page.evaluate(() => scrollY)) - priorScroll) < 5,
    label + " scroll restoration",
  );
  await panel("dashboard");
  assert.match(
    await page.locator("#screen").innerText(),
    /The chairman|Civilisation, at a glance/,
  );
  assert.match(
    await page.locator("#screen").innerText(),
    /Completed objectives/,
  );
  await noOverflow();
  await panel("residence");
  await touch(page.locator('[data-decor="aquarium"]'));
  await touch(page.locator('[data-decor="coconut"]'));
  await page.locator('[data-residence="right"]').selectOption("aquarium");
  await page.locator('[data-residence="layout"]').selectOption("conservatory");
  await page.locator('[data-residence="trophy"]').selectOption("planetary");
  await noOverflow();
  await page
    .locator(".residence-scene")
    .screenshot({ path: `test-results/${label}-residence.png` });
  await panel("conversations");
  await touch(page.locator('[data-conversation="bath"][data-response="stay"]'));
  assert.match(await page.locator("#screen").innerText(), /suspend the agenda/);
  assert.equal((await saved()).experience.conversations.bath.choice, "stay");
  await panel("statistics");
  assert.match(
    await page.locator("#screen").innerText(),
    /Earlier attribution is unknown/,
  );
  const dl = page.waitForEvent("download");
  await touch(page.locator("[data-export-statistics]"));
  assert.equal((await dl).suggestedFilename(), "mammal-statistics.json");
  await noOverflow();
  assert.equal(
    await page.evaluate(() => window.__audioContexts.length),
    0,
    "No audio before enable",
  );
  await touch(page.getByRole("button", { name: "Open settings", exact: true }));
  await touch(page.locator("[data-sound-enable]"));
  assert.ok(await page.evaluate(() => window.__audioContexts.length > 0));
  const volume = page.locator('[data-sound="ambience"]');
  await volume.fill("17");
  await volume.dispatchEvent("input");
  await page.locator('[data-sound="muted"]').check();
  await page.clock.fastForward(1000);
  assert.ok(
    await page.evaluate(() =>
      window.__audioContexts.every((a) => a.state === "suspended"),
    ),
  );
  await touch(page.locator('#dialog [data-action="close-dialog"]'));
  await page.clock.fastForward(5000);
  state = await saved();
  assert.equal(state.experience.audio.ambience, 17);
  assert.equal(state.experience.audio.muted, true);
  await page.reload();
  await page.locator("#gather").waitFor();
  assert.equal(await page.evaluate(() => window.__audioContexts.length), 0);
  assert.equal(
    (await saved()).experience.residence.placements.right,
    "aquarium",
  );
  assert.equal((await saved()).experience.residence.layout, "conservatory");
  assert.equal((await saved()).experience.conversations.bath.choice, "stay");
  assert.equal((await saved()).ai.stats.planetary, true);
  await panel("residence");
  assert.equal(
    await page.locator('[data-residence="right"]').inputValue(),
    "aquarium",
  );
  assert.equal(
    await page.locator('[data-residence="layout"]').inputValue(),
    "conservatory",
  );
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.context().setOffline(true);
  await page.reload();
  await page.locator("#gather").waitFor();
  await panel("dashboard");
  await noOverflow();
  await page.context().setOffline(false);
  const huge = await saved();
  huge.money = huge.total = huge.science = 1e100;
  huge.owned.data_centre = 10000;
  await page.goto(url + "/seed");
  await page.evaluate(
    ({ s, key }) => {
      s.last = Date.now();
      localStorage.setItem(key, JSON.stringify(s));
    },
    { s: huge, key: SAVE_KEY },
  );
  await page.goto(url);
  await page.locator("#gather").waitFor();
  await noOverflow();
  assert.equal(
    await page
      .locator('#persistent-resources [data-ledger="money"]')
      .innerText(),
    "1e100",
  );
  console.log(
    label +
      ": migration, programmes, persistent resources, filters, bulk, dashboard, residence, conversations, statistics, audio and offline reboot passed.",
  );
}
