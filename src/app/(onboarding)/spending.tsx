import { router, Stack } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, ScrollView, View, type ScrollViewInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Alert } from "@/components/alert";
import { Button } from "@/components/button";
import { SpendCard } from "@/components/spend-card";
import { StepHeader } from "@/components/step-header";
import { Text } from "@/components/text";
import { TextField } from "@/components/text-field";
import { categoryById, type SpendingKey } from "@/features/categories";
import { cleanPounds, formatPounds, suggestNudge, toPounds } from "@/features/spending/amounts";
import { getPickedCount } from "@/features/apps/picked-count";
import { getDraft, setDraft, type Draft } from "@/features/spending/draft";
import { step, totalSteps } from "@/features/onboarding/steps";
import { loadSpending, saveSpending } from "@/features/spending/store";
import type { Spending } from "@/features/spending/types";

const empty: Draft = { usual: "", nudge: "" };
const suggested = (usualPounds: number) => (usualPounds > 0 ? String(suggestNudge(usualPounds)) : "");

export default function SpendingPage() {
  const insets = useSafeAreaInsets();
  // One card for the apps picked on the previous page. Nothing picked, no card.
  const count = getPickedCount();
  const cards: { id: SpendingKey; appCount: number }[] = count > 0 ? [{ id: "apps", appCount: count }] : [];
  const [drafts, setDrafts] = useState<Partial<Record<SpendingKey, Draft>>>(() =>
    Object.fromEntries(cards.map((c) => [c.id, getDraft(c.id)])),
  );
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const cardsTop = useRef(0);
  const cardTops = useRef<Partial<Record<SpendingKey, number>>>({});

  // Fill in what was saved before, for any card still empty.
  useEffect(() => {
    loadSpending().then((saved) => {
      setDrafts((now) => {
        const next = { ...now };
        for (const [id, values] of Object.entries(saved) as [SpendingKey, NonNullable<Spending[SpendingKey]>][]) {
          const draft = next[id];
          if (draft && draft.usual === "" && draft.nudge === "") {
            next[id] = { usual: String(values.usualPounds), nudge: String(values.nudgeAtPounds) };
            setDraft(id, next[id]);
          }
        }
        return next;
      });
    });
  }, []);

  const update = (id: SpendingKey, draft: Draft) => {
    setDraft(id, draft);
    setDrafts({ ...drafts, [id]: draft });
  };

  const onUsual = (id: SpendingKey, text: string) => {
    const draft = drafts[id] ?? empty;
    const usual = cleanPounds(text);
    // Keep following the suggestion until the user types their own "Nudge me at".
    const following = draft.nudge === "" || draft.nudge === suggested(toPounds(draft.usual));
    update(id, { usual, nudge: following ? suggested(toPounds(usual)) : draft.nudge });
  };

  const onNudge = (id: SpendingKey, text: string) =>
    update(id, { ...(drafts[id] ?? empty), nudge: cleanPounds(text) });

  const scrollTo = (id: SpendingKey) =>
    scroll.current?.scrollTo({ y: Math.max(0, cardsTop.current + (cardTops.current[id] ?? 0) - 16), animated: true });

  const amounts = cards.map((card) => {
    const draft = drafts[card.id] ?? empty;
    return { ...card, draft, usual: toPounds(draft.usual), nudge: toPounds(draft.nudge) };
  });
  const valid = amounts.every((a) => a.usual > 0 && a.nudge > 0);
  const total = amounts.reduce((sum, a) => sum + a.usual, 0);

  const next = () => {
    if (amounts.length === 0) return router.push("/nudge");
    const spending: Spending = Object.fromEntries(
      amounts.map((a) => [
        a.id,
        { usualPounds: a.usual, nudgeAtPounds: a.nudge, appCount: a.appCount },
      ]),
    );
    setSaving(true);
    setFailed(false);
    saveSpending(spending)
      .then(() => router.push("/nudge"))
      .catch(() => setFailed(true))
      .finally(() => setSaving(false));
  };

  return (
    // Footer stays above the keyboard; the focused card scrolls into view.
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <View
        className="flex-1 bg-surface px-6"
        style={{ paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 24) }}
      >
        <Stack.Screen options={{ headerShown: false }} />
        <StepHeader step={step.spending} total={totalSteps} onBack={() => router.back()} />

        <ScrollView
          ref={scroll}
          className="flex-1"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="gap-3 pt-8 pb-6">
            <Text variant="hero" accessibilityRole="header">
              Add your spending
            </Text>
            <Text tone="text-muted">
              A rough guess is fine. We nudge you once you reach your amount.
            </Text>
          </View>

          <View
            className="gap-3"
            onLayout={(event) => {
              cardsTop.current = event.nativeEvent.layout.y;
            }}
          >
            {amounts.length === 0 ? (
              <Text tone="text-muted">You haven’t picked any apps yet, so there is nothing to add.</Text>
            ) : null}

            {amounts.map(({ id, appCount, draft, usual, nudge }) => {
              const { name, icon } = categoryById(id);
              return (
                <View
                  key={id}
                  onLayout={(event) => {
                    cardTops.current[id] = event.nativeEvent.layout.y;
                  }}
                >
                  <SpendCard
                    icon={icon}
                    title={name}
                    subtitle={`${appCount} ${appCount === 1 ? "app" : "apps"}`}
                  >
                    <View className="flex-row gap-3">
                      <View className="flex-1 gap-2">
                        <Text variant="caption" tone="text-muted">
                          Usually spend a month
                        </Text>
                        <TextField
                          pill
                          bold
                          prefix="£"
                          label={`${name}: usually spend a month, in pounds`}
                          placeholder="0"
                          keyboardType="number-pad"
                          inputMode="numeric"
                          selectTextOnFocus
                          value={draft.usual}
                          onChangeText={(text) => onUsual(id, text)}
                          onFocus={() => scrollTo(id)}
                          error={draft.usual !== "" && usual === 0 ? "Enter more than £0" : undefined}
                        />
                      </View>
                      <View className="flex-1 gap-2">
                        <Text variant="caption" tone="text-muted">
                          Nudge me at
                        </Text>
                        <TextField
                          pill
                          bold
                          icon="bell"
                          iconTone="secondary"
                          prefix="£"
                          label={`${name}: nudge me at, in pounds`}
                          placeholder="0"
                          keyboardType="number-pad"
                          inputMode="numeric"
                          selectTextOnFocus
                          value={draft.nudge}
                          onChangeText={(text) => onNudge(id, text)}
                          onFocus={() => scrollTo(id)}
                          error={draft.nudge !== "" && nudge === 0 ? "Enter more than £0" : undefined}
                        />
                      </View>
                    </View>
                    {usual > 0 && nudge > usual ? (
                      <Text variant="caption" tone="text-muted" accessibilityLiveRegion="polite">
                        That’s higher than you usually spend, so you may not get nudged. You can keep it.
                      </Text>
                    ) : null}
                  </SpendCard>
                </View>
              );
            })}
          </View>
        </ScrollView>

        <View className="gap-3 pt-3">
          {failed ? (
            <Alert tone="error" message="We couldn’t save that. Please try again." onClose={() => setFailed(false)} />
          ) : null}
          {amounts.length > 0 ? (
            <Text variant="tag" tone="secondary" className="text-center" accessibilityLiveRegion="polite">
              {formatPounds(total)} a month in total
            </Text>
          ) : null}
          <Button
            title="Continue"
            iconAfter="arrow"
            disabled={!valid}
            loading={saving}
            onPress={next}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
