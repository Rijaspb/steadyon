import { router, Stack } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Alert } from "@/components/alert";
import { Button } from "@/components/button";
import { StepHeader } from "@/components/step-header";
import { Text } from "@/components/text";
import { pickedAppCount, pickedLabel } from "@/features/apps/picked";
import { SampleAppList } from "@/features/apps/sample-app-list";
import {
  allowScreenTime,
  AppPicker,
  nothingPicked,
  restoreSelection,
  savedSelection,
  screenTimeAvailable,
  snapshotSelection,
} from "@/features/apps/screen-time";
import { step, totalSteps } from "@/features/onboarding/steps";
import { useSetup } from "@/features/setup/provider";
import { smoothCorners } from "@/theme/shape";

type Access = "asking" | "allowed" | "refused" | "unavailable";

/**
 * "Pick your apps". In edit mode (from the plus pop-up) there are no dashes, the button says
 * "Save", and leaving without saving puts the earlier selection back, because Apple's picker
 * saves every tick the moment it happens.
 */
export function PickAppsScreen({ mode }: { mode: "onboarding" | "edit" }) {
  const edit = mode === "edit";
  const insets = useSafeAreaInsets();
  const [access, setAccess] = useState<Access>(screenTimeAvailable ? "asking" : "unavailable");
  const [picked, setPicked] = useState(savedSelection);
  const [sample, setSample] = useState<string[]>([]);
  const { savePickedCount, showPickedCount } = useSetup();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  // Edit mode: the selection as it was when this page opened, to put back if not saved.
  const [before] = useState(() => (edit ? snapshotSelection() : null));
  const done = useRef(false);
  // The made-up list is for development only.
  const showSample = access === "unavailable" && __DEV__;

  useEffect(() => {
    if (access !== "asking") return;
    allowScreenTime().then((allowed) => {
      if (allowed) setPicked(savedSelection());
      setAccess(allowed ? "allowed" : "refused");
    });
  }, [access]);

  useEffect(
    () => () => {
      if (edit && !done.current && before) restoreSelection(before);
    },
    [edit, before],
  );

  const toggle = (app: string) =>
    setSample((apps) => (apps.includes(app) ? apps.filter((a) => a !== app) : [...apps, app]));

  const next = async () => {
    setFailed(false);
    if (edit && showSample) {
      // The sample list is not real: nothing to save.
      router.back();
      return;
    }
    if (showSample) {
      // The sample list is not real, so its count is not saved.
      showPickedCount(sample.length);
      router.push("/spending");
      return;
    }
    setSaving(true);
    try {
      await savePickedCount(pickedAppCount(picked));
      done.current = true;
      if (edit) router.back();
      else router.push("/spending");
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    // The search box is near the bottom, so the screen shrinks to stay above the keyboard.
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <View
        className="flex-1 bg-surface px-6"
        style={{ paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 24) }}
      >
        <Stack.Screen options={{ headerShown: false }} />
        <StepHeader step={edit ? 0 : step.pickApps} total={edit ? 0 : totalSteps} onBack={() => router.back()} />

        <View className="flex-1">
          <View className="gap-3 pt-8">
            <Text variant="hero" accessibilityRole="header">
              Pick your apps
            </Text>
            <Text tone="text-muted">Tick the ones you usually order from.</Text>
          </View>

          {access === "asking" ? (
            <View className="flex-1 items-center justify-center" accessibilityLabel="Loading">
              <ActivityIndicator className="text-primary" />
            </View>
          ) : null}

          {access === "allowed" ? (
            <View className="mt-6 flex-1 overflow-hidden rounded-panel bg-background" style={smoothCorners}>
              <AppPicker onChange={setPicked} />
            </View>
          ) : null}

          {showSample ? (
            <View className="mt-6 flex-1 gap-3">
              <View className="flex-1 overflow-hidden rounded-panel bg-background" style={smoothCorners}>
                <SampleAppList selected={sample} onToggle={toggle} />
              </View>
              <Text variant="caption" tone="text-muted" className="text-center">
                Sample list for preview. The full app shows Apple’s own list here.
              </Text>
            </View>
          ) : null}

          {access === "refused" || (access === "unavailable" && !__DEV__) ? (
            <View className="mt-6 gap-3 rounded-panel bg-background p-6" style={smoothCorners}>
              <Text variant="title">
                {access === "refused" ? "Screen Time is off" : "We can’t show your apps"}
              </Text>
              <Text tone="text-muted">
                {access === "refused"
                  ? "Steady On needs it to nudge you when you open those apps."
                  : "You can carry on and choose them later."}
              </Text>
            </View>
          ) : null}
        </View>

        {access === "refused" ? (
          <View className="gap-3">
            <Button title="Try again" onPress={() => setAccess("asking")} />
            {edit ? (
              <Button title="Cancel" variant="secondary" onPress={() => router.back()} />
            ) : (
              <Button title="Not now" variant="secondary" loading={saving} onPress={next} />
            )}
          </View>
        ) : (
          <View>
            {access === "allowed" || showSample ? (
              <Text variant="tag" tone="secondary" className="py-3 text-center" accessibilityLiveRegion="polite">
                {pickedLabel(
                  showSample ? { ...nothingPicked, apps: sample.length } : picked,
                )}
              </Text>
            ) : null}
            {failed ? (
              <Alert tone="error" message="We couldn’t save that. Please try again." onClose={() => setFailed(false)} />
            ) : null}
            <Button
              title={edit ? "Save" : "Continue"}
              iconAfter={edit ? undefined : "arrow"}
              disabled={access === "asking"}
              loading={saving}
              onPress={next}
            />
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
