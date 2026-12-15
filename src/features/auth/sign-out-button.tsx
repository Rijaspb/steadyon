import { Alert } from "react-native";

import { Button } from "@/components/button";
import { signOut } from "@/features/auth/sign-out";

/** Temporary, until the Settings screen exists. The welcome screen returns by itself. */
export function SignOutButton() {
  const onPress = () =>
    signOut().catch(() => Alert.alert("We couldn’t sign you out", "Please try again."));

  return <Button title="Sign out" variant="secondary" onPress={onPress} />;
}
