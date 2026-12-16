// The shops we know, with the words that identify them (lower case) and their category.
// Plain TypeScript so it is easy to test. The screenshot scan will reuse it.
import type { CategoryId } from "@/features/categories";

export type Merchant = { name: string; aliases: string[]; category: CategoryId };

export const merchants: readonly Merchant[] = [
  { name: "Uber Eats", aliases: ["uber eats", "ubereats", "uber *eats"], category: "takeaway" },
  { name: "Deliveroo", aliases: ["deliveroo", "roofoods"], category: "takeaway" },
  { name: "Just Eat", aliases: ["just eat", "just-eat", "justeat"], category: "takeaway" },
  { name: "McDonald's", aliases: ["mcdonald", "mcdonalds", "mcdonald's"], category: "takeaway" },
  { name: "Wetherspoon", aliases: ["wetherspoon", "jd wetherspoon", "spoons"], category: "takeaway" },
  { name: "KFC", aliases: ["kfc"], category: "takeaway" },
  { name: "Domino's", aliases: ["domino", "dominos", "domino's"], category: "takeaway" },
  { name: "Greggs", aliases: ["greggs"], category: "takeaway" },
  { name: "ASOS", aliases: ["asos"], category: "shopping" },
  { name: "Amazon", aliases: ["amazon", "amzn"], category: "shopping" },
];

/** Lower case, curly apostrophes made straight, extra spaces collapsed. */
export const normalise = (text: string) =>
  text.toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Finds a known shop in some text. Whole words only, so "amazon" is not found inside another word. */
export function findMerchant(text: string): Merchant | undefined {
  const clean = normalise(text);
  if (clean === "") return undefined;
  return merchants.find((merchant) =>
    merchant.aliases.some((alias) => new RegExp(`(^|[^a-z0-9])${escape(alias)}($|[^a-z0-9])`).test(clean)),
  );
}

/** Shops whose name starts with, or contains, what the user has typed. All of them if nothing is typed. */
export function suggestMerchants(text: string): readonly Merchant[] {
  const clean = normalise(text);
  if (clean === "") return merchants;
  return merchants.filter((m) => normalise(m.name).includes(clean) || m.aliases.some((a) => a.includes(clean)));
}
