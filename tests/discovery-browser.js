import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { discoveryFlow } from "./discovery-flow.js";
await mkdir("test-results", { recursive: true });
const server = spawn(process.execPath, ["scripts/serve.js"], { stdio: "pipe" });
await new Promise((resolve, reject) => {
  server.stdout.once("data", resolve);
  server.once("error", reject);
  server.once("exit", (code) => {
    if (code) reject(Error("Test server could not start"));
  });
});
let browser;
try {
  browser = await chromium.launch(
    process.env.PLAYWRIGHT_BUNDLED
      ? { headless: true }
      : { executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] },
  );
  for (const viewport of [
    { width: 1440, height: 1000 },
    { width: 390, height: 844 },
    { width: 320, height: 720 },
  ]) {
    const page = await browser.newPage({ viewport });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await discoveryFlow(
      page,
      "http://127.0.0.1:3000",
      "discovery-" + viewport.width,
    );
    if (errors.length) throw Error(errors.join("\n"));
    await page.close();
  }
} finally {
  await browser?.close();
  server.kill();
}
