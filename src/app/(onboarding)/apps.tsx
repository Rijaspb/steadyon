// Placeholder for the first onboarding step. The real app picker comes in its own plan.
import { Stack } from "expo-router";
import { Alert, View } from "react-native";

import { Button } from "@/components/button";
import { Text } from "@/components/text";
import { signOut } from "@/features/auth/sign-out";

export default function Apps() {
  // Temporary, until the Settings screen exists. The signed-out screens return by themselves.
  const onSignOut = () =>
    signOut().catch(() => Alert.alert("We couldn’t sign you out", "Please try again."));

  return (
    <View className="flex-1 gap-3 bg-background px-4 pt-6">
      <Stack.Screen options={{ title: "" }} />
      <Text variant="heading">Which apps tempt you?</Text>
      <Text tone="text-muted">Coming next: pick the apps you’d like a nudge for.</Text>
      <Button title="Sign out" variant="secondary" onPress={onSignOut} />
    </View>
  );
}
