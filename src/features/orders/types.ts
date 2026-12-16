import type { CategoryId } from "@/features/categories";

export type Order = {
  id: string;
  merchant: string;
  amountPence: number;
  /** ISO time */
  orderedAt: string;
  category: CategoryId | "other";
  source: "manual" | "screenshot";
};

/** What was spent this month (UK time), from `month_totals()`. Whole pence. */
export type MonthSpent = {
  byCategory: Partial<Record<CategoryId, number>>;
  /** Everything this month, in any category (including "other"). */
  totalPence: number;
  orderCount: number;
};

export const noSpending: MonthSpent = { byCategory: {}, totalPence: 0, orderCount: 0 };
