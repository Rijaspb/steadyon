// Sample numbers for the development-only "Show sample data" switch on Home. Never shown in production.
import type { Spending } from "@/features/spending/types";

import type { HomeOrder, SpentPence } from "./totals";

export const sampleSpending: Spending = {
  takeaway: { usualPounds: 120, nudgeAtPounds: 90 },
  shopping: { usualPounds: 80, nudgeAtPounds: 60 },
  games: { usualPounds: 40, nudgeAtPounds: 30 },
};

export const sampleSpent: SpentPence = { takeaway: 9000, shopping: 3200, games: 1000 };

// Two orders this month in the sample.
export const sampleMonth = { totalPence: 13200, orderCount: 2 };

export const sampleOrders: HomeOrder[] = [
  { id: "1", merchant: "Uber Eats", when: "Today", amountPence: 2460 },
  { id: "2", merchant: "Amazon", when: "Mon", amountPence: 1899 },
];
