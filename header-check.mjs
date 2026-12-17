import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
for (const width of [360, 768, 1440]) {
  const p = await browser.newPage({
    viewport: { width, height: 900 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(3500);
  await p.goto("file://" + process.cwd() + "/dist/index.html");
  const hit = (name) => p.getByRole("button", { name, exact: true }).click();
  const signature = () =>
    p
      .locator("header button")
      .evaluateAll((bs) => bs.map((b) => [b.textContent, b.offsetWidth]));
  const initial = await signature();
  await hit("Offers");
  await p.locator(".ticket").first().waitFor();
  assert.equal(await p.locator(".ticket").count(), 6);
  assert.equal(await p.locator(".ticket .cta:disabled").count(), 6);
  assert.deepEqual(await signature(), initial);
  await p.screenshot({
    path: "test-results/" + width + "/offers-empty.png",
    fullPage: true,
  });
  await hit("Explore flavours");
  await p.locator(".flavour").first().waitFor();
  assert.deepEqual(await signature(), initial);
  await hit("Bag (0)");
  await p.locator(".empty").waitFor();
  assert.deepEqual(await signature(), initial);
  if (width === 1440) {
    for (const [name, id] of [
      ["The factory", "factory"],
      ["Reviews", "reviews"],
    ]) {
      await hit(name);
      await p.waitForFunction(
        (id) =>
          Math.abs(
            document.getElementById(id)?.getBoundingClientRect().top - 96,
          ) < 5,
        id,
      );
      await hit("Offers");
      await p.locator(".ticket").first().waitFor();
    }
  }
  console.log(width, "passed");
  await p.close();
}
await browser.close();
