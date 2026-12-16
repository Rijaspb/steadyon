// Shown when Supabase cannot be reached, so nobody is sent to onboarding by mistake.
import { Stack } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { Text } from "@/components/text";
import { SignOutButton } from "@/features/auth/sign-out-button";
import { useSetup } from "@/features/setup/provider";

export default function SetupError() {
  const insets = useSafeAreaInsets();
  const { reload, retrying } = useSetup();

  return (
    <View
      className="flex-1 justify-center gap-6 bg-surface px-6"
      style={{ paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 24) }}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <View className="gap-3">
        <Text variant="hero" accessibilityRole="header">
          We couldn’t load your setup
        </Text>
        <Text tone="text-muted">Check your connection, then try again.</Text>
      </View>
      <View className="gap-3">
        <Button title="Try again" loading={retrying} onPress={reload} />
        <SignOutButton />
      </View>
    </View>
  );
}
