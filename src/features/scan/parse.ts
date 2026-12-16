// Turns the lines read from a screenshot into the shop, amount, day and category of one order.
// Simple rules, no AI. The user checks everything before it is saved.
import type { CategoryId } from "@/features/categories";

import { findDay } from "./dates.ts";
import { joinRows, type TextLine } from "./lines.ts";
import { findMerchant, type Merchant } from "./merchants.ts";
import { amountsIn, bareAmountsIn, isOnlyMoney } from "./money.ts";

export type ScannedOrder = {
  /** A known shop's name, or null. */
  shop: string | null;
  amountPence: number | null;
  /** A UK day like "2026-12-16". Today if none was found. */
  day: string;
  category: CategoryId | null;
};

/** Above this it is probably not a takeaway or a shopping order: the user can type it. */
const MAX_SCANNED_PENCE = 50_000;

const DELIVERY_APPS = ["Uber Eats", "Deliveroo", "Just Eat"];

// How much we trust a line's amount. Lower is better.
const PAID = 1;
const TOTAL = 2;
const BY_SHOP = 3;
const ANY = 4;
const NEVER = 0;

/** What the words on a line say about its amount. null if they say nothing. */
function rankOfWords(row: string): number | null {
  // "Total (incl. delivery)" is still the total.
  const words = row.toLowerCase().replace(/\b(incl\.?|including|includes)\s+[a-z]+(\s+(fee|charge)s?)?/g, "");
  if (
    /\b(sub[\s-]?total|delivery|service (fee|charge)s?|tips?|saving|savings|saved|discount|voucher|promo\w*|refund(ed)?|credit(?!\s*card)|balance|available|off)\b/.test(
      words,
    )
  ) {
    return NEVER;
  }
  if (/\b(paid|charged)\b/.test(words)) return PAID;
  if (/\b(total|to pay)\b/.test(words)) return TOTAL;
  return null;
}

type Candidate = { pence: number; rank: number };

function findAmount(rows: readonly string[]): number | null {
  const candidates: Candidate[] = [];
  // Words on a line with no amount that belong to the amount on the next line.
  let carried: number | null = null;
  let labelsInARow = 0;
  let shopJustAbove = false;

  for (const row of rows) {
    const words = rankOfWords(row);
    let amounts = amountsIn(row);
    if (amounts.length === 0 && (words === PAID || words === TOTAL)) amounts = bareAmountsIn(row);
    const isShop = findMerchant(row) !== undefined;

    if (amounts.length === 0) {
      labelsInARow = words === null ? 0 : labelsInARow + 1;
      // A column of labels ("Subtotal", "Delivery", "Total") cannot be matched to amounts by order.
      carried = labelsInARow === 1 ? words : null;
      shopJustAbove = isShop;
      continue;
    }

    const fromAbove = isOnlyMoney(row) ? carried : null;
    const rank = words ?? fromAbove ?? (isShop || (shopJustAbove && isOnlyMoney(row)) ? BY_SHOP : ANY);
    if (rank !== NEVER) for (const pence of amounts) candidates.push({ pence, rank });
    carried = null;
    labelsInARow = 0;
    shopJustAbove = false;
  }

  const sensible = candidates.filter((c) => c.pence > 0 && c.pence <= MAX_SCANNED_PENCE);
  if (sensible.length === 0) return null;
  const best = Math.min(...sensible.map((c) => c.rank));
  const top = sensible.filter((c) => c.rank === best);
  // Labelled totals: the lower one on the page, usually after discounts. Otherwise the largest.
  return best === ANY ? Math.max(...top.map((c) => c.pence)) : top[top.length - 1].pence;
}

/** The first known shop, except that a delivery app wins: that is who was paid. */
function findShop(rows: readonly string[]): Merchant | undefined {
  const found = rows.map((row) => findMerchant(row)).filter((m) => m !== undefined);
  return found.find((m) => DELIVERY_APPS.includes(m.name)) ?? found[0];
}

/** Reads one order from the lines of a screenshot. `today` is the UK day. */
export function readOrder(lines: readonly TextLine[], today: string): ScannedOrder {
  const rows = joinRows(lines);
  const merchant = findShop(rows);
  const hasFees = rows.some((row) => /\b(delivery|service) (fee|charge)s?\b/i.test(row));

  return {
    shop: merchant?.name ?? null,
    amountPence: findAmount(rows),
    day: findDay(rows, today),
    // A shop we do not know that charges delivery or service fees is almost always a takeaway.
    category: merchant?.category ?? (hasFees ? "takeaway" : null),
  };
}

/** A date alone is not worth filling in the form for. */
export const foundSomething = (order: ScannedOrder) => order.shop !== null || order.amountPence !== null;
