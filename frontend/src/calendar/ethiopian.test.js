import { test } from "node:test";
import assert from "node:assert/strict";
import { gregToEth, ethToGreg, validateEthDate, validateGregDate } from "./ethiopian.js";

test("5 Dec 2026 = Hidar 26, 2019", () => assert.deepEqual(gregToEth(2026, 12, 5), { y: 2019, m: 3, d: 26 }));
test("Ethiopian new year 2018 = 11 Sep 2025", () => assert.deepEqual(ethToGreg(2018, 1, 1), { y: 2025, m: 9, d: 11 }));
test("Ethiopian new year 2016 = 12 Sep 2023 (after leap)", () => assert.deepEqual(ethToGreg(2016, 1, 1), { y: 2023, m: 9, d: 12 }));
test("Genna 2018 = 7 Jan 2026", () => assert.deepEqual(gregToEth(2026, 1, 7), { y: 2018, m: 4, d: 29 }));
test("Pagume 6 exists in leap year 2015", () => assert.deepEqual(ethToGreg(2015, 13, 6), { y: 2023, m: 9, d: 11 }));
test("validates Ethiopian day and Pagume leap day", () => {
  assert.equal(validateEthDate(2015, 1, 31), "day");
  assert.equal(validateEthDate(2015, 13, 6), null);
  assert.deepEqual(ethToGreg(2015, 13, 6), { y: 2023, m: 9, d: 11 });
  assert.equal(validateEthDate(2016, 13, 6), "day");
});
test("validates Gregorian month lengths and leap years", () => {
  assert.equal(validateGregDate(2024, 2, 29), null);
  assert.equal(validateGregDate(1900, 2, 29), "day");
  assert.equal(validateGregDate(2024, 4, 31), "day");
});
test("validates supported year range", () => {
  assert.equal(validateEthDate(1899, 1, 1), "year");
  assert.equal(validateGregDate(2101, 1, 1), "year");
});
test("round trip 3000 days", () => {
  for (let i = 0; i < 3000; i++) {
    const g = new Date(Date.UTC(2020, 0, 1 + i)), y = g.getUTCFullYear(), m = g.getUTCMonth() + 1, d = g.getUTCDate();
    const e = gregToEth(y, m, d);
    assert.deepEqual(ethToGreg(e.y, e.m, e.d), { y, m, d });
  }
});
test("1 Jan 2020 = Tahsas 22, 2012", () => assert.deepEqual(gregToEth(2020, 1, 1), { y: 2012, m: 4, d: 22 }));
