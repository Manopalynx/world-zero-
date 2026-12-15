import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile, mkdir, cp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import http from "node:http";
for (const revision of [
  "9e290e8",
  "0665cdf",
  "40467c6",
  "741d577",
  "d3ed18b",
  "05bc6df",
]) {
  const root = await mkdtemp(join(tmpdir(), "mammal-upgrade-"));
  let server, browser;
  try {
    const files = execFileSync(
      "git",
      ["ls-tree", "-r", "--name-only", revision],
      { encoding: "utf8" },
    )
      .trim()
      .split("\n")
      .filter(
        (f) =>
          [
            "index.html",
            "style.css",
            "eras.css",
            "discovery.css",
            "intelligence.css",
            "executive.css",
            "interstellar.css",
            "sw.js",
            "icon.svg",
            "manifest.webmanifest",
          ].includes(f) ||
          f.startsWith("src/") ||
          f.startsWith("icons/"),
      );
    // The fixed fixture revision is the last published pre-foundation release.
    for (const file of files) {
      await mkdir(join(root, file, ".."), { recursive: true });
      await writeFile(
        join(root, file),
        execFileSync("git", ["show", revision + ":" + file]),
      );
    }
    const types = {
      ".js": "text/javascript",
      ".css": "text/css",
      ".html": "text/html",
      ".png": "image/png",
      ".svg": "image/svg+xml",
      ".webmanifest": "application/manifest+json",
    };
    server = http.createServer(async (req, res) => {
      try {
        const name =
          new URL(req.url, "http://localhost").pathname.replace(/^\//, "") ||
          "index.html";
        const data = await readFile(join(root, name));
        const ext = "." + name.split(".").at(-1);
        res.writeHead(200, {
          "Content-Type": types[ext] || "application/octet-stream",
          "Cache-Control": name === "index.html" ? "no-cache" : "max-age=600",
        });
        res.end(data);
      } catch {
        res.writeHead(404);
        res.end();
      }
    });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    browser = await chromium.launch(
      process.env.PLAYWRIGHT_BUNDLED
        ? { headless: true }
        : { executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] },
    );
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const url = "http://127.0.0.1:" + server.address().port;
    await page.goto(url);
    for (let i = 0; i < 15; i++) await page.locator("#gather").click();
    if (await page.locator('[data-view="build"]').count())
      await page.locator('[data-view="build"]').click();
    await page.locator('[data-buy="fire"]').click();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    const previousKey =
      revision === "9e290e8" ? "world-zero-mammal-v2" : "world-zero-mammal";
    assert.ok(
      await page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)).owned.fire === 1,
        previousKey,
      ),
    );

    for (const file of [
      "index.html",
      "style.css",
      "eras.css",
      "discovery.css",
      "intelligence.css",
      "executive.css",
      "interstellar.css",
      "sw.js",
    ])
      await cp(file, join(root, file));
    await cp("src", join(root, "src"), { recursive: true });
    await page.reload();
    await page.locator('[data-view="build"]').waitFor();
    await page.locator('[data-view="build"]').click();
    assert.match(
      await page.locator('[data-buy="fire"]').innerText(),
      /Owned 1/,
    );
    await page.waitForFunction(
      () =>
        JSON.parse(localStorage.getItem("world-zero-mammal") || "null")
          ?.version === 8,
    );
    assert.equal(
      await page.evaluate(
        () => JSON.parse(localStorage.getItem("world-zero-mammal")).version,
      ),
      8,
    );
    assert.deepEqual(errors, []);
    await page.context().setOffline(true);
    await page.reload();
    await page.locator("#gather").click();
    assert.equal(await page.locator(".sidebar nav button").count(), 5);
    console.log(
      "Published " +
        revision +
        " → v8 upgrade passed: cached modules, migrated progress and offline reboot.",
    );
  } finally {
    await browser?.close();
    await new Promise((resolve) =>
      server ? server.close(resolve) : resolve(),
    );
    await rm(root, { recursive: true, force: true });
  }
}
