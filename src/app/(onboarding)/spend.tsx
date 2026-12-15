// Placeholder for the second onboarding step.
import { router, Stack } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { StepHeader } from "@/components/step-header";
import { Text } from "@/components/text";
import { SignOutButton } from "@/features/auth/sign-out-button";

export default function Spend() {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 gap-3 bg-surface px-6" style={{ paddingTop: insets.top }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StepHeader step={2} onBack={() => router.back()} />
      <Text variant="hero" className="pt-6">
        Rough monthly spend
      </Text>
      <Text tone="text-muted">Coming next.</Text>
      <SignOutButton />
    </View>
  );
}
