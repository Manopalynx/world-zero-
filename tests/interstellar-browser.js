import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { interstellarFlow } from "./interstellar-flow.js";
await mkdir("test-results", { recursive: true });
const server = process.env.TEST_URL
  ? null
  : spawn(process.execPath, ["scripts/serve.js"], { stdio: "pipe" });
if (server)
  await new Promise((resolve, reject) => {
    server.stdout.once("data", resolve);
    server.once("error", reject);
    server.once("exit", (c) => {
      if (c) reject(Error("Server failed"));
    });
  });
let b;
try {
  b = await chromium.launch(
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
      !process.env.STELLAR_WIDTH ||
      Number(process.env.STELLAR_WIDTH) === v.width,
  )) {
    const context = await b.newContext({
      viewport,
      hasTouch: viewport.width < 500,
      isMobile: viewport.width < 500,
    });
    const p = await context.newPage(),
      errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await interstellarFlow(
      p,
      process.env.TEST_URL || "http://127.0.0.1:3000",
      "stellar-" + viewport.width,
    );
    if (errors.length) throw Error(errors.join("\n"));
    await context.close();
  }
} finally {
  await b?.close();
  server?.kill();
}
