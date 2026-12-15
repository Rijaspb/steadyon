// Placeholder until step 3 of plan 14.
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/text";
import { SignOutButton } from "@/features/auth/sign-out-button";

export default function Settings() {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 gap-3 bg-surface px-6" style={{ paddingTop: insets.top + 24 }}>
      <Text variant="hero">Settings</Text>
      <SignOutButton />
    </View>
  );
}
