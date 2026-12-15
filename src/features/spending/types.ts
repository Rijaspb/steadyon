import type { CategoryId } from "@/features/categories";

export type CategorySpending = {
  usualPounds: number;
  nudgeAtPounds: number;
};

/** Only the categories the user ticked are here. */
export type Spending = Partial<Record<CategoryId, CategorySpending>>;
