import { router, Stack } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { Note } from "@/components/note";
import { ShieldPreview } from "@/components/shield-preview";
import { StepHeader } from "@/components/step-header";
import { Text } from "@/components/text";
import { step, totalSteps } from "@/features/onboarding/steps";
import { buildShieldExample, spendingFromDrafts } from "@/features/spending/preview";
import { loadSpending } from "@/features/spending/store";

export default function Nudge() {
  const insets = useSafeAreaInsets();
  const [spending, setSpending] = useState(spendingFromDrafts);

  // After the app was closed, what was typed is gone: use what was saved.
  useEffect(() => {
    if (Object.keys(spending).length > 0) return;
    loadSpending().then((saved) => {
      if (Object.keys(saved).length > 0) setSpending(saved);
    });
  }, [spending]);

  const { appName, line } = buildShieldExample(spending);

  return (
    <View
      className="flex-1 bg-surface px-6"
      style={{ paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 24) }}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <StepHeader step={step.nudge} total={totalSteps} onBack={() => router.back()} />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="gap-3 pt-8 pb-6">
          <Text variant="hero" accessibilityRole="header">
            We tap you on the shoulder
          </Text>
          <Text tone="text-muted">
            Once you reach your amount, this appears when you open one of your apps.
          </Text>
        </View>

        <ShieldPreview appName={appName} line={line} />

        <View className="gap-3 py-6">
          <Note icon="thumbsUp">It’s a nudge, not a block. You can always continue.</Note>
          <Note icon="calendar">It stays on until the end of the month.</Note>
        </View>
      </ScrollView>

      <Button title="Continue" iconAfter="arrow" onPress={() => router.push("/paywall")} />
    </View>
  );
}
