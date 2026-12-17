import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch();
const p = await b.newPage({
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
});
p.setDefaultTimeout(4200);
const button = (name) => p.getByRole("button", { name, exact: true });
const click = (name) => button(name).click();
await p.goto("file://" + process.cwd() + "/dist/index.html");
await click("Bag (0)");
await click("Explore flavours");
await click("Search flavours");
await p.getByRole("textbox").fill("abcXYZ");
await click("All flavours");
await p.getByLabel("Sort flavours").selectOption("Discount");
await click("Add Strawberry Breakdown");
await p.getByLabel("Strawberry Breakdown size").selectOption("2");
await click("Add Strawberry Breakdown");
await click("Bag (2)");
await p.locator(".line select").first().selectOption("2");
assert.equal(await p.locator(".line").count(), 1);
await click("Remove Strawberry Breakdown");
await click("Undo");
await click("Checkout");
await click("Add address");
await p.getByText("Enter a 6-digit PIN code.").waitFor();
await click("Use saved address");
await click("Card");
await button("Mastercard •••• 4444").click();
assert(await p.locator(".pay .cta").isEnabled());
await click("Cash on delivery");
await p.locator(".pay .cta").click();
await p.getByText(/Due on delivery/).waitFor();
await click("Continue shopping");
await click(
  "Add trio of strawberry, chocolate and pistachio, 125 ml each for ₹927",
);
await click("Choose a coupon");
await p.getByLabel("Coupon code").fill("summer");
await p.locator("form button").click();
await p.getByRole("alert").waitFor();
await p.getByLabel("Coupon code").fill(" chill20 ");
await p.locator("form button").click();
await p.getByText("₹790.60").waitFor();
await click("Remove Strawberry Breakdown");
await p.getByText(/Coupon no longer applies/).waitFor();
for (let i = 0; i < 14; i++) await click("Increase Pistachio Panic");
await click("Checkout");
assert(await button("Cash on delivery").isDisabled());
console.log(
  "Passed search, merge, undo, demo card, address, cash, expiry, invalidation and COD cap",
);
await b.close();
