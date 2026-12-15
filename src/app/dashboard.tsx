// Placeholder until the dashboard design is ready.
import { router, Stack } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { Text } from "@/components/text";
import { SignOutButton } from "@/features/auth/sign-out-button";

export default function Dashboard() {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 gap-3 bg-background px-4" style={{ paddingTop: insets.top + 24 }}>
      <Stack.Screen options={{ headerShown: false }} />
      <Text variant="heading">Dashboard</Text>
      <Text tone="text-muted">Coming next: your spend this month.</Text>
      {__DEV__ ? (
        <Button
          variant="secondary"
          title="Try onboarding (development only)"
          onPress={() => router.push("/apps")}
        />
      ) : null}
      <SignOutButton />
    </View>
  );
}
