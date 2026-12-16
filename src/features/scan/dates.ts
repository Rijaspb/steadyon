// Finds the day of an order in the text of a screenshot. Days are UK days like "2026-12-16".
import { dayBefore } from "../orders/dates.ts";

const MONTH =
  "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

const DAY_MONTH = new RegExp(String.raw`\b(\d{1,2})(?:st|nd|rd|th)?\s+${MONTH}\b(?:,?\s+(\d{4}))?`, "i");
const MONTH_DAY = new RegExp(String.raw`\b${MONTH}\s+(\d{1,2})(?:st|nd|rd|th)?\b(?!:)(?:,?\s+(\d{4}))?`, "i");
// Day first, always (UK).
const NUMBERS = /(?<![\d/])(\d{1,2})\/(\d{1,2})\/(\d{4}|\d{2})(?![\d/])/;

// Days that are not the day of the order.
const NOT_THE_ORDER = /\b(arriv\w*|estimated|expected|deliver(?:y)? by|returns?|expir\w*|valid|until|before)\b/i;
const ABOUT_THE_ORDER = /\b(order(?:ed)?|placed|delivered|paid|date)\b/i;

/** "2026-12-16", or null if there is no such day. */
function toDay(year: number, month: number, day: number): string | null {
  const date = new Date(Date.UTC(year, month - 1, day));
  const real = date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return real ? date.toISOString().slice(0, 10) : null;
}

/** A day without a year is the latest one that is not in the future. */
function lastSuch(today: string, month: number, day: number): string | null {
  const year = Number(today.slice(0, 4));
  const thisYear = toDay(year, month, day);
  return thisYear && thisYear <= today ? thisYear : toDay(year - 1, month, day);
}

function dayIn(line: string, today: string): string | null {
  const word = /\b(today|yesterday)\b/i.exec(line);
  // "Order today and save" is an advert: the word must start the line or sit on a line about the order.
  if (word && (word.index === 0 || /\b(ordered|placed|delivered|paid)\b/i.test(line))) {
    return word[1].toLowerCase() === "today" ? today : dayBefore(today);
  }

  const numbers = NUMBERS.exec(line);
  if (numbers) {
    const year = Number(numbers[3].length === 2 ? `20${numbers[3]}` : numbers[3]);
    return toDay(year, Number(numbers[2]), Number(numbers[1]));
  }

  const first = DAY_MONTH.exec(line);
  const second = first ? null : MONTH_DAY.exec(line);
  if (!first && !second) return null;
  const day = Number(first ? first[1] : second![2]);
  const month = MONTHS.indexOf((first ? first[2] : second![1]).slice(0, 3).toLowerCase()) + 1;
  const year = first ? first[3] : second![3];
  return year ? toDay(Number(year), month, day) : lastSuch(today, month, day);
}

/** The order's day, preferring a line about the order. Today if there is none, or it is in the future. */
export function findDay(rows: readonly string[], today: string): string {
  const usable = rows.filter((row) => !NOT_THE_ORDER.test(row));
  const ordered = [
    ...usable.filter((row) => ABOUT_THE_ORDER.test(row)),
    ...usable.filter((row) => !ABOUT_THE_ORDER.test(row)),
  ];
  for (const row of ordered) {
    const day = dayIn(row, today);
    if (day) return day <= today ? day : today;
  }
  return today;
}
