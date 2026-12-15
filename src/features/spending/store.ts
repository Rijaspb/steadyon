// The only place that knows where the spending is kept. Swap the inside for Supabase later.
// This is the browser version: in memory. Keep the exports the same as store.ios.ts.
import { loadFromMemory, saveToMemory } from "./memory";
import type { Spending } from "./types";

export async function saveSpending(spending: Spending): Promise<void> {
  saveToMemory(spending);
}

export async function loadSpending(): Promise<Spending> {
  return loadFromMemory();
}
