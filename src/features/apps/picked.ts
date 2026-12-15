/** How many things the user has picked in Apple's list. Apple never tells us which. */
export type Picked = { apps: number; categories: number; websites: number };

export const nothingPicked: Picked = { apps: 0, categories: 0, websites: 0 };

/** Everything picked, counted as one each. */
export const pickedTotal = (picked: Picked) => picked.apps + picked.categories + picked.websites;

const words = [
  ["apps", "app", "apps"],
  ["categories", "category", "categories"],
  ["websites", "website", "websites"],
] as const;

/** For example "3 apps and 1 category selected". */
export function pickedLabel(picked: Picked) {
  const parts = words
    .filter(([key]) => picked[key] > 0)
    .map(([key, one, many]) => `${picked[key]} ${picked[key] === 1 ? one : many}`);

  return parts.length ? `${parts.join(" and ")} selected` : "No apps selected yet";
}
