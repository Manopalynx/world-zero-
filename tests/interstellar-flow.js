import assert from "node:assert/strict";
import { engine as e, SAVE_KEY } from "../src/engine.js";
import { planetary } from "./stellar-fixtures.js";
export async function interstellarFlow(page, url, label = "interstellar") {
  await page.clock.install();
  const touch = async (l) =>
    (await page.evaluate(() => matchMedia("(pointer:coarse)").matches))
      ? l.tap()
      : l.click();
  const saved = () =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)), SAVE_KEY);
  const seed = async (s, away = 0) => {
    await page.goto(url + "/seed");
    await page.evaluate(
      ({ s, key, away }) => {
        s.last = Date.now() - away * 1000;
        localStorage.clear();
        localStorage.setItem(key, JSON.stringify(s));
      },
      { s, key: SAVE_KEY, away },
    );
    await page.goto(url);
    await page.locator("#gather").waitFor();
  };
  const panel = async (name) => {
    await touch(page.locator('[data-view="empire"]'));
    await touch(page.locator(`[data-panel="${name}"]`));
  };
  const tab = async (name) =>
    touch(page.locator(`[data-star-tab="${name}"]`).last());
  const noOverflow = async () =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      label + " overflow",
    );
  const order = async (kind, attr = "") => {
    await touch(page.locator(`[data-star-review="${kind}"]${attr}`).first());
    assert.ok(await page.locator("[data-star-confirm]").isEnabled());
    await touch(page.locator("[data-star-confirm]"));
  };
  const fast = async (seconds) => {
    await page.clock.fastForward(seconds * 1000);
  };
  const s = planetary({ completeScience: true });
  s.stellar.worlds.s0.materials = 2000;
  s.stellar.stats.materialProduced = 2000;
  for (const k in s.policies) s.policies[k] = false;
  e.buyDecor(s, "aquarium");
  await seed(s);
  await touch(page.locator('[data-goto="stellar"]').first());
  await tab("fleets");
  await order("vessel", '[data-vessel="explorer"]');
  await fast(121);
  await page.locator("#stellar-home-name").fill("Coconut Prime");
  await page.locator("#stellar-civilisation-name").fill("The Warm Worlds");
  await page.locator("#stellar-executive-title").fill("Emperor");
  await page.locator('[name="stellar-identity"][value="commonwealth"]').check();
  await touch(page.locator("[data-star-departure-review]"));
  assert.match(
    await page.locator("#dialog").innerText(),
    /lasting political identity/,
  );
  await touch(page.locator("[data-star-confirm-departure]"));
  assert.match(await page.locator("#dialog").innerText(), /Emperor/);
  assert.match(await page.locator("#dialog").innerText(), /Coconut Prime/);
  await touch(page.locator('#dialog [data-goto="stellar"]'));
  assert.equal(
    await page.locator("body").getAttribute("data-era"),
    "interstellar",
  );
  await touch(page.locator('[data-star-zoom="0.2"]'));
  assert.ok((await saved()).stellar.zoom > 1);
  await fast(500);
  assert.equal((await saved()).stellar.stats.surveys, 1);
  await noOverflow();
  await touch(page.locator('.stellar-list [data-star-system="s1"]'));
  await order("investigate");
  await fast(421);
  await touch(page.locator('[data-star-discovery="s1"]'));
  await touch(page.locator('[data-star-decision="preserve"]'));
  assert.equal((await saved()).stellar.systems.s1.anomaly, "complete");
  await tab("fleets");
  await order("vessel", '[data-vessel="colony"]');
  await fast(121);
  await tab("map");
  await touch(page.locator('.stellar-list [data-star-system="s1"]'));
  await order("colonise");
  await fast(500);
  assert.equal((await saved()).stellar.stats.colonies, 1);
  await tab("fleets");
  await order("vessel", '[data-vessel="logistics"]');
  await fast(121);
  await order("route");
  await fast(800);
  let state = await saved();
  assert.ok(state.stellar.stats.deliveries >= 3);
  assert.ok(state.stellar.stats.materialDelivered >= 300);
  await tab("colonies");
  await touch(page.locator('[data-star-review="develop"][data-system="s1"]'));
  await page
    .locator('[data-star-field="specialisation"]')
    .selectOption("science");
  await touch(page.locator("[data-star-confirm]"));
  await fast(301);
  assert.equal((await saved()).stellar.worlds.s1.specialisation, "science");
  await order("relay", '[data-system="s1"]');
  await fast(241);
  assert.ok((await saved()).stellar.worlds.s1.relay);
  await noOverflow();
  await page
    .locator(".stellar-colony-grid")
    .screenshot({ path: `test-results/${label}-colonies.png` });
  await panel("directorate");
  await touch(page.locator('[data-ai-review="stellar_survey"]').first());
  await touch(page.locator('[data-ai-authorise="stellar_survey"]'));
  await fast(1000);
  assert.ok((await saved()).stellar.stats.programmes >= 1);
  await panel("stellar");
  await tab("personal");
  await touch(page.locator('[data-star-personal="ship"]'));
  await touch(
    page.locator('[data-star-personal="upgrade"][data-star-id="bath"]'),
  );
  await touch(page.locator('[data-star-personal="visit"][data-star-id="s1"]'));
  assert.ok((await saved()).stellar.personal.journey);
  await fast(500);
  state = await saved();
  assert.equal(state.stellar.personal.location, "s1");
  assert.ok(state.experience.residence.owned.includes("aquarium"));
  await noOverflow();
  await page
    .locator(".stellar-personal")
    .screenshot({ path: `test-results/${label}-personal.png` });
  await panel("conversations");
  await touch(
    page.locator('[data-conversation="departure"][data-response="together"]'),
  );
  assert.equal(
    (await saved()).experience.conversations.departure.choice,
    "together",
  );
  state = await saved();
  let f = state.stellar.fleets.find(
    (f) => f.type === "explorer" && f.owner === "player",
  );
  for (const id of ["s3", "s6"]) {
    const o = e.stellarIssue(state, {
      kind: "survey",
      system: id,
      fleet: f.id,
    });
    assert.ok(o, "contact fixture survey " + id);
    e.tick(state, 2000);
  }
  assert.ok(state.stellar.npcs.find((n) => n.id === "cantors").contacted);
  await seed(state);
  await panel("stellar");
  await tab("diplomacy");
  await touch(
    page.locator('[data-star-diplomacy="exchange"][data-faction="cantors"]'),
  );
  await touch(
    page.locator('[data-star-treaty="nonaggression"][data-faction="cantors"]'),
  );
  await touch(page.locator('#dialog [data-star-diplomacy="nonaggression"]'));
  await touch(
    page.locator('[data-star-treaty="trade"][data-faction="cantors"]'),
  );
  assert.match(await page.locator("#dialog").innerText(), /three shipments/);
  await touch(page.locator('#dialog [data-star-diplomacy="trade"]'));
  state = await saved();
  assert.equal(
    state.stellar.npcs.find((n) => n.id === "cantors").tradeFunded,
    300000,
  );
  const before = state.stellar.stats.materialsGifted;
  await seed(state, 12 * 3600);
  assert.match(
    await page.locator("#dialog").innerText(),
    /Interstellar operations/,
  );
  assert.match(
    await page.locator("#dialog").innerText(),
    /No discovery response/,
  );
  await touch(page.locator('#dialog [data-action="close-dialog"]').first());
  state = await saved();
  assert.ok(state.stellar.stats.materialsGifted > before);
  assert.equal(state.stellar.homeName, "Coconut Prime");
  assert.equal(state.stellar.personal.location, "s1");
  assert.ok(state.experience.residence.owned.includes("aquarium"));
  assert.equal(state.experience.conversations.departure.choice, "together");
  assert.ok(e.valid(state));
  await panel("stellar");
  await tab("map");
  await noOverflow();
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  const dock = await page.locator("#persistent-resources").boundingBox();
  assert.ok(dock.y >= -1 && dock.y < 2);
  await page.screenshot({
    path: `test-results/${label}-map.png`,
    fullPage: true,
  });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.context().setOffline(true);
  await page.reload();
  await page.locator("#gather").waitFor();
  assert.ok(
    (await page.evaluate(() => caches.keys())).includes("mammal-v8.0.0"),
  );
  await panel("stellar");
  await noOverflow();
  assert.equal(
    (await saved()).stellar.stats.materialsGifted,
    state.stellar.stats.materialsGifted,
  );
  await page.context().setOffline(false);
  console.log(
    label +
      ": departure, identity, fogged map, fleet fitting/travel, discovery, colonisation, physical logistics, development, delegation, diplomacy, personal travel, persistence and offline cap/reboot passed.",
  );
}
