// Reads orders from Supabase. Row-level security makes sure users only see their own rows.
// Only the amount, the shop name, the category, the date and the source are stored.
import { requireSupabase } from "@/features/auth/client";
import { categories, type CategoryId } from "@/features/categories";

import { dayAfter, dayBefore, ukDay } from "./dates";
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

export type NewOrder = {
  merchant: string;
  amountPence: number;
  /** ISO time */
  orderedAt: string;
  category: CategoryId;
  /** Only used when the order is first saved: editing never changes it. */
  source?: Order["source"];
};

/** Saves a new order, typed ("manual") or read from a screenshot. */
export async function insertOrder(order: NewOrder): Promise<void> {
  const client = requireSupabase();
  const { data: session, error: sessionError } = await client.auth.getSession();
  if (sessionError || !session.session) throw new Error("Not signed in.");

  const { error } = await client.from("orders").insert({
    user_id: session.session.user.id,
    merchant: order.merchant,
    amount_pence: order.amountPence,
    ordered_at: order.orderedAt,
    category: order.category,
    source: order.source ?? "manual",
  });
  if (error) throw error;
}

const escapeLike = (text: string) => text.replace(/[\\%_]/g, "\\$&");

/** Is there already an order with the same shop (any capitals), amount and UK day? */
export async function hasDuplicateOrder(merchant: string, amountPence: number, day: string): Promise<boolean> {
  // Look in a window a day either side, then compare the UK day exactly (clocks change in March and October).
  const { data, error } = await requireSupabase()
    .from("orders")
    .select("ordered_at")
    .ilike("merchant", escapeLike(merchant))
    .eq("amount_pence", amountPence)
    .gte("ordered_at", `${dayBefore(day)}T00:00:00Z`)
    .lt("ordered_at", `${dayAfter(dayAfter(day))}T00:00:00Z`);
  if (error) throw error;
  return data.some((row) => ukDay(row.ordered_at) === day);
}

/** Changes the shop, amount, date or category of an order. The source stays as it was. */
export async function updateOrderRemote(id: string, order: NewOrder): Promise<void> {
  const { data, error } = await requireSupabase()
    .from("orders")
    .update({
      merchant: order.merchant,
      amount_pence: order.amountPence,
      ordered_at: order.orderedAt,
      category: order.category,
    })
    .eq("id", id)
    .select("id");
  if (error) throw error;
  if (data.length === 0) throw new Error("That order was not found.");
}

export async function deleteOrderRemote(id: string): Promise<void> {
  const { data, error } = await requireSupabase().from("orders").delete().eq("id", id).select("id");
  if (error) throw error;
  if (data.length === 0) throw new Error("That order was not found.");
}
