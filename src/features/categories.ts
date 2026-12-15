import type { IconName } from "@/components/icon";

/** The kinds of apps people tempt themselves with. Orders also use "other". */
export const categories = [
  { id: "takeaway", name: "Takeaways", icon: "food" },
  { id: "shopping", name: "Shopping", icon: "bag" },
  { id: "games", name: "Games & in-app", icon: "games" },
] as const satisfies readonly { id: string; name: string; icon: IconName }[];

export type Category = (typeof categories)[number];
export type CategoryId = Category["id"];

/** Until apps are picked per category, everything picked is one group. */
export const allApps = { id: "apps", name: "Your apps", icon: "grid" } as const;

export type SpendingKey = CategoryId | typeof allApps.id;

export function categoryById(id: SpendingKey): Category | typeof allApps {
  return categories.find((category) => category.id === id) ?? allApps;
}
