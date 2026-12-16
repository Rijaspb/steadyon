// Where a visitor belongs, decided from the session and the saved setup. Plain function.
import type { Session } from "@supabase/supabase-js";

import type { SetupStatus } from "./provider";

export type Place = "welcome" | "retry" | "home" | "onboarding";

/**
 * - not signed in: welcome
 * - setup could not be loaded: the retry screen (never onboarding by mistake)
 * - onboarding finished (the user reached the paywall before): Home
 * - otherwise: onboarding
 * The paid check comes later.
 */
export function placeFor(session: Session | null, status: SetupStatus, onboardingDone: boolean): Place {
  if (!session) return "welcome";
  if (status === "error") return "retry";
  return onboardingDone ? "home" : "onboarding";
}
