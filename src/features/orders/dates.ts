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
