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
  spentPence: number;
  nudgeTotalPounds: number;
  leftPence: number;
  /** Whole number, 0 to 100 */
  percent: number;
  allReached: boolean;
};

export function monthTotals(spending: Spending, spent: SpentPence = {}): MonthTotals {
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

  const spentPence = rows.reduce((sum, r) => sum + r.spentPence, 0);
  const nudgeTotalPounds = rows.reduce((sum, r) => sum + r.nudgeAtPounds, 0);
  const nudgeTotalPence = nudgeTotalPounds * 100;

  return {
    categories: rows,
    spentPence,
    nudgeTotalPounds,
    leftPence: Math.max(0, nudgeTotalPence - spentPence),
    percent: nudgeTotalPence > 0 ? Math.min(100, Math.round((spentPence / nudgeTotalPence) * 100)) : 0,
    allReached: rows.length > 0 && rows.every((r) => r.reached),
  };
}
