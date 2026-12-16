// UI only. No purchases yet: every action except Sign out says "Coming soon".
// It must always show Sign out, Restore purchases and Delete my account (AGENTS.md).
import { router, Stack } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { IconButton } from "@/components/icon-button";
import { PlanCard } from "@/components/plan-card";
import { SummaryBox } from "@/components/summary-box";
import { Text } from "@/components/text";
import { TextLink } from "@/components/text-link";
import { signOut } from "@/features/auth/sign-out";
import { defaultPlan, planById, plans, smallPrint, trialDays, trialEndDate } from "@/features/paywall/offer";
import { spendingFromDrafts } from "@/features/spending/preview";
import { useSetup } from "@/features/setup/provider";

const comingSoon = () => Alert.alert("Coming soon", "This isn’t ready yet.");

// DEVELOPMENT ONLY: skips the purchase so Home can be tried. Must be replaced by the real
// "payment succeeded" step before release, or anyone could skip the paywall (AGENTS.md).
const startTrial = () => (__DEV__ ? router.replace("/home") : comingSoon());

export default function Paywall() {
  const insets = useSafeAreaInsets();
  const [planId, setPlanId] = useState(defaultPlan);
  const { spending: saved, pickedCount: count, onboardingDone, markOnboardingDone } = useSetup();

  // Reaching the paywall finishes onboarding: next time the app starts it opens on Home.
  useEffect(() => {
    if (!onboardingDone) markOnboardingDone().catch(() => {});
  }, [onboardingDone, markOnboardingDone]);
  const plan = planById(planId);

  // What is typed right now first; after the app was closed, what was saved.
  const typed = spendingFromDrafts();
  const spending = Object.keys(typed).length > 0 ? typed : saved;
  const appsLabel = count === 0 ? "No apps picked yet" : `${count} ${count === 1 ? "app" : "apps"} picked`;

  const onSignOut = () =>
    signOut().catch(() => Alert.alert("We couldn’t sign you out", "Please try again."));

  return (
    <View
      className="flex-1 bg-surface px-6"
      style={{ paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 24) }}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <View className="h-11 justify-center">
        <IconButton icon="back" label="Back" variant="muted" size="sm" onPress={() => router.back()} />
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="gap-6 pt-6 pb-6">
          <Text variant="hero" accessibilityRole="header">
            You’re all set
          </Text>

          <View className="gap-1">
            <SummaryBox appsLabel={appsLabel} spending={spending} />
            <View className="items-start">
              <TextLink strong title="Change your apps any time" onPress={comingSoon} />
            </View>
          </View>

          <View className="gap-1">
            <Text variant="heading">{`${trialDays} days free`}</Text>
            <Text tone="text-muted">{`Your trial ends on ${trialEndDate()}.`}</Text>
          </View>

          <View className="gap-3" accessibilityRole="radiogroup">
            {plans.map((p) => (
              <PlanCard
                key={p.id}
                name={p.name}
                price={p.price}
                extra={p.extra}
                tag={p.tag}
                selected={p.id === planId}
                onPress={() => setPlanId(p.id)}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      <View className="gap-3 pt-3">
        <Button title="Start free trial" onPress={startTrial} />
        <Text variant="caption" tone="text-muted" className="text-center">
          {smallPrint(plan)}
        </Text>
        <View className="flex-row flex-wrap items-center justify-center gap-x-6">
          <TextLink title="Restore purchases" onPress={comingSoon} />
          <TextLink title="Sign out" onPress={onSignOut} />
          <TextLink title="Delete my account" onPress={comingSoon} />
        </View>
        <View className="flex-row items-center justify-center gap-x-6">
          <TextLink title="Terms" onPress={comingSoon} />
          <TextLink title="Privacy policy" onPress={comingSoon} />
        </View>
      </View>
    </View>
  );
}
