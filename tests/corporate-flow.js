import assert from "node:assert/strict";
import { fresh, SAVE_KEY } from "../src/engine.js";
export async function corporateFlow(page, url, label = "corporate") {
  const state = fresh();
  state.scientific.seenEras = [
    "primitive",
    "agriculture",
    "industry",
    "corporate",
  ];
  state.money = state.total = 1e8;
  state.science = 1e7;
  state.events.soup = "share";
  state.research = ["tools", "crops", "delegation", "systems"];
  state.owned.chalk_hq = 1;
  state.owned.communications = 1;
  state.owned.research_lab = 1;
  state.owned.automated_factory = 1;
  state.corporate.reserve = 1e8;
  state.corporate.scienceReserve = 1e7;
  await page.goto(url + "/seed");
  await page.evaluate(
    ({ key, state }) => {
      localStorage.clear();
      localStorage.setItem(key, JSON.stringify(state));
    },
    { key: SAVE_KEY, state },
  );
  await page.goto(url);
  await page.locator("#gather").waitFor();
  assert.match(
    await page.locator("h1").innerText(),
    /Management manages management/,
  );
  await page.locator('[data-view="empire"]').click();
  await page.locator('[data-panel="automation"]').click();
  await page.locator('[data-develop="operations"]').click();
  await page.locator('[data-view="research"]').click();
  for (const id of ["corporate_charter", "departmental_workflows"])
    await page.locator(`[data-tech="${id}"]`).click();
  await page.locator('[data-view="empire"]').click();
  await page.locator('[data-develop="research"]').click();
  await page.locator('[data-develop="commerce"]').click();
  for (const name of [
    "Automatic construction",
    "Prioritise research investment",
    "Delegate routine decisions",
  ])
    await page.getByRole("switch", { name, exact: true }).click();
  assert.match(await page.locator("#autonomy-strip strong").innerText(), /60%/);
  await page.locator("#resource-reserve").fill("1000000");
  await page.locator('[data-corporate="save-reserves"]').click();
  await page.locator('[data-view="story"]').click();
  await page
    .locator('[data-event="founding"][data-choice="innovation"]')
    .click();
  assert.match(
    await page.locator('[data-story="soup"]').innerText(),
    /spring belongs to everyone/,
  );
  assert.match(
    await page.locator('[data-story="founding"]').innerText(),
    /invent things/,
  );
  await page.locator('[data-view="build"]').click();
  await page.locator('[data-buy="robotics_lab"]').click();
  await page.locator('[data-view="empire"]').click();
  await page.locator('[data-develop="operations"]').click();
  await page.locator('[data-develop="research"]').click();
  await page.locator("#build-target").selectOption("automated_factory");
  await page.locator("#research-priority").selectOption("corporate");
  await page.locator('[data-corporate="residence"]').click();
  await page.locator('[data-panel="investments"]').click();
  await page.locator(".proposal-investment").first().waitFor();
  await page.locator(".proposal-alternatives summary").first().click();
  await page.locator('[data-alternative="precision"]').click();
  await page
    .locator('[data-invest="precision"][data-decision="approve"]')
    .click();
  assert.match(
    await page
      .locator(".proposal-investment")
      .filter({ hasText: "Precision over volume" })
      .innerText(),
    /APPROVED/,
  );
  await page.locator('[data-view="world"]').click();
  assert.ok(await page.locator(".landscape").isVisible());
  await page.waitForFunction(
    () => document.querySelectorAll(".toast").length === 0,
  );
  await page.screenshot({
    path: "test-results/" + label + "-campus.png",
    fullPage: true,
  });
  const saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)),
    SAVE_KEY,
  );
  assert.equal(saved.corporate.reserve, 1e6);
  assert.equal(saved.corporate.researchPriority, "corporate");
  assert.equal(saved.corporate.buildTarget, "automated_factory");
  assert.equal(saved.corporate.proposals.precision.status, "approved");
  assert.equal(saved.corporate.residence, 1);
  await page.reload();
  await page.locator("#gather").waitFor();
  assert.equal(
    await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)).events.founding,
      SAVE_KEY,
    ),
    "innovation",
  );
  for (const view of ["world", "build", "research", "story", "empire"]) {
    await page.locator(`[data-view="${view}"]`).click();
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "corporate overflow: " + view,
    );
  }
  await page.locator('[data-panel="automation"]').click();
  await page.screenshot({
    path: "test-results/" + label + "-management.png",
    fullPage: true,
  });
  // Return from an actual saved absence; the report must preserve a pending investment.
  await page.goto(url + "/seed");
  await page.evaluate((key) => {
    const saved = JSON.parse(localStorage.getItem(key));
    saved.last = Date.now() - 3600000;
    saved.corporate.proposals.central_lab = { status: "pending", until: 0 };
    localStorage.setItem(key, JSON.stringify(saved));
  }, SAVE_KEY);
  await page.goto(url);
  await page.locator("#dialog").waitFor();
  assert.match(
    await page.locator("#dialog").innerText(),
    /executive briefing/i,
  );
  assert.match(
    await page.locator("#dialog").innerText(),
    /No purchases, research spending, proposals or decisions/,
  );
  assert.match(
    await page.locator("#dialog").innerText(),
    /Centralise the laboratories/,
  );
  await page.locator('[data-action="close-dialog"]').first().click();
  console.log(
    label +
      ": corporate touch flow passed — departments, autonomy, mandates, reserves, philosophy, robotics, residence, strategic proposal and reload.",
  );
}
