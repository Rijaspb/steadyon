// The offer shown on the paywall. UI only for now.
// LATER: prices and the trial must come from the App Store (through RevenueCat), not typed text.

export const trialDays = 7;

export type PlanId = "yearly" | "monthly";

export type Plan = {
  id: PlanId;
  name: string;
  /** e.g. "£24.99 a year" */
  price: string;
  /** e.g. "£24.99 a year" after "then" in the small print */
  thenPrice: string;
  /** A second line under the price, if any. */
  extra?: string;
  /** A tag on the card, if any. */
  tag?: string;
};

export const plans: readonly Plan[] = [
  {
    id: "yearly",
    name: "Yearly",
    price: "£24.99 a year",
    thenPrice: "£24.99 a year",
    extra: "About £2.08 a month",
    tag: "Save 48%",
  },
  { id: "monthly", name: "Monthly", price: "£3.99 a month", thenPrice: "£3.99 a month" },
];

export const defaultPlan: PlanId = "yearly";

export const planById = (id: PlanId): Plan => plans.find((p) => p.id === id) ?? plans[0];

/** The day the free trial ends, e.g. "22 Dec 2026" (UK format, UK time). */
export function trialEndDate(today: Date = new Date()): string {
  const end = new Date(today.getTime());
  end.setDate(end.getDate() + trialDays);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Europe/London",
  }).format(end);
}

export const smallPrint = (plan: Plan) =>
  `${trialDays} days free, then ${plan.thenPrice}. Cancel anytime.`;
