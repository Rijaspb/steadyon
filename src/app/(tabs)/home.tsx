import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { CategoryCard } from "@/components/category-card";
import { FirstOrderCard } from "@/components/first-order-card";
import { MonthCard } from "@/components/month-card";
import { OrderRow } from "@/components/order-row";
import { Text } from "@/components/text";
import { Toggle } from "@/components/toggle";
import { sampleOrders, sampleSpending, sampleSpent } from "@/features/home/sample";
import { monthTotals } from "@/features/home/totals";
import { loadSpending } from "@/features/spending/store";
import type { Spending } from "@/features/spending/types";

export default function Home() {
  const insets = useSafeAreaInsets();
  const [saved, setSaved] = useState<Spending>({});
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  // Development only: show the numbers from the design instead of the first-day state.
  const [sample, setSample] = useState(false);

  useEffect(() => {
    loadSpending()
      .then(setSaved)
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, []);

  const showSample = __DEV__ && sample;
  const totals = showSample ? monthTotals(sampleSpending, sampleSpent) : monthTotals(saved);
  // No orders can be saved yet, so the list is empty unless the sample is on.
  const orders = showSample ? sampleOrders : [];

  return (
    <View className="flex-1 bg-surface">
      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-4 px-4"
        contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 160 }}
        showsVerticalScrollIndicator={false}
      >
        <Text variant="heading" accessibilityRole="header" className="px-1 pb-1">
          steady on
        </Text>

        <MonthCard totals={totals} />

        {failed ? (
          <Text tone="danger">We couldn’t load your nudge amounts. Please restart the app.</Text>
        ) : loading ? (
          <Text tone="text-muted" accessibilityRole="progressbar" accessibilityLabel="Loading">
            Loading…
          </Text>
        ) : totals.categories.length === 0 ? (
          <Text tone="text-muted">No nudge amounts yet. You will be able to set them from the plus.</Text>
        ) : (
          totals.categories.map((item) => <CategoryCard key={item.id} item={item} />)
        )}

        {orders.length === 0 ? (
          <FirstOrderCard />
        ) : (
          <View className="pt-2">
            <Text variant="heading" accessibilityRole="header" className="px-1 pb-1">
              Recent orders
            </Text>
            {orders.map((order, i) => (
              <OrderRow key={order.id} order={order} divider={i < orders.length - 1} />
            ))}
          </View>
        )}

        {__DEV__ ? (
          <View className="gap-3 pt-6">
            <View className="flex-row items-center justify-between gap-4 px-1">
              <Text tone="text-muted" className="shrink">
                Show sample data (development only)
              </Text>
              <Toggle label="Show sample data" value={sample} onValueChange={setSample} />
            </View>
            <Button variant="secondary" title="Try onboarding (development only)" onPress={() => router.push("/apps")} />
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
