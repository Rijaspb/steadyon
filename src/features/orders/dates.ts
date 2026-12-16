// Dates for orders, in UK time. Plain functions.
const dayFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/London",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const shortFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  day: "numeric",
  month: "short",
});

const shortWithYear = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** The UK calendar day of a moment, as "2026-12-16". */
export const ukDay = (date: Date | string): string => dayFormat.format(new Date(date));

/** The UK month of a moment, as "2026-12". */
export const ukMonth = (date: Date | string): string => ukDay(date).slice(0, 7);

/** The day before a "YYYY-MM-DD" day, worked out on the calendar (not by subtracting hours). */
export function dayBefore(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10);
}

/** "Today", "Yesterday", "13 Dec", or "13 Dec 2025" for another year. */
export function orderWhen(orderedAt: string, now: Date = new Date()): string {
  const day = ukDay(orderedAt);
  const today = ukDay(now);
  if (day === today) return "Today";
  if (day === dayBefore(today)) return "Yesterday";
  const sameYear = day.slice(0, 4) === today.slice(0, 4);
  return (sameYear ? shortFormat : shortWithYear).format(new Date(orderedAt));
}

/** The day after a "YYYY-MM-DD" day. */
export function dayAfter(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
}

/** Reads a typed UK date, "16/12/2026" (day first), into "2026-12-16". null if it is not a real date. */
export function parseUkDate(text: string): string | null {
  const match = /^\s*(\d{1,2})\s*[/.-]\s*(\d{1,2})\s*[/.-]\s*(\d{4})\s*$/.exec(text);
  if (!match) return null;
  const [day, month, year] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  const real = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return real && year >= 2000 ? date.toISOString().slice(0, 10) : null;
}

/**
 * When to store an order for a chosen UK day. Today keeps the current time; another day is stored
 * at 12:00 UTC, which is the same UK day all year, so it never slips into the wrong month.
 */
export function orderedAtFor(day: string, now: Date = new Date()): string {
  return day === ukDay(now) ? now.toISOString() : `${day}T12:00:00.000Z`;
}

/** "2026-12-16" as typed in the UK, "16/12/2026". */
export function toUkDateText(day: string): string {
  const [y, m, d] = day.split("-");
  return `${d}/${m}/${y}`;
}
