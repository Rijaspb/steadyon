import { router, Stack } from "expo-router";
import { Alert, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { Icon } from "@/components/icon";
import { InfoRow } from "@/components/info-row";
import { StepHeader } from "@/components/step-header";
import { Text } from "@/components/text";
import { step, totalSteps } from "@/features/onboarding/steps";

export default function Privacy() {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-1 bg-surface px-6"
      style={{ paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 24) }}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <StepHeader step={step.privacy} total={totalSteps} onBack={() => router.back()} />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="gap-6 pt-6">
          <View className="size-24 items-center justify-center self-start rounded-full bg-tonal">
            <View className="size-19 items-center justify-center rounded-full bg-primary">
              <Icon name="shield" size={36} />
            </View>
          </View>
          <View className="gap-3">
            <Text variant="hero" accessibilityRole="header">
              Private by design.
            </Text>
            <Text tone="text-muted">
              Steady On works on your phone, so most of what you do here never leaves it.
            </Text>
          </View>
        </View>

        <View className="gap-6 py-8">
          <InfoRow
            icon="bank"
            slash
            title="No bank details"
            body="We never connect to your bank or see your card transactions."
          />
          <InfoRow
            icon="image"
            slash
            title="No photos kept"
            body="Screenshots are read on your phone, then dropped. We never save them."
          />
          <InfoRow
            icon="phoneLock"
            title="Your apps stay yours"
            body="Apple keeps your app choices on your phone. We can’t see which ones you pick."
          />
        </View>
      </ScrollView>

      <Button title="Sounds good" iconAfter="arrow" onPress={() => router.push("/pick-apps")} />
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Read our privacy policy"
        // The policy comes later. Until then, say so instead of doing nothing.
        onPress={() => Alert.alert("Coming soon", "Our privacy policy will be here soon.")}
        className="min-h-12 items-center justify-center active:opacity-70"
      >
        <Text variant="label" tone="text-muted">
          Read our privacy policy
        </Text>
      </Pressable>
    </View>
  );
}
