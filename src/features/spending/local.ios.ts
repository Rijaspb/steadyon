// iPhone version: a copy kept in our App Group, so the shield can read it later and so the
// numbers are still there if Supabase cannot be reached. Supabase is the source of truth.
import { library } from "@/features/apps/library";

import { loadFromMemory, saveToMemory } from "./memory";
import type { Spending } from "./types";

const KEY = "steadyon-spending";

export async function saveLocalSpending(spending: Spending): Promise<void> {
  if (!library) return saveToMemory(spending); // Expo Go has no App Group.
  library.userDefaultsSet(KEY, spending);
}

export async function loadLocalSpending(): Promise<Spending> {
  if (!library) return loadFromMemory();
  return library.userDefaultsGet<Spending>(KEY) ?? {};
}
