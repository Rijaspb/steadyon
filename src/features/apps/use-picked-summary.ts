import { savedSelection } from "@/features/apps/screen-time";
import { useSetup } from "@/features/setup/provider";

import { pickedSummary } from "./picked";

/** The "N apps picked" sentence for the spending page, the paywall and the plus pop-up. */
export function usePickedSummary() {
  const { pickedCount } = useSetup();
  // What this phone has saved tells apart "2 apps" from "only categories" (counts only, no names).
  return pickedSummary(pickedCount, savedSelection());
}
