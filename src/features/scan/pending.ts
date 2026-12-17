// Hands what was read from a screenshot to the order form. In memory only (not in the page address),
// and cleared as soon as the form has it. Only the shop, amount, day and category: never the text.
import type { ScannedOrder } from "./parse.ts";

/** order: null when nothing useful was read. leftover: temporary copies found (should be 0). */
export type Scanned = { order: ScannedOrder | null; leftover: number };

let waiting: Scanned | null = null;

export function handToForm(scanned: Scanned) {
  waiting = scanned;
}

export const peekScanned = (): Scanned | null => waiting;

export function clearScanned() {
  waiting = null;
}
