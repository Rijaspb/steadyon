// Home numbers as plain functions. Money is whole pence for what was spent, whole pounds for nudges.
import { categories, type CategoryId } from "@/features/categories";
import type { Spending } from "@/features/spending/types";

export type SpentPence = Partial<Record<CategoryId, number>>;

export type HomeOrder = { id: string; merchant: string; when: string; amountPence: number };

export type CategoryTotal = {
  id: CategoryId;
  name: string;
  icon: (typeof categories)[number]["icon"];
  spentPence: number;
  nudgeAtPounds: number;
  /** 0 to 1 */
  progress: number;
  reached: boolean;
};

export type MonthTotals = {
  categories: CategoryTotal[];
  /** Everything spent this month, in any category. */
  spentPence: number;
  /** How many orders this month, in any category. */
  orderCount: number;
  nudgeTotalPounds: number;
  leftPence: number;
  /** Whole number, 0 to 100 */
  percent: number;
  allReached: boolean;
};

/**
 * `spent` is what was spent per category. The total at the top counts every order this month
 * (`all`, or the sum of `spent`); the ring, "left" and the cards use only the categories that
 * have a nudge amount.
 */
export function monthTotals(
  spending: Spending,
  spent: SpentPence = {},
  all?: { totalPence: number; orderCount: number },
): MonthTotals {
  const rows: CategoryTotal[] = categories.flatMap((c) => {
    const saved = spending[c.id];
    if (!saved) return [];
    const spentPence = spent[c.id] ?? 0;
    const nudgePence = saved.nudgeAtPounds * 100;
    return [
      {
        id: c.id,
        name: c.name,
        icon: c.icon,
        spentPence,
        nudgeAtPounds: saved.nudgeAtPounds,
        progress: nudgePence > 0 ? Math.min(1, spentPence / nudgePence) : 0,
        reached: nudgePence > 0 && spentPence >= nudgePence,
      },
    ];
  });

  const trackedPence = rows.reduce((sum, r) => sum + r.spentPence, 0);
  const nudgeTotalPounds = rows.reduce((sum, r) => sum + r.nudgeAtPounds, 0);
  const nudgeTotalPence = nudgeTotalPounds * 100;

  return {
    categories: rows,
    spentPence: all?.totalPence ?? trackedPence,
    orderCount: all?.orderCount ?? 0,
    nudgeTotalPounds,
    leftPence: Math.max(0, nudgeTotalPence - trackedPence),
    percent: nudgeTotalPence > 0 ? Math.min(100, Math.round((trackedPence / nudgeTotalPence) * 100)) : 0,
    allReached: rows.length > 0 && rows.every((r) => r.reached),
  };
}
