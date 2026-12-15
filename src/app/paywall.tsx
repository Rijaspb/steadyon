// Placeholder until the paywall plan. It must later always show Restore purchases,
// Sign out and Delete my account (AGENTS.md).
import { Stack } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/text";
import { SignOutButton } from "@/features/auth/sign-out-button";

export default function Paywall() {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 gap-3 bg-surface px-6" style={{ paddingTop: insets.top + 24 }}>
      <Stack.Screen options={{ headerShown: false }} />
      <Text variant="hero">Paywall coming next</Text>
      <Text tone="text-muted">Your free trial starts here.</Text>
      <SignOutButton />
    </View>
  );
}
