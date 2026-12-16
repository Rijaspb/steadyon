// The copy of the spending kept on the phone (the browser version: in memory).
// Supabase is the source of truth; see features/setup. Keep the exports the same as local.ios.ts.
import { loadFromMemory, saveToMemory } from "./memory";
import type { Spending } from "./types";

export async function saveLocalSpending(spending: Spending): Promise<void> {
  saveToMemory(spending);
}

export async function loadLocalSpending(): Promise<Spending> {
  return loadFromMemory();
}
