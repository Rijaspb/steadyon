// The plus pop-up. Every option says "Coming soon" for now.
import { router } from "expo-router";
import { Alert, Platform, View } from "react-native";

import { IconButton } from "@/components/icon-button";
import { OptionRow } from "@/components/option-row";
import { Text } from "@/components/text";
import { usePickedSummary } from "@/features/apps/use-picked-summary";

const comingSoon = () => Alert.alert("Coming soon", "This isn’t ready yet.");

export default function AddOrChange() {
  const picked = usePickedSummary();

  return (
    <View className="flex-1 gap-3 bg-surface px-4 pt-8">
      <View className="flex-row items-center justify-between px-1 pb-1">
        <Text variant="heading" accessibilityRole="header">
          Add or change
        </Text>
        {/* On iPhone you swipe the sheet down. The browser preview needs a button. */}
        {Platform.OS === "web" ? (
          <IconButton icon="close" label="Close" variant="muted" size="sm" onPress={() => router.back()} />
        ) : null}
      </View>

      <Text variant="label" tone="text-muted" className="px-1">
        Add an order
      </Text>
      <OptionRow icon="image" title="From a screenshot" subtitle="Read on your phone. Never saved." onPress={comingSoon} />
      <OptionRow
        icon="pencil"
        title="Type it in"
        subtitle="Merchant, amount and date"
        // Replaces the sheet, so the back arrow on that page lands on Home.
        onPress={() => router.replace("/log-order")}
      />

      <Text variant="label" tone="text-muted" className="px-1 pt-3">
        Your setup
      </Text>
      <OptionRow
        icon="grid"
        title="Add or change apps"
        subtitle={picked.text}
        onPress={() => router.replace("/edit-apps")}
      />
      <OptionRow
        icon="sliders"
        title="Change your amounts"
        subtitle="What you spend and when we nudge"
        // Replaces the sheet, so the back arrow on that page lands on Home.
        onPress={() => router.replace("/edit-amounts")}
      />
    </View>
  );
}
