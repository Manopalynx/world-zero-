import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { intelligenceFlow } from "./intelligence-flow.js";
await mkdir("test-results", { recursive: true });
const server = spawn(process.execPath, ["scripts/serve.js"], { stdio: "pipe" });
await new Promise((resolve, reject) => {
  server.stdout.once("data", resolve);
  server.once("error", reject);
  server.once("exit", (code) => {
    if (code) reject(Error("Test server failed"));
  });
});
let browser;
try {
  browser = await chromium.launch(
    process.env.PLAYWRIGHT_BUNDLED
      ? { headless: true }
      : { executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] },
  );
  const viewports = [
    { width: 1440, height: 1000 },
    { width: 390, height: 844 },
    { width: 320, height: 740 },
  ];
  for (const viewport of process.env.INTELLIGENCE_SMOKE
    ? viewports.filter(
        (v) => v.width === Number(process.env.INTELLIGENCE_WIDTH || 1440),
      )
    : viewports) {
    const context = await browser.newContext({
      viewport,
      hasTouch: viewport.width < 500,
      isMobile: viewport.width < 500,
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await intelligenceFlow(
      page,
      "http://127.0.0.1:3000",
      "intelligence-" + viewport.width,
    );
    if (errors.length) throw Error(errors.join("\n"));
    await context.close();
  }
} finally {
  await browser?.close();
  server.kill();
}
