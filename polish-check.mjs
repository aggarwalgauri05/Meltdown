import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
const browser = await chromium.launch();
for (const width of [360, 1440, 768]) {
  const p = await browser.newPage({
    viewport: { width, height: width === 360 ? 800 : 940 },
  });
  const dir = "test-results/" + width;
  mkdirSync(dir, { recursive: true });
  p.setDefaultTimeout(4500);
  p.on("pageerror", (err) => {
    throw err;
  });
  const hit = (name) => p.getByRole("button", { name, exact: true }).click();
  const shot = async (file) => {
    await p.waitForTimeout(650);
    await p.screenshot({ path: dir + "/" + file + ".png" });
  };
  await p.goto("file://" + process.cwd() + "/dist/index.html");
  if (width === 360) await p.getByRole("link", { name: "Flavours" }).click();
  else await hit("Get scooping");
  await hit("View Strawberry Breakdown");
  await hit("250 ml");
  await shot("preview");
  await p.keyboard.press("Escape");
  await hit("View Strawberry Breakdown");
  await hit("500 ml");
  await hit("Add to bag · ₹739");
  await hit("Bag (1)");
  await hit("Increase Strawberry Breakdown");
  await shot("cooler");
  await hit("Choose a coupon");
  await p.getByRole("button", { name: "Reveal savings" }).first().click();
  await shot("scratch");
  await p.locator(".ticket .cta").first().click();
  await hit("Checkout");
  await hit("Card");
  await hit("Visa •••• 1111");
  await p
    .locator(".plastic")
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  await shot("visa");
  await p.getByPlaceholder("123").focus();
  await shot("cvv");
  assert(await p.locator(".flipped").count());
  await p.locator(".pay .cta").click();
  await p.locator(".receipt").waitFor();
  await p.waitForTimeout(1650);
  await shot("truck");
  console.log(width, "passed");
  await p.close();
}
await browser.close();
