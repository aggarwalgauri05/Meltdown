import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
const record = process.argv.includes("--video");
const browser = await chromium.launch();
for (const width of record ? [1440] : [360, 768, 1440]) {
  const viewport = { width, height: width === 360 ? 820 : 960 };
  const dir = "test-results/" + width;
  mkdirSync(dir, { recursive: true });
  const page = await browser.newPage({
    viewport,
    recordVideo: record ? { dir: "test-results", size: viewport } : undefined,
  });
  page.setDefaultTimeout(4200);
  page.on("pageerror", (err) => {
    throw err;
  });
  const wait = (delay = 1450) => page.waitForTimeout(record ? delay : 90);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const tap = async (locator) => {
    await locator.click();
    await wait();
  };
  const click = async (name) => tap(button(name));
  const shot = async (name) => {
    assert.equal(
      await page.locator("footer").innerText(),
      "Made with ❤️ by Gauri",
    );
    await page.waitForTimeout(850);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: dir + "/" + name + ".png", fullPage: true });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: dir + "/" + name + "-view.png" });
    console.log(width, name);
  };
  await page.goto("file://" + process.cwd() + "/dist/index.html");
  await shot("00-parlour");
  await click("Ring the service bell");
  if (record) {
    await click("The factory");
    await click("Next flavour");
    await click("Next flavour");
    await page
      .locator("#quiz")
      .evaluate((el) => el.scrollIntoView({ behavior: "smooth" }));
    await wait();
    await click("Need a hug");
    await click("Fruity");
    await click("Reviews");
    await wait();
    await click("Meltdown home");
  }
  await tap(page.getByRole("button", { name: "Get scooping" }));
  await shot("01-shop");
  await wait(3100);
  await click("Fruity");
  await click("All");
  await click("Save Strawberry Breakdown");
  await click("View Strawberry Breakdown");
  await click("250 ml");
  await click("125 ml");
  await click("Add to bag · ₹299");
  await click("Add Chocolate Therapy");
  await click("Add Pistachio Panic");
  await wait(2800);
  await click("Bag (3)");
  await page.reload();
  await shot("02-bag");
  await click("Increase Chocolate Therapy");
  await click("Decrease Chocolate Therapy");
  await page.getByLabel("Pistachio Panic size").selectOption("1");
  await wait();
  await click("Choose a coupon");
  await shot("03-offers");
  await tap(button("Reveal savings").first());
  await page.getByLabel("Coupon code").fill("oops");
  await tap(page.locator("form button"));
  await tap(page.locator(".ticket .cta").first());
  await page.locator(".line").first().waitFor();
  assert.match(await page.locator(".total").innerText(), /869.60/);
  await wait(3000);
  await click("Checkout");
  await click("Change");
  await click("Use address");
  await click("Card");
  await tap(page.locator("fieldset button").filter({ hasText: "Visa" }));
  await page.getByPlaceholder("123").focus();
  await wait();
  await click("Net banking");
  await click("HDFC");
  await click("UPI");
  await click("PhonePe");
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot("04-checkout");
  await page.getByPlaceholder("demo@upi").fill("fail@upi");
  await wait();
  await tap(page.locator(".pay .cta"));
  await page.getByRole("alert").waitFor();
  await wait();
  await page.getByPlaceholder("demo@upi").fill("demo@upi");
  await wait();
  await tap(page.locator(".pay .cta"));
  await page.locator(".receipt").waitFor();
  await page.waitForTimeout(1250);
  await shot("05-success");
  await wait(4300);
  await click("Continue shopping");
  await button("Bag (0)").waitFor();
  await page.close();
  if (record) console.log(await page.video().path());
}
await browser.close();
