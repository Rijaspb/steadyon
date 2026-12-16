/// <reference types="node" />
// Run with: npm test. All names and numbers in the example texts are made up.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { joinRows, type TextLine } from "./lines.ts";
import { amountsIn } from "./money.ts";
import { foundSomething, readOrder } from "./parse.ts";

const TODAY = "2026-12-16";

const lines = (...texts: string[]): TextLine[] => texts.map((text) => ({ text }));
const read = (...texts: string[]) => readOrder(lines(...texts), TODAY);
const fixture = (name: string) =>
  lines(...readFileSync(new URL(`./__fixtures__/${name}.txt`, import.meta.url), "utf8").split(/\r?\n/).filter(Boolean));

const expected: [name: string, shop: string, pence: number, day: string, category: string][] = [
  ["uber-eats", "Uber Eats", 1789, "2026-12-13", "takeaway"],
  ["just-eat", "Just Eat", 1648, "2026-12-12", "takeaway"],
  ["deliveroo", "Deliveroo", 2315, "2026-12-15", "takeaway"],
  ["mcdonalds", "McDonald's", 788, "2026-12-14", "takeaway"],
  ["greggs", "Greggs", 375, "2026-12-16", "takeaway"],
  ["amazon", "Amazon", 4297, "2026-12-02", "shopping"],
  ["monzo", "Deliveroo", 1840, "2026-12-16", "takeaway"],
  ["starling", "Just Eat", 2130, "2026-12-11", "takeaway"],
  ["barclays", "Amazon", 1299, "2026-12-08", "shopping"],
];

for (const [name, shop, amountPence, day, category] of expected) {
  test(`example: ${name}`, () => {
    assert.deepEqual(readOrder(fixture(name), TODAY), { shop, amountPence, day, category });
  });
}

test("money: the ways it is written", () => {
  const cases: [string, number[]][] = [
    ["£18.40", [1840]],
    ["£ 18.40", [1840]],
    ["£18", [1800]],
    ["18.40 GBP", [1840]],
    ["GBP 18.40", [1840]],
    ["-£18.40", [1840]],
    ["£-18.40", [1840]],
    ["£1,234.50", [123450]],
    ["£18,40", [1840]],
    ["£0.29", [29]],
    ["was £20.00 now £15.50", [2000, 1550]],
    ["Order 18.40", []],
  ];
  for (const [text, pence] of cases) assert.deepEqual(amountsIn(text), pence, text);
});

test("two totals: paid beats total, wherever it is", () => {
  assert.equal(read("Total paid £19.00", "Total £24.00").amountPence, 1900);
  assert.equal(read("Total £24.00", "You paid £19.00").amountPence, 1900);
});

test("two plain totals: the lower one, after the discount", () => {
  assert.equal(read("Total £24.00", "Discount -£5.00", "Total £19.00").amountPence, 1900);
});

test("never a subtotal, fee, tip, saving, refund or balance", () => {
  const order = read(
    "Sub total £30.00",
    "Delivery £3.00",
    "Service fee £1.00",
    "Tip £2.00",
    "Total savings £40.00",
    "Refunded £25.00",
    "Balance £400.00",
  );
  assert.equal(order.amountPence, null);
});

test("a refund label on the line above its amount", () => {
  assert.equal(read("Refund", "£9.00", "£7.00").amountPence, 700);
});

test("a total label on the line above its amount", () => {
  assert.equal(read("Item £30.00", "Order total", "£21.00").amountPence, 2100);
});

test("labels and amounts read as two columns: the largest amount", () => {
  assert.equal(read("Subtotal", "Delivery fee", "Total", "£16.00", "£2.50", "£18.50").amountPence, 1850);
});

test("no total words: the amount by the shop, else the largest", () => {
  assert.equal(read("Greggs £4.10", "£12.00").amountPence, 410);
  assert.equal(read("£4.10", "£12.00", "£2.00").amountPence, 1200);
});

test("a total written without £", () => {
  assert.equal(read("Total 18.40").amountPence, 1840);
});

test("amounts over £500 and £0 are left for the user", () => {
  assert.equal(read("Total £501.00").amountPence, null);
  assert.equal(read("Total £0.00").amountPence, null);
  assert.equal(read("Total £500.00").amountPence, 50000);
});

test("text in a different order", () => {
  const order = read("£14.20", "Total", "13 Dec", "Greggs");
  assert.equal(order.shop, "Greggs");
  assert.equal(order.amountPence, 1420);
  assert.equal(order.day, "2026-12-13");
});

test("positions join a label and an amount on the same row", () => {
  const pieces: TextLine[] = [
    { text: "Subtotal", x: 0, y: 100, height: 20 },
    { text: "Total", x: 0, y: 140, height: 20 },
    { text: "£16.00", x: 300, y: 102, height: 20 },
    { text: "£18.50", x: 300, y: 141, height: 20 },
  ];
  assert.deepEqual(joinRows(pieces), ["Subtotal  £16.00", "Total  £18.50"]);
  assert.equal(readOrder(pieces, TODAY).amountPence, 1850);
});

test("a delivery app wins over the restaurant", () => {
  assert.equal(read("McDonald's", "Your Uber Eats order").shop, "Uber Eats");
});

test("unknown shop with a delivery or service fee: Takeaways", () => {
  const order = read("Golden Wok", "Delivery fee £2.00", "Total £15.00");
  assert.equal(order.shop, null);
  assert.equal(order.category, "takeaway");
  assert.equal(read("Golden Wok", "Service fee £1.00").category, "takeaway");
});

test("unknown shop without fees: no category; a known shop keeps its own", () => {
  assert.equal(read("Corner Books", "Total £15.00").category, null);
  assert.equal(read("ASOS", "Delivery fee £2.00").category, "shopping");
});

test("dates", () => {
  const day = (text: string) => read(text).day;
  assert.equal(day("13 Dec"), "2026-12-13");
  assert.equal(day("Sun, 13th December 2025"), "2025-12-13");
  assert.equal(day("Dec 13"), "2026-12-13");
  assert.equal(day("13/11/2026"), "2026-11-13");
  assert.equal(day("Yesterday at 19:00"), "2026-12-15");
  assert.equal(day("Order today and save"), TODAY);
  assert.equal(day("Arriving 1 Dec"), TODAY);
  assert.equal(day("31/02/2026"), TODAY);
  assert.equal(day("20/12/2026"), TODAY); // a written future date
  assert.equal(day("Nothing here"), TODAY);
});

test("a December order read in January is last year", () => {
  assert.equal(readOrder(lines("28 Dec"), "2027-01-03").day, "2026-12-28");
});

test("nothing useful", () => {
  const order = read("Holiday photo", "13 Dec");
  assert.equal(foundSomething(order), false);
  assert.equal(foundSomething(read("Greggs")), true);
  assert.equal(foundSomething(readOrder([], TODAY)), false);
});
