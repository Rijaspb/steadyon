// The copy of this month's totals kept on the phone (the browser version: in memory).
// Amounts, categories and the month only: no shop names, no app names.
// Keep the exports the same as local.ios.ts.
import type { CategoryId } from "@/features/categories";

export type MonthCopy = {
  /** UK month, for example "2026-12" */
  month: string;
  spentPence: Partial<Record<CategoryId, number>>;
  orderCount: number;
};

let saved: MonthCopy | null = null;

export async function saveLocalMonth(copy: MonthCopy): Promise<void> {
  saved = copy;
}

export async function loadLocalMonth(): Promise<MonthCopy | null> {
  return saved;
}
