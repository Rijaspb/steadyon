// Reads orders from Supabase. Row-level security makes sure users only see their own rows.
// Only the amount, the shop name, the category, the date and the source are stored.
import { requireSupabase } from "@/features/auth/client";
import { categories, type CategoryId } from "@/features/categories";

import type { MonthSpent, Order } from "./types";

const known = categories.map((c) => c.id) as string[];

/** This month's totals per category, worked out by the database in UK time. */
export async function fetchMonthSpent(): Promise<MonthSpent> {
  const { data, error } = await requireSupabase().rpc("month_totals");
  if (error) throw error;

  const byCategory: Partial<Record<CategoryId, number>> = {};
  let totalPence = 0;
  let orderCount = 0;
  for (const row of data ?? []) {
    const pence = Number(row.total_pence);
    totalPence += pence;
    orderCount += Number(row.order_count);
    if (known.includes(row.category)) byCategory[row.category as CategoryId] = pence;
  }
  return { byCategory, totalPence, orderCount };
}

/** The newest orders, from any month. */
export async function fetchRecentOrders(limit = 10): Promise<Order[]> {
  const { data, error } = await requireSupabase()
    .from("orders")
    .select("id, merchant, amount_pence, ordered_at, category, source")
    .order("ordered_at", { ascending: false })
    .limit(limit);
  if (error) throw error;

  return data.map((row) => ({
    id: row.id,
    merchant: row.merchant,
    amountPence: row.amount_pence,
    orderedAt: row.ordered_at,
    category: (known.includes(row.category) ? row.category : "other") as Order["category"],
    source: row.source === "screenshot" ? "screenshot" : "manual",
  }));
}
