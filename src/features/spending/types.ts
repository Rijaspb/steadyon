import type { SpendingKey } from "@/features/categories";

export type CategorySpending = {
  usualPounds: number;
  nudgeAtPounds: number;
  appCount: number;
};

/** Only categories that have apps are here. */
export type Spending = Partial<Record<SpendingKey, CategorySpending>>;
