import { Redirect } from "expo-router";

import { useSession } from "@/features/auth/session";
import { useSetup } from "@/features/setup/provider";
import { placeFor } from "@/features/setup/route";

const paths = { welcome: "/welcome", retry: "/setup-error", home: "/home", onboarding: "/apps" } as const;

export default function Index() {
  const { session } = useSession();
  const { status, onboardingDone } = useSetup();
  return <Redirect href={paths[placeFor(session, status, onboardingDone)]} />;
}
