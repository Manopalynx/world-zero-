import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { executiveFlow } from "./executive-flow.js";
await mkdir("test-results", { recursive: true });
const server = process.env.TEST_URL
  ? null
  : spawn(process.execPath, ["scripts/serve.js"], { stdio: "pipe" });
if (server)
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
  for (const viewport of [
    { width: 1440, height: 1000 },
    { width: 390, height: 844 },
    { width: 320, height: 740 },
  ].filter(
    (v) =>
      !process.env.EXECUTIVE_WIDTH ||
      v.width === Number(process.env.EXECUTIVE_WIDTH),
  )) {
    const ctx = await browser.newContext({
      viewport,
      hasTouch: viewport.width < 500,
      isMobile: viewport.width < 500,
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await executiveFlow(
      page,
      process.env.TEST_URL || "http://127.0.0.1:3000",
      "executive-" + viewport.width,
    );
    if (errors.length) throw Error(errors.join("\n"));
    await ctx.close();
  }
} finally {
  await browser?.close();
  server?.kill();
}
