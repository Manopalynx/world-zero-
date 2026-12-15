import { interstellarFlow } from "./interstellar-flow.js";
import { executiveFlow } from "./executive-flow.js";
import { intelligenceFlow } from "./intelligence-flow.js";
import { discoveryFlow } from "./discovery-flow.js";
import { corporateFlow } from "./corporate-flow.js";
import { webkit, devices } from "@playwright/test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
await mkdir("test-results", { recursive: true });
const server = process.env.TEST_URL
  ? null
  : spawn(process.execPath, ["scripts/serve.js"], { stdio: "pipe" });
if (server)
  await new Promise((resolve, reject) => {
    server.stdout.once("data", resolve);
    server.once("error", reject);
    server.once("exit", (code) => {
      if (code) reject(Error("Test server could not start"));
    });
  });
let browser;
try {
  browser = await webkit.launch();
  for (const model of ["iPhone SE", "iPhone 13", "iPhone 13 landscape"]) {
    const context = await browser.newContext({ ...devices[model] });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const response = await page.goto(
      process.env.TEST_URL || "http://127.0.0.1:3000/",
    );
    assert.equal(
      response.status(),
      200,
      "Public game must load without authentication",
    );
    await page.locator("#gather").waitFor();
    for (let i = 0; i < 15; i++) await page.locator("#gather").tap();
    await page.locator('[data-view="build"]').tap();
    await page.locator('[data-buy="fire"]').tap();
    assert.match(
      await page.locator('[data-buy="fire"]').innerText(),
      /Owned 1/,
    );
    await page.reload();
    await page.locator('[data-view="build"]').tap();
    assert.match(
      await page.locator('[data-buy="fire"]').innerText(),
      /Owned 1/,
    );
    for (const view of ["research", "build", "story", "empire", "world"]) {
      await page.locator(`[data-view="${view}"]`).tap();
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        model + ": overflow on " + view,
      );
    }
    await page.locator('[data-view="empire"]').tap();
    await page.locator('[data-panel="proposals"]').tap();
    assert.ok(
      await page
        .locator("#proposal-title")
        .evaluate((el) => parseFloat(getComputedStyle(el).fontSize) >= 16),
      "Prevent Safari form zoom",
    );
    await page.locator("#proposal-title").fill("Soup for iPhone");
    await page.locator('[data-view="world"]').tap();
    await page
      .getByRole("button", { name: "Open settings", exact: true })
      .tap();
    assert.ok(await page.locator("#dialog").isVisible());
    await page.getByRole("button", { name: "Close dialog", exact: true }).tap();
    const icon = page.locator('link[rel="apple-touch-icon"]');
    const iconURL = await icon.evaluate((el) => el.href);
    assert.equal(
      (await context.request.get(iconURL))
        .headers()
        ["content-type"].split(";")[0],
      "image/png",
    );
    await page.waitForFunction(
      () => document.querySelectorAll(".toast").length === 0,
    );
    await page.screenshot({
      path: `test-results/${model.replaceAll(" ", "-")}.png`,
      fullPage: true,
    });
    assert.deepEqual(errors, []);
    console.log(
      "Safari / WebKit passed: " +
        model +
        " — touch gameplay, saves, all screens, forms, settings and icon.",
    );
    if (!process.env.TEST_URL)
      await corporateFlow(
        page,
        "http://127.0.0.1:3000",
        "webkit-" + model.replaceAll(" ", "-"),
      );
    if (!process.env.TEST_URL)
      await discoveryFlow(
        page,
        "http://127.0.0.1:3000",
        "webkit-discovery-" + model.replaceAll(" ", "-"),
      );
    assert.deepEqual(errors, []);
    if (!process.env.TEST_URL)
      await intelligenceFlow(
        page,
        "http://127.0.0.1:3000",
        "webkit-intelligence-" + model.replaceAll(" ", "-"),
      );
    assert.deepEqual(errors, []);
    if (!process.env.TEST_URL)
      await executiveFlow(
        page,
        "http://127.0.0.1:3000",
        "webkit-executive-" + model.replaceAll(" ", "-"),
      );
    assert.deepEqual(errors, []);
    if (!process.env.TEST_URL)
      await interstellarFlow(
        page,
        "http://127.0.0.1:3000",
        "webkit-stellar-" + model.replaceAll(" ", "-"),
      );
    assert.deepEqual(errors, []);
    await context.close();
  }
} finally {
  await browser?.close();
  server?.kill();
}
