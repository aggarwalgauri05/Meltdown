import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch();
for (const width of [360, 1440, 768]) {
  const p = await b.newPage({
    viewport: { width, height: width === 360 ? 800 : 900 },
    deviceScaleFactor: width === 360 ? 1 : 0.62,
  });
  p.on("pageerror", (err) => {
    throw err;
  });
  p.setDefaultTimeout(3600);
  const btn = (name) => p.getByRole("button", { name, exact: true });
  const hit = (name) => btn(name).click();
  await p.goto("file://" + process.cwd() + "/dist/index.html");
  await p.waitForTimeout(1500);
  await p.screenshot({
    path: "test-results/home" + width + ".png",
    fullPage: true,
  });
  await hit("Ring the service bell");
  await hit("Pause animations");
  await hit("Play animations");
  await hit("Next flavour");
  await p.getByLabel("Pistachio Panic size").selectOption("1");
  await hit("Add to bag · ₹489");
  await btn("Bag (1)").waitFor();
  await hit("Meltdown home");
  await hit("Find my flavour");
  await hit("Need a hug");
  await hit("Fruity");
  await hit("Add 125 ml · ₹299");
  await btn("Bag (2)").waitFor();
  await hit("Meltdown home");
  await hit("5 stars");
  await p.getByLabel("Your review").fill("Local test");
  await hit("Pin my review");
  await p.reload();
  await p.locator("blockquote").waitFor();
  assert.equal(await p.locator("footer").innerText(), "Made with ❤️ by Gauri");
  console.log(width, "passed");
  await p.close();
}
await b.close();
