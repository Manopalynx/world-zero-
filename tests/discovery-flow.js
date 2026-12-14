import assert from "node:assert/strict";
import { engine as e, SAVE_KEY } from "../src/engine.js";

export async function discoveryFlow(page, url, label = "discovery") {
  const activate = async (locator) => {
    if (await page.evaluate(() => matchMedia("(pointer: coarse)").matches))
      await locator.tap();
    else await locator.click();
  };
  const saved = () =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)), SAVE_KEY);
  const seed = async (s) => {
    s.last = Date.now();
    await page.goto(url + "/seed");
    await page.evaluate(
      ({ key, s }) => {
        localStorage.clear();
        localStorage.setItem(key, JSON.stringify(s));
      },
      { key: SAVE_KEY, s },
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
  const rgb = (text) =>
    text
      .match(/[\d.]+/g)
      .slice(0, 3)
      .map(Number);
  const luminance = (color) =>
    rgb(color)
      .map((v) => v / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      .reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) =>
    (Math.max(luminance(a), luminance(b)) + 0.05) /
    (Math.min(luminance(a), luminance(b)) + 0.05);
  const backgrounds = [];
  for (const [i, total] of [0, 1500, 25000, 2000000].entries()) {
    const s = e.fresh();
    s.total = s.money = total;
    s.owned.fire = 1;
    s.owned.forager = 2;
    if (i >= 1) {
      s.owned.farm = 2;
      s.owned.village = 2;
    }
    if (i >= 2) {
      s.owned.factory = 1;
      s.owned.grid = 1;
      s.owned.workshop = 1;
    }
    if (i === 3) {
      s.owned.chalk_hq =
        s.owned.research_lab =
        s.owned.automated_factory =
        s.owned.communications =
        s.owned.robotics_lab =
          1;
      s.corporate.residence = 1;
    }
    s.scientific.seenEras = e.catalog.eras.slice(0, i + 1).map((x) => x.id);
    await seed(s);
    await page.waitForTimeout(800); // Allow the bounded palette transition to settle.
    assert.equal(
      await page.locator("body").getAttribute("data-era"),
      e.catalog.eras[i].id,
    );
    assert.equal(await page.locator("#era-announcement").count(), 0);
    backgrounds.push(
      await page
        .locator("body")
        .evaluate((el) => getComputedStyle(el).backgroundColor),
    );
    const pairs = await page.evaluate(() => {
      const targets = [
        ".stat:not(:first-child)",
        ".stat:first-child .stat-note",
        ".gather",
        ".nav-btn.active",
        ".world-foot",
      ];
      return targets.map((selector) => {
        const el = document.querySelector(selector),
          style = getComputedStyle(el);
        let bg = el;
        while (
          bg &&
          getComputedStyle(bg).backgroundColor === "rgba(0, 0, 0, 0)"
        )
          bg = bg.parentElement;
        return {
          selector,
          ink: style.color,
          bg: getComputedStyle(bg).backgroundColor,
        };
      });
    });
    for (const p of pairs)
      assert.ok(
        contrast(p.ink, p.bg) >= 4.5,
        `${label} ${i} ${p.selector}: ${contrast(p.ink, p.bg)}`,
      );
    await noOverflow();
    await page.screenshot({
      path: `test-results/${label}-era-${i}.png`,
      fullPage: true,
    });
  }
  assert.equal(new Set(backgrounds).size, 4);
  const s = e.fresh();
  s.total = s.money = 1e8;
  s.science = 1e7;
  s.scientific.seenEras = e.catalog.eras.slice(0, 4).map((x) => x.id);
  s.research = e.catalog.research.filter((t) => !t.project).map((t) => t.id);
  s.owned.chalk_hq =
    s.owned.robotics_lab =
    s.owned.communications =
    s.owned.research_lab =
    s.owned.automated_factory =
      1;
  s.owned.farm = 2;
  s.owned.grid = 1;
  s.owned.bath = 1;
  for (const d of Object.values(s.corporate.departments)) {
    d.level = 2;
    d.active = true;
  }
  s.corporate.reserve = 1e8;
  s.corporate.scienceReserve = 1e7;
  s.events.soup = "share";
  s.events.founding = "innovation";
  await seed(s);
  assert.ok(
    (await page.locator(".landscape *").count()) < 1000,
    "Bounded scene detail",
  );
  const worldMutations = await page.evaluate(async () => {
    const svg = document.querySelector(".landscape");
    let changes = 0;
    const observer = new MutationObserver(
      (records) => (changes += records.length),
    );
    observer.observe(svg, { childList: true, subtree: true });
    await new Promise((resolve) => setTimeout(resolve, 1000));
    observer.disconnect();
    return changes;
  });
  assert.equal(
    worldMutations,
    0,
    "Normal economy ticks must not rebuild the environment",
  );
  await page.waitForFunction(
    () => document.querySelectorAll(".toast").length === 0,
  );
  await page.screenshot({
    path: `test-results/${label}-campus.png`,
    fullPage: true,
  });
  await activate(
    page.locator('[data-world-building="grid"] .world-hit').nth(1),
  );
  assert.match(
    await page.locator("#dialog").innerText(),
    /Municipal power grid/,
  );
  await activate(page.locator('[data-action="close-dialog"]').first());
  await activate(page.locator('[data-world-building="bath"]').first());
  assert.match(await page.locator("#dialog").innerText(), /Sacred soup spring/);
  await activate(page.locator('[data-action="close-dialog"]').first());
  await activate(page.locator('[data-world-building="research_lab"]').first());
  assert.match(
    await page.locator("#dialog").innerText(),
    /Laboratory capacity/,
  );
  await activate(page.locator('[data-inspect-goto="research"]'));
  await noOverflow();
  assert.equal(await page.locator('[data-tech="tools"]').count(), 0);
  await activate(page.locator("[data-toggle-completed]"));
  assert.ok(await page.locator('[data-tech="tools"]').isDisabled());
  await activate(page.locator("[data-toggle-completed]"));
  await activate(page.locator('[data-discipline="engineering"]'));
  assert.ok(await page.locator('[data-tech="materials_science"]').isVisible());
  assert.equal(await page.locator('[data-tech="genomics"]').count(), 0);
  await activate(page.locator('[data-tech="materials_science"]'));
  await page.locator('[data-project-card="materials_science"]').waitFor();
  await page
    .locator('[data-project-allocation="materials_science"]')
    .selectOption("2");
  await activate(page.locator('[data-project-pause="materials_science"]'));
  assert.match(
    await page.locator('[data-project-eta="materials_science"]').innerText(),
    /Paused/,
  );
  await activate(page.locator('[data-project-pause="materials_science"]'));
  await page.locator("#science-priority").selectOption("engineering");
  await page.screenshot({
    path: `test-results/${label}-programme.png`,
    fullPage: true,
  });
  await activate(page.locator(".research-map summary"));
  const node = page.locator('[data-tech-inspect="advanced_computing"]').first();
  await node.focus();
  await page.keyboard.press("Enter");
  assert.match(
    await page.locator("#dialog").innerText(),
    /Machines that process/,
  );
  await activate(page.locator('[data-action="close-dialog"]').first());
  await noOverflow();
  await activate(page.locator('[data-view="world"]'));
  await activate(page.locator('[data-world-building="chalk_hq"]').first());
  await activate(page.locator('[data-inspect-goto="automation"]'));
  assert.ok(await page.locator("#resource-reserve").isVisible());
  await activate(page.locator('[data-view="world"]'));
  await activate(page.locator('[data-world-building="farm"]').first());
  assert.match(
    await page.locator("#dialog").innerText(),
    /Botanical field notes/,
  );
  await activate(page.locator('[data-inspect-discipline="biology"]'));
  assert.ok(await page.locator('[data-tech="genomics"]').isVisible());
  assert.equal(
    await page.locator('[data-tech="materials_science"]').count(),
    0,
  );
  await activate(page.locator('[data-view="world"]'));
  await activate(page.locator("[data-world-chairman]").first());
  await activate(page.locator('[data-cosmetic="velvet_robe"]'));
  assert.match(
    await page.locator(".chairman-profile").innerText(),
    /Comfort 10/,
  );
  await noOverflow();
  await panel("chronicle");
  assert.match(
    await page.locator(".chronicle-list").last().innerText(),
    /Authorised Materials/,
  );
  assert.match(
    await page.locator(".chronicle-list").last().innerText(),
    /velvet robe/,
  );
  const downloadPromise = page.waitForEvent("download");
  await activate(page.locator("[data-export-chronicle]"));
  assert.equal(
    (await downloadPromise).suggestedFilename(),
    "mammal-chronicle.txt",
  );
  await activate(page.locator('[data-view="story"]'));
  await activate(page.locator('[data-start-activity="patterns"]'));
  await activate(page.locator('[data-activity-move="0"]'));
  assert.match(
    await page.locator(".activity-feedback").innerText(),
    /Try again/,
  );
  for (const answer of [2, 0, 1])
    await activate(page.locator(`[data-activity-move="${answer}"]`));
  assert.match(
    await page.locator(".activity-feedback").innerText(),
    /completed/,
  );
  assert.ok(
    await page.locator('[data-start-activity="patterns"]').isDisabled(),
  );
  await activate(page.locator('[data-start-activity="circuits"]'));
  for (const answer of [0, 1])
    await activate(page.locator(`[data-activity-move="${answer}"]`));
  assert.match(
    await page.locator(".activity-feedback").innerText(),
    /Circuit Workshop completed/,
  );
  await noOverflow();
  await page.reload();
  await page.locator("#gather").waitFor();
  const persisted = await saved();
  assert.equal(persisted.scientific.priority, "engineering");
  assert.equal(persisted.scientific.projects.materials_science.allocation, 2);
  assert.equal(persisted.chairman.equipped.robe, "velvet_robe");
  assert.equal(persisted.activities.records.circuits.completed, 1);
  // Return after a real saved absence: only this explicitly funded project may complete.
  await page.goto(url + "/seed");
  await page.evaluate((key) => {
    const x = JSON.parse(localStorage.getItem(key));
    x.last = Date.now() - 3600000;
    x.scientific.projects.materials_science.progress = 179;
    localStorage.setItem(key, JSON.stringify(x));
  }, SAVE_KEY);
  await page.goto(url);
  await page.locator("#dialog").waitFor();
  assert.match(
    await page.locator("#dialog").innerText(),
    /Materials for an unreasonable future/,
  );
  await activate(page.locator('[data-action="close-dialog"]').first());
  const returned = await saved();
  assert.ok(returned.research.includes("materials_science"));
  assert.equal(Object.keys(returned.scientific.projects).length, 0);
  assert.equal(
    returned.chronicle.filter(
      (x) => x.kind === "discovery" && x.subject === "materials_science",
    ).length,
    1,
  );
  assert.ok(!returned.research.includes("advanced_computing"));
  // A project completing while Story is already open must unlock its breakthrough,
  // including when another executive decision was already pending.
  const milestone = structuredClone(s);
  delete milestone.events.founding;
  assert.ok(e.research(milestone, "scientific_method"));
  milestone.scientific.projects.scientific_method.progress = 177;
  await seed(milestone);
  await activate(page.locator('[data-view="story"]'));
  await page
    .locator(
      '[data-event="experimental_breakthrough"][data-choice="replication"]',
    )
    .waitFor();
  await activate(
    page.locator(
      '[data-event="experimental_breakthrough"][data-choice="replication"]',
    ),
  );
  assert.match(
    await page.locator('[data-story="experimental_breakthrough"]').innerText(),
    /checking results/,
  );
  // New transitions are non-blocking and skippable; old reached eras were not replayed above.
  const edge = e.fresh();
  edge.money = edge.total = 1499;
  await seed(edge);
  await activate(page.locator("#gather"));
  await page.locator("#era-announcement").waitFor();
  await activate(page.locator("[data-dismiss-era]"));
  assert.equal(await page.locator("#era-announcement").count(), 0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.ok(
    await page
      .locator(".landscape")
      .evaluate((el) => getComputedStyle(el).animationName === "none"),
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  console.log(
    label +
      ": discovery flow passed — four palettes, contrast, projects, capacity, world inspection, cosmetics, chronicle export, reasoning activities, offline completion and transition accessibility.",
  );
}
