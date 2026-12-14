import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, readFile } from "node:fs/promises";
await mkdir("test-results", { recursive: true });
import { fresh, SAVE_KEY } from "../src/engine.js";
const server = spawn(process.execPath, ["scripts/serve.js"], { stdio: "pipe" });
await new Promise((resolve, reject) => {
  server.stdout.once("data", resolve);
  server.once("error", reject);
  server.once("exit", (code) => {
    if (code) reject(Error("Test server could not start"));
  });
});
const browser = await chromium.launch(
  process.env.PLAYWRIGHT_BUNDLED
    ? { headless: true }
    : {
        headless: true,
        executablePath: "/usr/bin/chromium",
        args: ["--no-sandbox"],
      },
);
const errors = [];
const context = await browser.newContext({
  viewport: { width: 1440, height: 1100 },
});
await context.route("https://github.com/**", (route) =>
  route.fulfill({
    status: 200,
    contentType: "text/html",
    body: "<title>Proposal handoff</title>",
  }),
);
const page = await context.newPage();
page.on("pageerror", (e) => errors.push(e.message));
const url = "http://127.0.0.1:3000";
const load = async (state) => {
  if (state)
    state.scientific.seenEras = [
      "primitive",
      "agriculture",
      "industry",
      "corporate",
    ];
  await page.goto(url + "/seed");
  await page.evaluate(
    ({ state, key }) => {
      localStorage.clear();
      if (state) localStorage.setItem(key, JSON.stringify(state));
    },
    { state, key: SAVE_KEY },
  );
  await page.goto(url);
  await page.locator("#gather").waitFor();
};
async function navigate(view) {
  if (["automation", "achievements", "proposals", "ascension"].includes(view)) {
    await page.locator('[data-view="empire"]').click();
    await page.locator(`[data-panel="${view}"]`).click();
  } else await page.locator(`[data-view="${view}"]`).click();
}
try {
  await load(null);
  assert.deepEqual(
    await page.locator(".sidebar nav button").allTextContents(),
    ["World", "Build", "Research", "Story", "Empire"],
  );
  assert.equal(await page.locator("#frenzy-banner").isVisible(), false);
  await navigate("build");
  assert.equal(await page.locator('[data-buy="fire"]').isDisabled(), true);
  await navigate("world");
  for (let i = 0; i < 15; i++) await page.locator("#gather").click();
  await navigate("build");
  await page.locator('[data-buy="fire"]').click();
  assert.match(await page.locator('[data-buy="fire"]').innerText(), /Owned 1/);
  await page.reload();
  await navigate("build");
  assert.match(await page.locator('[data-buy="fire"]').innerText(), /Owned 1/);
  await navigate("world");
  await page.waitForFunction(
    () => document.querySelectorAll(".toast").length === 0,
  );
  await page.screenshot({
    path: "test-results/mammal-desktop.png",
    fullPage: true,
  });
  await navigate("story");
  await page.locator("#start-frenzy").click();
  assert.equal(await page.locator("#frenzy-banner").isVisible(), true);
  for (let i = 0; i < 20; i++) await page.locator("#gather").click();
  assert.equal(await page.locator("#frenzy-banner").isVisible(), false);
  assert.ok(
    Number((await page.locator("#money").innerText()).replaceAll(",", "")) >=
      100,
  );
  const state = fresh();
  state.money = state.total = 30000;
  state.science = 1000;
  await load(state);
  assert.match(await page.locator("h1").innerText(), /industrial scale/);
  await navigate("build");
  await page.locator('[data-buy="factory"]').click();
  await navigate("world");
  assert.ok((await page.locator(".smoke").count()) > 0);
  await navigate("research");
  for (const id of ["tools", "crops", "delegation", "systems"])
    await page.locator(`[data-tech="${id}"]`).click();
  await navigate("automation");
  await page
    .getByRole("switch", { name: "Automatic construction", exact: true })
    .click();
  assert.equal(
    await page
      .getByRole("switch", { name: "Automatic construction", exact: true })
      .getAttribute("aria-checked"),
    "true",
  );
  await page.locator("#priority").focus();
  await page.waitForTimeout(1200);
  assert.equal(
    await page.evaluate(() => document.activeElement.id),
    "priority",
    "Automation must preserve policy focus",
  );
  await navigate("story");
  await page.locator('[data-choice="share"]').click();
  assert.match(
    await page.locator('[data-story="soup"]').innerText(),
    /70 \/ 100/,
  );
  await navigate("achievements");
  assert.ok((await page.locator(".achievement:not(.unearned)").count()) > 3);
  await page.locator('[data-action="settings"]').first().click();
  const downloadPromise = page.waitForEvent("download");
  await page.locator('[data-action="export"]').click();
  const download = await downloadPromise;
  assert.match(download.suggestedFilename(), /mammal-empire/);
  // Invalid imports preserve the current civilisation; valid imports require confirmation.
  await page.locator("#import").setInputFiles({
    name: "invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"version":2}'),
  });
  assert.equal(await page.locator("#dialog").isVisible(), true);
  const restored = fresh();
  restored.money = restored.total = 2000;
  await page.locator("#import").setInputFiles({
    name: "valid.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(restored)),
  });
  await page.locator('[data-action="confirm-import"]').click();
  assert.match(await page.locator("h1").innerText(), /Someone else/);
  await navigate("proposals");
  await page.locator("#proposal-title").fill("Better soup");
  await page.locator("#proposal-body").fill("A new kind of bath.");
  const popupPromise = context.waitForEvent("page");
  await page.getByRole("button", { name: "Prepare GitHub proposal" }).click();
  const popup = await popupPromise;
  await popup.waitForURL(
    "https://github.com/Manopalynx/world-zero-/issues/new**",
  );
  assert.ok(
    popup.url().includes("github.com/Manopalynx/world-zero-/issues/new"),
  );
  await popup.close();
  // Verify both mobile navigation and a narrow mobile layout on every screen.
  await page.setViewportSize({ width: 390, height: 844 });
  for (const view of [
    "world",
    "research",
    "build",
    "story",
    "automation",
    "achievements",
    "proposals",
  ]) {
    await navigate(view);
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
      "overflow on " + view,
    );
  }
  await navigate("world");
  await page.waitForFunction(
    () => document.querySelectorAll(".toast").length === 0,
  );
  await page.screenshot({
    path: "test-results/mammal-mobile.png",
    fullPage: true,
  });
  assert.ok(await page.locator("#building-count").isVisible());
  await page.setViewportSize({ width: 320, height: 700 });
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
    "overflow at 320px",
  );
  // Existing prototype progress migrates once without deleting the old save.
  await page.goto(url + "/seed");
  await page.evaluate((key) => {
    localStorage.removeItem(key);
    localStorage.setItem(
      "world-zero-mammal-v1",
      JSON.stringify({
        money: 100,
        total: 100,
        taps: 100,
        science: 2.5,
        last: Date.now(),
        owned: [1, 0, 0, 0, 0, 0],
        tech: [false, false, false],
        choice: null,
      }),
    );
  }, SAVE_KEY);
  await page.goto(url);
  await navigate("build");
  assert.match(await page.locator('[data-buy="fire"]').innerText(), /Owned 1/);
  await navigate("world");
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.waitForTimeout(200);
  await context.setOffline(true);
  await page.reload();
  await page.locator("#gather").click();
  assert.ok(await page.locator("#gather").isVisible());
  await context.setOffline(false);
  // A future save must survive autosave and manual play until explicitly replaced.
  await page.goto(url + "/seed");
  await page.evaluate((key) => {
    localStorage.setItem(key, '{"version":99}');
  }, SAVE_KEY);
  await page.goto(url);
  await page.locator("#save-recovery").waitFor();
  await page.locator("#gather").click();
  assert.equal(
    await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY),
    '{"version":99}',
  );
  await page
    .getByRole("button", { name: "Open settings", exact: true })
    .click();
  const preservedDownload = page.waitForEvent("download");
  await page.locator('[data-action="export-original"]').click();
  const preserved = await preservedDownload;
  assert.equal(
    await readFile(await preserved.path(), "utf8"),
    '{"version":99}',
  );
  await page.locator('[data-action="close-dialog"]').click();
  assert.deepEqual(errors, []);
  console.log(
    "Browser checks passed: play loop, saves, frenzy, research, decisions, automation, proposals, mobile, migration and offline reload.",
  );
} finally {
  await browser.close();
  server.kill();
}
