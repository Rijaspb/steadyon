import { router, Stack } from "expo-router";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, ScrollView, View, type ScrollViewInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Alert } from "@/components/alert";
import { Button } from "@/components/button";
import { Chip } from "@/components/chip";
import { Icon } from "@/components/icon";
import { SpendCard } from "@/components/spend-card";
import { StepHeader } from "@/components/step-header";
import { Text } from "@/components/text";
import { TextField } from "@/components/text-field";
import { usePickedSummary } from "@/features/apps/use-picked-summary";
import { categories, type CategoryId } from "@/features/categories";
import { step, totalSteps } from "@/features/onboarding/steps";
import { cleanPounds, formatPounds, suggestNudge, toPounds } from "@/features/spending/amounts";
import { getDraft, getTicked, setDraft, setTicked, type Draft } from "@/features/spending/draft";
import { useSetup } from "@/features/setup/provider";
import type { Spending } from "@/features/spending/types";
import { smoothCorners } from "@/theme/shape";

const empty: Draft = { usual: "", nudge: "" };
const suggested = (usualPounds: number) => (usualPounds > 0 ? String(suggestNudge(usualPounds)) : "");

/**
 * "Add your spending". In onboarding it keeps what is typed in memory so going back and forward
 * loses nothing. In edit mode (from the plus pop-up) it starts from what is saved every time, keeps
 * typing only on this page (so the back arrow discards it), and says "Save".
 */
export function SpendingScreen({ mode }: { mode: "onboarding" | "edit" }) {
  const edit = mode === "edit";
  const insets = useSafeAreaInsets();
  const { spending: savedSpending, saveSpending } = useSetup();
  const apps = usePickedSummary();
  // First time on this page (onboarding): fill in what was saved before, if anything.
  useState(() => {
    if (edit) return;
    const ids = categories.map((c) => c.id).filter((id) => savedSpending[id]);
    if (ids.length === 0 || getTicked().length > 0) return;
    for (const id of ids) {
      const values = savedSpending[id];
      if (values) setDraft(id, { usual: String(values.usualPounds), nudge: String(values.nudgeAtPounds) });
    }
    setTicked(ids);
  });
  const [ticked, setTickedNow] = useState<CategoryId[]>(() =>
    edit ? categories.map((c) => c.id).filter((id) => savedSpending[id]) : getTicked(),
  );
  const [drafts, setDrafts] = useState<Partial<Record<CategoryId, Draft>>>(() =>
    Object.fromEntries(
      categories.map((c) => {
        const values = savedSpending[c.id];
        const saved = values ? { usual: String(values.usualPounds), nudge: String(values.nudgeAtPounds) } : empty;
        return [c.id, edit ? saved : getDraft(c.id)];
      }),
    ),
  );
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const cardsTop = useRef(0);
  const cardTops = useRef<Partial<Record<CategoryId, number>>>({});

  const toggle = (id: CategoryId) => {
    const next = ticked.includes(id) ? ticked.filter((c) => c !== id) : [...ticked, id];
    if (!edit) setTicked(next);
    setTickedNow(next);
  };

  const update = (id: CategoryId, draft: Draft) => {
    if (!edit) setDraft(id, draft);
    setDrafts({ ...drafts, [id]: draft });
  };

  const onUsual = (id: CategoryId, text: string) => {
    const draft = drafts[id] ?? empty;
    const usual = cleanPounds(text);
    // Keep following the suggestion until the user types their own "Nudge me at".
    const following = draft.nudge === "" || draft.nudge === suggested(toPounds(draft.usual));
    update(id, { usual, nudge: following ? suggested(toPounds(usual)) : draft.nudge });
  };

  const onNudge = (id: CategoryId, text: string) =>
    update(id, { ...(drafts[id] ?? empty), nudge: cleanPounds(text) });

  const scrollTo = (id: CategoryId) =>
    scroll.current?.scrollTo({
      y: Math.max(0, cardsTop.current + (cardTops.current[id] ?? 0) - 16),
      animated: true,
    });

  // One card per ticked chip, always in the same order as the chips.
  const cards = categories
    .filter((c) => ticked.includes(c.id))
    .map((c) => {
      const draft = drafts[c.id] ?? empty;
      return { ...c, draft, usual: toPounds(draft.usual), nudge: toPounds(draft.nudge) };
    });
  const valid = cards.length > 0 && cards.every((c) => c.usual > 0 && c.nudge > 0);
  const total = cards.reduce((sum, c) => sum + c.usual, 0);

  const next = () => {
    const spending: Spending = Object.fromEntries(
      cards.map((c) => [c.id, { usualPounds: c.usual, nudgeAtPounds: c.nudge }]),
    );
    setSaving(true);
    setFailed(false);
    saveSpending(spending)
      .then(() => (edit ? router.back() : router.push("/add-order")))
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
        <StepHeader step={edit ? 0 : step.spending} total={edit ? 0 : totalSteps} onBack={() => router.back()} />

        <ScrollView
          ref={scroll}
          className="flex-1"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="gap-3 pt-8 pb-4">
            <Text variant="hero" accessibilityRole="header">
              Add your spending
            </Text>
            <Text tone="text-muted">
              A rough guess is fine. We nudge you once you reach your amount.
            </Text>
          </View>

          <View className="flex-row items-center gap-2 pb-4" accessibilityLiveRegion="polite">
            <Icon name="grid" tone={apps.any ? "secondary" : "text-muted"} size={18} />
            <Text variant="tag" tone={apps.any ? "secondary" : "text-muted"}>
              {apps.text}
            </Text>
          </View>

          <View className="gap-3 rounded-panel bg-background p-4" style={smoothCorners}>
            <Text variant="title">What do you spend on?</Text>
            <View className="flex-row flex-wrap gap-2">
              {categories.map((category) => (
                <Chip
                  key={category.id}
                  title={category.name}
                  icon={category.icon}
                  selected={ticked.includes(category.id)}
                  onPress={() => toggle(category.id)}
                />
              ))}
            </View>
            {ticked.length === 0 ? (
              <Text variant="caption" tone="text-muted">
                Pick at least one.
              </Text>
            ) : null}
          </View>

          <View
            className="gap-3 pt-3"
            onLayout={(event) => {
              cardsTop.current = event.nativeEvent.layout.y;
            }}
          >
            {cards.map(({ id, name, icon, draft, usual, nudge }) => (
              <View
                key={id}
                onLayout={(event) => {
                  cardTops.current[id] = event.nativeEvent.layout.y;
                }}
              >
                <SpendCard icon={icon} title={name} subtitle="Category">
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
            ))}
          </View>
        </ScrollView>

        <View className="gap-3 pt-3">
          {failed ? (
            <Alert tone="error" message="We couldn’t save that. Please try again." onClose={() => setFailed(false)} />
          ) : null}
          {cards.length > 0 ? (
            <Text variant="tag" tone="secondary" className="text-center" accessibilityLiveRegion="polite">
              {formatPounds(total)} a month in total
            </Text>
          ) : null}
          <Button
            title={edit ? "Save" : "Continue"}
            iconAfter={edit ? undefined : "arrow"}
            disabled={!valid}
            loading={saving}
            onPress={next}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
