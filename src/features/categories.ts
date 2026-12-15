import type { IconName } from "@/components/icon";

/** The kinds of spending the user chooses from. Orders also use "other". */
export const categories = [
  { id: "takeaway", name: "Takeaways", icon: "food" },
  { id: "shopping", name: "Shopping", icon: "bag" },
  { id: "games", name: "Games & in-app", icon: "games" },
] as const satisfies readonly { id: string; name: string; icon: IconName }[];

export type Category = (typeof categories)[number];
export type CategoryId = Category["id"];

export function categoryById(id: CategoryId): Category {
  return categories.find((category) => category.id === id) ?? categories[0];
}
