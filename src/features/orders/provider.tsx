// This month's totals and the latest orders, loaded once after sign-in and shared with Home.
// Reloads when the app comes back to the front (so it moves on with the month).
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from "react";
import { AppState, Platform } from "react-native";

import { useSession } from "@/features/auth/session";

import { saveLocalMonth } from "./local";
import {
  deleteOrderRemote,
  fetchMonthSpent,
  fetchRecentOrders,
  hasDuplicateOrder,
  insertOrder,
  updateOrderRemote,
  type NewOrder,
} from "./remote";
import { noSpending, type MonthSpent, type Order } from "./types";
import { ukMonth } from "./dates";

type Stored = { userId: string | null; failed: boolean; month: MonthSpent; recent: Order[] };

export type OrdersStatus = "idle" | "loading" | "ready" | "error";

type Orders = {
  /** idle: signed out. loading: first load. error: could not be reached. */
  status: OrdersStatus;
  month: MonthSpent;
  /** The newest orders, from any month. */
  recent: Order[];
  /** True while "Try again" is asking Supabase. */
  retrying: boolean;
  reload: () => void;
  /** Saves a typed order, then reloads the totals and the list so Home is right straight away. */
  addOrder: (order: NewOrder) => Promise<void>;
  /** Changes an order, then reloads like `addOrder`. */
  updateOrder: (id: string, order: NewOrder) => Promise<void>;
  /** Deletes an order, then reloads like `addOrder`. */
  deleteOrder: (id: string) => Promise<void>;
  /** Is there already an order with the same shop, amount and UK day? */
  hasDuplicate: (merchant: string, amountPence: number, day: string) => Promise<boolean>;
};

/** Reads the totals and the latest orders, and keeps the phone's copy (amounts, categories, month) in step. */
async function loadAll() {
  const [month, recent] = await Promise.all([fetchMonthSpent(), fetchRecentOrders()]);
  saveLocalMonth({
    month: ukMonth(new Date()),
    spentPence: month.byCategory,
    orderCount: month.orderCount,
  }).catch(() => {});
  return { month, recent };
}

const OrdersContext = createContext<Orders | null>(null);

export function useOrders() {
  const orders = use(OrdersContext);
  if (!orders) throw new Error("useOrders must be used inside OrdersProvider.");
  return orders;
}

export function OrdersProvider({ children }: { children: ReactNode }) {
  const { session } = useSession();
  const userId = session?.user.id ?? null;
  const [stored, setStored] = useState<Stored>({ userId: null, failed: false, month: noSpending, recent: [] });
  const [attempt, setAttempt] = useState(0);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    loadAll()
      .then(({ month, recent }) => {
        if (cancelled) return;
        setStored({ userId, failed: false, month, recent });
        setRetrying(false);
      })
      .catch(() => {
        if (cancelled) return;
        // If we already have good numbers for this user, keep showing them.
        setStored((now) => (now.userId === userId && !now.failed ? now : { userId, failed: true, month: noSpending, recent: [] }));
        setRetrying(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId, attempt]);

  // Back to the front: look again (the month may have changed).
  useEffect(() => {
    if (Platform.OS === "web" || !userId) return;
    const subscription = AppState.addEventListener("change", (next) => {
      if (next === "active") setAttempt((n) => n + 1);
    });
    return () => subscription.remove();
  }, [userId]);

  // Make a change, then look again so Home is right straight away. If looking again fails, the
  // change is still saved and the next reload puts Home right.
  const changeThenReload = useCallback(
    async (change: () => Promise<void>) => {
      await change();
      try {
        const { month, recent } = await loadAll();
        setStored({ userId, failed: false, month, recent });
      } catch {
        setAttempt((n) => n + 1);
      }
    },
    [userId],
  );

  const addOrder = useCallback((order: NewOrder) => changeThenReload(() => insertOrder(order)), [changeThenReload]);
  const updateOrder = useCallback(
    (id: string, order: NewOrder) => changeThenReload(() => updateOrderRemote(id, order)),
    [changeThenReload],
  );
  const deleteOrder = useCallback((id: string) => changeThenReload(() => deleteOrderRemote(id)), [changeThenReload]);

  const status: OrdersStatus = !userId
    ? "idle"
    : stored.userId !== userId
      ? "loading"
      : stored.failed
        ? "error"
        : "ready";

  const value: Orders = {
    status,
    month: status === "ready" ? stored.month : noSpending,
    recent: status === "ready" ? stored.recent : [],
    retrying,
    reload: () => {
      setRetrying(true);
      setAttempt((n) => n + 1);
    },
    addOrder,
    updateOrder,
    deleteOrder,
    hasDuplicate: hasDuplicateOrder,
  };

  return <OrdersContext value={value}>{children}</OrdersContext>;
}
