// "Reading your screenshot". When it is read, the order form opens with what was found.
import { router, Stack } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { Text } from "@/components/text";
import { clearPendingScan, pendingScan } from "@/features/scan/ocr";
import { foundSomething } from "@/features/scan/parse";
import { handToForm } from "@/features/scan/pending";

export default function ScanScreen() {
  const insets = useSafeAreaInsets();
  const [reading] = useState(pendingScan);

  useEffect(() => {
    // Opened without a screenshot: there is nothing to wait for.
    if (!reading) {
      router.replace("/home");
      return;
    }
    // Going back while it reads means the form is not opened.
    let cancelled = false;
    reading.then(({ order, leftover }) => {
      if (cancelled) return;
      clearPendingScan();
      handToForm({ order: order && foundSomething(order) ? order : null, leftover });
      router.replace("/log-order");
    });
    return () => {
      cancelled = true;
    };
  }, [reading]);

  return (
    <View
      className="flex-1 justify-center gap-6 bg-surface px-6"
      style={{ paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 24) }}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <View className="items-center gap-4" accessibilityLiveRegion="polite">
        <ActivityIndicator className="text-primary" />
        <Text variant="heading">Reading your screenshot</Text>
      </View>
      <Button title="Back to Home" variant="secondary" onPress={() => router.back()} />
    </View>
  );
}
