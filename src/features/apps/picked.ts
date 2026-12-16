/** How many things the user has picked in Apple's list. Apple never tells us which. */
export type Picked = { apps: number; categories: number; websites: number };

export const nothingPicked: Picked = { apps: 0, categories: 0, websites: 0 };

/**
 * The one number we store in `profiles.picked_apps_count`: how many apps were picked.
 * Apple also adds the categories of picked apps to the selection, so categories are not counted.
 */
export const pickedAppCount = (picked: Picked) => picked.apps;

/**
 * "N apps picked", the same on every screen. `apps` is the stored number. `onPhone` is what Apple's
 * saved selection on this phone says (when we can read it): if only categories or websites were
 * picked (0 apps), it says "N picked" with their count, so it never says "0 apps picked".
 */
export function pickedSummary(apps: number, onPhone?: Picked): { text: string; any: boolean } {
  if (apps > 0) return { text: `${apps} ${apps === 1 ? "app" : "apps"} picked`, any: true };
  const others = onPhone ? onPhone.categories + onPhone.websites : 0;
  if (others > 0) return { text: `${others} picked`, any: true };
  return { text: "No apps picked yet", any: false };
}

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
