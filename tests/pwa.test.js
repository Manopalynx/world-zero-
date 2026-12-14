import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
test("every runtime module is included in the installable offline shell", async () => {
  const worker = await readFile("sw.js", "utf8");
  const cached = new Set(worker.match(/\.\/[^"\s]*/g));
  async function walk(dir) {
    for (const file of await readdir(dir, { withFileTypes: true })) {
      const path = dir + "/" + file.name;
      if (file.isDirectory()) await walk(path);
      else if (path.endsWith(".js"))
        assert.ok(cached.has("./" + path), "Missing offline module " + path);
    }
  }
  await walk("src");
  for (const asset of [
    "./",
    "./index.html",
    "./style.css",
    "./manifest.webmanifest",
    "./icons/mammal-180.png",
  ])
    assert.ok(cached.has(asset), "Missing offline asset " + asset);
});
test("iPhone installation metadata and PNG icons remain valid at a Pages subpath", async () => {
  const manifest = JSON.parse(await readFile("manifest.webmanifest", "utf8"));
  assert.equal(manifest.start_url, "./");
  assert.equal(manifest.scope, "./");
  assert.equal(manifest.display, "standalone");
  const html = await readFile("index.html", "utf8");
  assert.match(html, /apple-touch-icon/);
  assert.match(html, /viewport-fit=cover/);
  for (const icon of manifest.icons) {
    assert.ok(!icon.src.startsWith("/"));
    const bytes = await readFile(icon.src);
    assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  }
});
