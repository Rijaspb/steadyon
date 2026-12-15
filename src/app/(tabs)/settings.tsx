// Settings. Only Sign out does something real so far; the rest say "Coming soon".
import { Alert, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SettingsGroup, SettingsRow } from "@/components/settings-group";
import { Text } from "@/components/text";
import { signOut } from "@/features/auth/sign-out";

const comingSoon = () => Alert.alert("Coming soon", "This isn’t ready yet.");

const onSignOut = () =>
  signOut().catch(() => Alert.alert("We couldn’t sign you out", "Please try again."));

// Nothing is deleted yet: after "Delete" it only says "Coming soon".
const onDeleteAccount = () =>
  Alert.alert("Are you sure?", "Deleting your account can’t be undone.", [
    { text: "Cancel", style: "cancel" },
    { text: "Delete my account", style: "destructive", onPress: comingSoon },
  ]);

export default function Settings() {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      className="flex-1 bg-surface"
      contentContainerClassName="gap-6 px-4"
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 160 }}
      showsVerticalScrollIndicator={false}
    >
      <Text variant="hero" accessibilityRole="header" className="px-1">
        Settings
      </Text>

      <SettingsGroup title="Subscription">
        <SettingsRow title="Manage subscription" chevron onPress={comingSoon} />
        <SettingsRow title="Restore purchases" chevron onPress={comingSoon} />
      </SettingsGroup>

      <SettingsGroup title="About">
        <SettingsRow title="Terms and privacy policy" chevron onPress={comingSoon} />
      </SettingsGroup>

      <SettingsGroup title="Account">
        <SettingsRow title="Sign out" onPress={onSignOut} />
        <SettingsRow title="Delete my account" danger onPress={onDeleteAccount} />
      </SettingsGroup>
    </ScrollView>
  );
}
