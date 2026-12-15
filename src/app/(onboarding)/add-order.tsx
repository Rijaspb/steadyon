import { router, Stack } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { Icon } from "@/components/icon";
import { NumberRow } from "@/components/number-row";
import { OrderIllustration } from "@/components/order-illustration";
import { StepHeader } from "@/components/step-header";
import { Text } from "@/components/text";
import { step, totalSteps } from "@/features/onboarding/steps";

export default function AddOrder() {
  const insets = useSafeAreaInsets();
  // Logging orders is not built yet, so both choices carry on to the next page for now.
  const next = () => router.push("/nudge");

  return (
    <View
      className="flex-1 bg-surface px-6"
      style={{ paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 24) }}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <StepHeader step={step.addOrder} total={totalSteps} onBack={() => router.back()} />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="pt-8">
          <Text variant="hero" accessibilityRole="header">
            Add what you spend in seconds
          </Text>
        </View>

        <View className="pt-6">
          <OrderIllustration />
        </View>

        <View className="gap-4 pt-6">
          <NumberRow number={1} title="Screenshot your order confirmation" />
          <NumberRow number={2} title="Open Steady On" />
          <NumberRow number={3} title="Check the amount and save" />
        </View>

        <View className="flex-row items-center gap-3 px-1 py-6">
          <Icon name="lock" tone="secondary" />
          <Text variant="caption" tone="text-muted" className="shrink">
            Read on your phone. Never saved.
          </Text>
        </View>
      </ScrollView>

      <Button title="Continue" iconAfter="arrow" onPress={next} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Or type it in"
        onPress={next}
        className="min-h-12 items-center justify-center active:opacity-70"
      >
        <Text variant="label" tone="secondary">
          Or type it in
        </Text>
      </Pressable>
    </View>
  );
}
