import { router, Stack } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { Icon, type IconName } from "@/components/icon";
import { StepHeader } from "@/components/step-header";
import { Text } from "@/components/text";
import { step, totalSteps } from "@/features/onboarding/steps";
import { smoothCorners } from "@/theme/shape";

const TILE = 108;

/** Where each tile's centre sits in the panel, and its tilt (from the design). */
const tiles: { icon: IconName; label: string; x: "30%" | "70%"; y: number; tilt: string }[] = [
  { icon: "bag", label: "Takeaways", x: "30%", y: 88, tilt: "-6deg" },
  { icon: "cart", label: "Shopping", x: "70%", y: 106, tilt: "5deg" },
  { icon: "coffee", label: "Coffee", x: "30%", y: 218, tilt: "4deg" },
  { icon: "beer", label: "Pubs", x: "70%", y: 234, tilt: "-5deg" },
];

export default function Apps() {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-1 bg-surface px-6"
      style={{ paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 24) }}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <StepHeader step={step.apps} total={totalSteps} />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="gap-3 pt-8">
          <Text variant="hero" accessibilityRole="header">
            {"Which apps\ntempt you?"}
          </Text>
          <Text tone="text-muted">
            Pick the ones you want a gentle nudge on. You can change them any time.
          </Text>
        </View>

        {/* A picture of the kinds of apps, not buttons: the real choice is Apple's list. */}
        <View className="mt-8 h-80 rounded-panel bg-tonal" style={smoothCorners}>
          {tiles.map((tile) => (
            <View
              key={tile.label}
              className="absolute items-center justify-center gap-3 rounded-card bg-surface shadow-soft"
              style={[
                smoothCorners,
                {
                  width: TILE,
                  height: TILE,
                  left: tile.x,
                  marginLeft: -TILE / 2,
                  top: tile.y - TILE / 2,
                  transform: [{ rotate: tile.tilt }],
                },
              ]}
            >
              <Icon name={tile.icon} tone="secondary" size={28} />
              <Text variant="tag">{tile.label}</Text>
            </View>
          ))}
        </View>

        <View className="flex-row items-center gap-3 px-1 py-4">
          <Icon name="lock" tone="secondary" />
          <Text variant="caption" tone="text-muted" className="shrink">
            You pick in Apple’s own list. We can’t see inside your apps.
          </Text>
        </View>
      </ScrollView>

      <Button title="Choose apps" iconAfter="arrow" onPress={() => router.push("/pick-apps")} />
    </View>
  );
}
