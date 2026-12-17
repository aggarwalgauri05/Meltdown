import test from "node:test";
import assert from "node:assert/strict";
import { add, bill, sample, delivery, cod } from "./src/shop.ts";
test("strict thresholds", () => {
  assert.equal(delivery(999), 49);
  assert.equal(delivery(1000), 0);
  assert(cod(4999.99));
  assert(!cod(5000));
});
test("one capped discount after markdown", () => {
  assert.equal(bill(sample, "CHILL20").total, 790.6);
  assert.equal(bill([...sample, ...sample], "CHILL20").saving, 300);
  assert.equal(bill(sample, "SUMMER").saving, 0);
  assert.equal(bill(sample.slice(1), "CHILL20").saving, 0);
});
test("size is part of identity", () => {
  assert.equal(add(sample, sample[0])[0].q, 2);
  assert.equal(add(sample, { ...sample[0], size: 1 }).length, 4);
});
