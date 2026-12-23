import assert from "node:assert/strict";
import { test } from "node:test";
import { LAST_DATE, base20, fromJulianDay, julianDay, mayanDate } from "../lib/mayan.ts";

const show = (y: number, m: number, d: number) => {
  const r = mayanDate(y, m, d);
  return `${r.longCount} ${r.tzolkin} ${r.haab}`;
};

test("known dates", () => {
  assert.equal(show(2012, 12, 21), "13.0.0.0.0 4 Ahau 3 Kankin");
  assert.equal(show(2026, 12, 23), "13.0.14.3.15 10 Men 8 Kankin");
  assert.equal(mayanDate(2027, 10, 4).longCount, "13.0.15.0.0");
});

test("the calendar round returns after 52 years", () => {
  const next = mayanDate(2078, 12, 10);
  assert.equal(`${next.tzolkin} ${next.haab}`, "10 Men 8 Kankin");
});

test("the converter's last date still fits in five places", () => {
  const [y, m, d] = LAST_DATE.split("-").map(Number);
  assert.equal(mayanDate(y, m, d).longCount, "19.19.19.17.19");
});

test("Julian days convert both ways", () => {
  for (let day = julianDay(1, 1, 1); day < julianDay(4773, 1, 1); day += 97) {
    assert.equal(julianDay(...fromJulianDay(day)), day);
  }
  assert.deepEqual(fromJulianDay(julianDay(2024, 2, 29)), [2024, 2, 29]);
});

test("base 20", () => {
  assert.deepEqual(base20(47, 2), [2, 7]);
  assert.deepEqual(base20(13, 2), [0, 13]);
  assert.equal(base20(20 ** 7).length, 8);
  assert.equal(base20(20 ** 7 * 2 - 1)[0], 1);
});
