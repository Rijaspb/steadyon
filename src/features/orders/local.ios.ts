// iPhone version: a copy of this month's totals in our App Group, so the shield can read it later.
// Amounts, categories and the month only: no shop names, no app names.
import { library } from "@/features/apps/library";

import type { MonthCopy } from "./local";

export type { MonthCopy };

const KEY = "steadyon-month";

let memory: MonthCopy | null = null; // Expo Go has no App Group.

export async function saveLocalMonth(copy: MonthCopy): Promise<void> {
  if (!library) {
    memory = copy;
    return;
  }
  library.userDefaultsSet(KEY, copy);
}

export async function loadLocalMonth(): Promise<MonthCopy | null> {
  if (!library) return memory;
  return library.userDefaultsGet<MonthCopy>(KEY) ?? null;
}
