// Placeholder for the first onboarding step. The real app picker comes in its own plan.
import { Stack } from "expo-router";
import { View } from "react-native";

import { Text } from "@/components/text";

export default function Apps() {
  return (
    <View className="flex-1 gap-3 bg-background px-4 pt-6">
      <Stack.Screen options={{ title: "", headerBackTitle: "Back" }} />
      <Text variant="heading">Which apps tempt you?</Text>
      <Text tone="text-muted">Coming next: pick the apps you’d like a nudge for.</Text>
    </View>
  );
}
