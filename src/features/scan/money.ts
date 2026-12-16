// Finds money in a line of text and turns it into whole pence without floats.

const POUNDS = String.raw`(\d{1,3}(?:,\d{3})+|\d+)`;
// "18.4" or "18.40", or "18,40" (a full stop read as a comma).
const PENCE = String.raw`(?:\.(\d{1,2})|,(\d{2}))?(?!\d)`;

const WITH_SIGN = new RegExp(String.raw`(?:£|\bGBP\b)\s*-?\s*${POUNDS}${PENCE}`, "gi");
const WITH_CODE = new RegExp(String.raw`(?<![\d.,£])${POUNDS}${PENCE}\s*GBP\b`, "gi");
// No £ at all. Only trusted next to words like "Total".
const BARE = /(?<![\d.,:/])(\d{1,4})\.(\d{2})(?![\d.,:/])/g;

const toPence = (pounds: string, pence = "") =>
  Number(pounds.replace(/,/g, "")) * 100 + Number(pence.padEnd(2, "0"));

/** Every amount written with £ or GBP, in pence. A minus sign is ignored. */
export function amountsIn(line: string): number[] {
  const found = [...line.matchAll(WITH_SIGN), ...line.matchAll(WITH_CODE)];
  return found.map((m) => toPence(m[1], m[2] ?? m[3]));
}

/** Numbers like "18.40" written without any currency sign. */
export function bareAmountsIn(line: string): number[] {
  return [...line.matchAll(BARE)].map((m) => toPence(m[1], m[2]));
}

/** True if the line is only an amount, such as "£18.40" or "-£3.00". */
export function isOnlyMoney(line: string): boolean {
  return amountsIn(line).length > 0 && !/[a-z]/i.test(line.replace(/GBP/gi, ""));
}
