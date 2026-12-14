import assert from "node:assert/strict";
import { engine as e, SAVE_KEY } from "../src/engine.js";
function corporate() {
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
  s.corporate.reserve = 1e9;
  s.corporate.scienceReserve = 1e8;
  s.scientific.seenEras = e.catalog.eras.slice(0, 4).map((e) => e.id);
  return s;
}
function advanced() {
  const s = corporate();
  e.activateAI(s, "Mara", "warmth");
  s.research = e.catalog.research.map((t) => t.id);
  Object.assign(s.owned, {
    intelligence_directorate: 1,
    data_centre: 3,
    quantum_lab: 1,
    energy_complex: 1,
    autonomous_fabricator: 1,
    biological_institute: 1,
    robotic_logistics: 1,
  });
  s.ai.stats.completed = 5;
  s.corporate.reserve = 1e6;
  s.corporate.scienceReserve = 1e5;
  e.aiAuthority(s, 4);
  s.scientific.seenEras = e.catalog.eras.slice(0, 5).map((e) => e.id);
  return s;
}
export async function intelligenceFlow(page, url, label = "intelligence") {
  await page.clock.install();
  const activate = async (locator) =>
    (await page.evaluate(() => matchMedia("(pointer:coarse)").matches))
      ? locator.tap()
      : locator.click();
  const saved = () =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)), SAVE_KEY);
  const seed = async (s, away = 0) => {
    await page.goto(url + "/seed");
    await page.evaluate(
      ({ s, key, away }) => {
        s.last = Date.now() - away * 1000;
        localStorage.clear();
        localStorage.setItem(key, JSON.stringify(s));
      },
      { s, key: SAVE_KEY, away },
    );
    await page.goto(url);
    await page.locator("#gather").waitFor();
  };
  const panel = async (name) => {
    await activate(page.locator('[data-view="empire"]'));
    await activate(page.locator(`[data-panel="${name}"]`));
  };
  const noOverflow = async () =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      label + " overflow",
    );
  await seed(corporate());
  await activate(page.locator("[data-ai-birth]"));
  await page.locator("#ai-name").fill("Mara II");
  await activate(page.locator('[data-ai-activate="warmth"]'));
  assert.match(await page.locator("#dialog").innerText(), /Mara II is online/);
  assert.match(await page.locator("#dialog").innerText(), /soup temperature/);
  await activate(page.locator('#dialog [data-goto="directorate"]'));
  await page.clock.fastForward(1000);
  if (await page.locator("[data-dismiss-era]").count())
    await activate(page.locator("[data-dismiss-era]"));
  assert.equal(
    await page.locator("body").getAttribute("data-era"),
    "intelligence",
  );
  assert.equal(await page.locator("#ai-authority").inputValue(), "0");
  await activate(page.locator('[data-ai-review="compute"]').first());
  assert.ok(await page.locator('[data-ai-authorise="compute"]').isDisabled());
  await activate(page.locator('[data-action="close-dialog"]').first());
  await panel("automation");
  await page.locator("#resource-reserve").fill("1000000");
  await page.locator("#science-reserve").fill("100000");
  await activate(page.locator('[data-corporate="save-reserves"]'));
  await activate(page.locator('[data-view="build"]'));
  await activate(page.locator('[data-buy="intelligence_directorate"]'));
  await panel("directorate");
  await page.locator("#ai-authority").selectOption("1");
  await panel("automation");
  await page.locator("#resource-reserve").fill("1000000");
  await page.locator("#science-reserve").fill("100000");
  await activate(page.locator('[data-corporate="save-reserves"]'));
  await panel("directorate");
  await activate(page.locator('[data-ai-review="compute"]').first());
  await activate(page.locator('[data-ai-authorise="compute"]'));
  await page.clock.fastForward(1000);
  await activate(page.locator('[data-ai-control="suspend"]').first());
  assert.match(
    await page.locator("[data-ai-compute]").innerText(),
    /^0 occupied/,
  );
  await page.clock.fastForward(60000);
  assert.equal((await saved()).owned.data_centre, 0);
  await activate(page.locator('[data-ai-control="resume"]').first());
  await page.clock.fastForward(46000);
  let state = await saved();
  assert.equal(state.owned.data_centre, 1);
  assert.equal(state.ai.stats.assistantDone, 1);
  assert.ok(state.ai.programmes[0].spent.money > 0);
  assert.equal(state.ai.stats.completed, 0);
  await noOverflow();
  console.log(label + ": activation, Assistant work and suspension passed.");
  // Seed an established Administrator to verify late capabilities without real-time research waits.
  await seed(advanced());
  await panel("directorate");
  assert.equal(await page.locator("#ai-authority").inputValue(), "4");
  await activate(page.locator('[data-ai-review="infrastructure"]').first());
  await page.locator("#ai-money-budget").fill("100000000");
  await page.locator("#ai-standing").check();
  await page.locator("#ai-cycles").fill("2");
  assert.ok(await page.locator("#ai-share-budget").isDisabled());
  await activate(page.locator('[data-ai-authorise="infrastructure"]'));
  await page.clock.fastForward(100000);
  state = await saved();
  assert.equal(state.ai.programmes[0].cycles, 2);
  assert.equal(state.owned.energy_complex, 3);
  await activate(
    page.locator('[data-ai-decision="declined"][data-ai-template="leisure"]'),
  );
  assert.equal((await saved()).ai.decisions.leisure.status, "declined");
  await activate(page.locator("[data-ai-review-dismissed]"));
  assert.ok(await page.locator('[data-ai-review="leisure"]').isVisible());
  for (let i = 0; i < 7; i++) await activate(page.locator("[data-ai-chat]"));
  assert.match(
    await page.locator(".ai-conversation").innerText(),
    /shared the original soup/,
  );
  await activate(page.locator("[data-ai-rename]"));
  await page.locator("#ai-new-name").fill("<Mara>");
  await activate(page.locator("[data-ai-save-name]"));
  assert.equal(await page.locator(".ai-persona h2").innerText(), "<Mara>");
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(
    await page
      .locator(".ai-core")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  await noOverflow();
  await activate(page.locator('[data-view="story"]'));
  await activate(
    page.locator('[data-event="project_mammal"][data-choice="garlic"]'),
  );
  assert.match(
    await page.locator('[data-story="project_mammal"]').innerText(),
    /garlic bread/,
  );
  await activate(page.locator('[data-view="world"]'));
  await activate(
    page.locator('[data-world-building="intelligence_directorate"]').first(),
  );
  assert.ok(await page.locator(".ai-persona").isVisible());
  // Cancel an authorised programme and recover every unspent unit, with the explanation visible.
  await activate(page.locator('[data-ai-review="compute"]').first());
  await activate(page.locator('[data-ai-authorise="compute"]'));
  await activate(page.locator("[data-ai-cancel]").first());
  assert.match(
    await page.locator("#dialog").innerText(),
    /Unspent reserved funds/,
  );
  await activate(page.locator("[data-ai-confirm-cancel]"));
  state = await saved();
  assert.equal(state.ai.programmes.at(-1).status, "cancelled");
  assert.equal(state.ai.programmes.at(-1).remaining.money, 0);
  console.log(
    label + ": standing authority, character memory and refunds passed.",
  );
  // Reaching the end objective integrates real prerequisites and consumes its explicit budget.
  const end = advanced();
  Object.assign(end.owned, {
    data_centre: 4,
    quantum_lab: 2,
    energy_complex: 2,
    autonomous_fabricator: 3,
    robotic_logistics: 2,
  });
  end.events.project_mammal = "garlic";
  await seed(end);
  await panel("directorate");
  await activate(
    page.locator('#planetary-dashboard [data-ai-review="planetary"]'),
  );
  await activate(page.locator('[data-ai-authorise="planetary"]'));
  await page.clock.fastForward(1700000);
  assert.equal((await saved()).ai.stats.planetary, false);
  await page.clock.fastForward(200000);
  assert.equal((await saved()).ai.stats.planetary, true);
  assert.match(
    await page.locator("#planetary-dashboard").innerText(),
    /Complete\. The civilisation/,
  );
  assert.equal(
    await page.locator("body").getAttribute("data-era"),
    "intelligence",
  );
  await page.screenshot({
    path: `test-results/${label}-directorate.png`,
    fullPage: true,
  });
  console.log(label + ": planetary integration passed.");
  // The public return briefing must describe actual authorised expenditure, not fabricated activity.
  const absent = advanced();
  const expectedTask = e.aiPlan(absent, "compute").tasks[0];
  const expectedName = e.catalog.buildings.find(
    (b) => b.id === expectedTask.id,
  ).name;
  const expectedOwned = absent.owned[expectedTask.id] + 1;
  assert.ok(e.aiApprove(absent, "compute"));
  await seed(absent, 3600);
  await page.locator("#dialog").waitFor();
  assert.match(
    await page.locator(".ai-briefing").innerText(),
    new RegExp(expectedName),
  );
  assert.match(
    await page.locator(".ai-briefing").innerText(),
    /1 strategic programme/,
  );
  await activate(page.locator('[data-action="close-dialog"]').first());
  assert.equal((await saved()).owned[expectedTask.id], expectedOwned);
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  await page.screenshot({
    path: `test-results/${label}-world.png`,
    fullPage: true,
  });
  console.log(
    label + ": honest offline receipts passed; checking cached reboot.",
  );
  await page.context().setOffline(true);
  await page.reload();
  await page.locator("#gather").waitFor();
  await panel("directorate");
  assert.ok(await page.locator(".ai-presence").isVisible());
  await noOverflow();
  await page.context().setOffline(false);
  console.log(
    label +
      ": Intelligence flow passed — activation, authored character, reversible authority, real tasks, Compute, suspension, refunds, mandates, history, planetary integration, honest offline briefing and cached reboot.",
  );
}
