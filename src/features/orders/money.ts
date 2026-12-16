// Typing an amount in pounds and turning it into whole pence without floats. Plain functions.

/** The most one order can be, in pence (£10,000). Above this is probably a typo. */
export const MAX_PENCE = 1_000_000;

/** Keeps digits and one dot, at most 5 digits before it and 2 after, without leading zeros. */
export function cleanAmount(text: string): string {
  const onlyDigitsAndDot = text.replace(/[^\d.]/g, "");
  const [whole = "", ...rest] = onlyDigitsAndDot.split(".");
  const pounds = whole.slice(0, 5).replace(/^0+(?=\d)/, "");
  if (rest.length === 0) return pounds;
  return `${pounds}.${rest.join("").slice(0, 2)}`;
}

/** "12.5" is 1250, "12.50" is 1250, ".5" is 50. null if there is nothing to read. */
export function parsePence(text: string): number | null {
  const clean = cleanAmount(text);
  if (clean === "" || clean === ".") return null;
  const [pounds = "", pence = ""] = clean.split(".");
  return Number(pounds || "0") * 100 + Number(pence.padEnd(2, "0") || "0");
}

/** What is wrong with the amount, in words, or "" if it is fine (or still empty). */
export function amountProblem(text: string): string {
  const pence = parsePence(text);
  if (pence === null) return "";
  if (pence <= 0) return "Enter more than £0";
  if (pence > MAX_PENCE) return "That looks too high. Check the amount.";
  return "";
}

/** Pence back into what the amount field shows: 2460 is "24.60", 1200 is "12". */
export function penceToText(pence: number): string {
  const pounds = Math.floor(pence / 100);
  const rest = pence % 100;
  return rest === 0 ? String(pounds) : `${pounds}.${String(rest).padStart(2, "0")}`;
}
