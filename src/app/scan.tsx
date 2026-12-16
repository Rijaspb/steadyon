// "Reading your screenshot". For now (step 2) the result is shown here, in development only;
// step 3 opens the order form instead.
import { router, Stack } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { Text } from "@/components/text";
import { categoryById } from "@/features/categories";
import { toUkDateText } from "@/features/orders/dates";
import { penceToText } from "@/features/orders/money";
import { pendingScan, type Scan } from "@/features/scan/ocr";
import { foundSomething } from "@/features/scan/parse";

export default function ScanScreen() {
  const insets = useSafeAreaInsets();
  const [reading] = useState(pendingScan);
  const [scan, setScan] = useState<Scan | null>(null);

  useEffect(() => {
    let cancelled = false;
    reading?.then((result) => {
      if (!cancelled) setScan(result);
    });
    return () => {
      cancelled = true;
    };
  }, [reading]);

  const order = scan?.order;
  const useful = order ? foundSomething(order) : false;

  return (
    <View
      className="flex-1 justify-center gap-6 bg-surface px-6"
      style={{ paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 24) }}
    >
      <Stack.Screen options={{ headerShown: false }} />
      {reading && !scan ? (
        <View className="items-center gap-4" accessibilityLiveRegion="polite">
          <ActivityIndicator className="text-primary" />
          <Text variant="heading">Reading your screenshot</Text>
        </View>
      ) : (
        <View className="gap-3">
          <Text variant="heading" accessibilityRole="header">
            {useful ? "What we read (development only)" : "We couldn’t read that. Type it in instead."}
          </Text>
          {useful && order ? (
            <>
              <Text>{`Shop: ${order.shop ?? "not found"}`}</Text>
              <Text>{`Amount: ${order.amountPence === null ? "not found" : `£${penceToText(order.amountPence)}`}`}</Text>
              <Text>{`Date: ${toUkDateText(order.day)}`}</Text>
              <Text>{`Category: ${order.category ? categoryById(order.category).name : "not found"}`}</Text>
            </>
          ) : null}
        </View>
      )}
      <View className="gap-3">
        {scan && !useful ? <Button title="Type it in" onPress={() => router.replace("/log-order")} /> : null}
        <Button title="Back to Home" variant="secondary" onPress={() => router.back()} />
        {__DEV__ && scan ? (
          <Text variant="label" className="text-center">{`Copies left: ${scan.leftover}`}</Text>
        ) : null}
      </View>
    </View>
  );
}
