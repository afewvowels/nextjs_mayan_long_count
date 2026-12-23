import assert from "node:assert/strict";
import { test } from "node:test";
import { LAST_DATE, base20, fromJulianDay, gregorian, julianDay, mayanDate, mayanDay, readLongCount } from "../lib/mayan.ts";

const show = (y: number, m: number, d: number) => {
  const r = mayanDate(y, m, d);
  return `${r.longCount} ${r.tzolkin} ${r.haab}`;
};

test("known dates", () => {
  assert.equal(show(2012, 12, 21), "13.0.0.0.0 4 Ajaw 3 K’ank’in");
  assert.equal(show(2026, 12, 23), "13.0.14.3.15 10 Men 8 K’ank’in");
  assert.equal(mayanDate(2027, 10, 4).longCount, "13.0.15.0.0");
});

test("the calendar round returns after 52 years", () => {
  const next = mayanDate(2078, 12, 10);
  assert.equal(`${next.tzolkin} ${next.haab}`, "10 Men 8 K’ank’in");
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

test("Long Counts carved on monuments", () => {
  const read = (text: string) => {
    const day = readLongCount(text);
    assert.equal(typeof day, "number");
    return `${gregorian(day as number)}, ${mayanDay(day as number).tzolkin} ${mayanDay(day as number).haab}`;
  };
  assert.equal(read("0.0.0.0.0"), "August 11, 3114 BC, 4 Ajaw 8 Kumk’u");
  assert.match(read("7.16.3.2.13"), /^December 6, 36 BC,/); // Chiapa de Corzo Stela 2
  assert.match(read("7.16.6.16.18"), /^September 1, 32 BC,/); // Tres Zapotes Stela C
  assert.equal(read("8.12.14.8.15"), "July 6, AD 292, 13 Men 3 Sip"); // Tikal Stela 29 (July 8 with correlation 584285)
  assert.match(read(" 13 0 14 3 15 "), /^December 23, 2026,/);
});

test("Long Counts that can't be read", () => {
  assert.equal(readLongCount("9.8.9.13"), "shape");
  assert.equal(readLongCount("9.8.x.13.0"), "shape");
  assert.equal(readLongCount("9.8.9.18.0"), "range");
  assert.equal(readLongCount("20.0.0.0.0"), "range");
});

test("base 20", () => {
  assert.deepEqual(base20(47, 2), [2, 7]);
  assert.deepEqual(base20(13, 2), [0, 13]);
  assert.equal(base20(20 ** 7).length, 8);
  assert.equal(base20(20 ** 7 * 2 - 1)[0], 1);
});
