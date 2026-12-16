import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { CategoryCard } from "@/components/category-card";
import { FirstOrderCard } from "@/components/first-order-card";
import { MonthCard } from "@/components/month-card";
import { OrderRow } from "@/components/order-row";
import { Text } from "@/components/text";
import { Toggle } from "@/components/toggle";
import { sampleMonth, sampleOrders, sampleSpending, sampleSpent } from "@/features/home/sample";
import { monthTotals, type HomeOrder } from "@/features/home/totals";
import { orderWhen } from "@/features/orders/dates";
import { useOrders } from "@/features/orders/provider";
import { useSetup } from "@/features/setup/provider";

export default function Home() {
  const insets = useSafeAreaInsets();
  const { spending: saved, status } = useSetup();
  const real = useOrders();
  const loading = status === "loading" || real.status === "loading";
  // Development only: show the numbers from the design instead of the first-day state.
  const [sample, setSample] = useState(false);

  const showSample = __DEV__ && sample;
  const totals = showSample
    ? monthTotals(sampleSpending, sampleSpent, sampleMonth)
    : monthTotals(saved, real.month.byCategory, real.month);
  const orders: HomeOrder[] = showSample
    ? sampleOrders
    : real.recent.map((o) => ({ id: o.id, merchant: o.merchant, when: orderWhen(o.orderedAt), amountPence: o.amountPence }));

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

        {loading ? (
          <Text tone="text-muted" accessibilityRole="progressbar" accessibilityLabel="Loading">
            Loading…
          </Text>
        ) : totals.categories.length === 0 ? (
          <Text tone="text-muted">No nudge amounts yet. You will be able to set them from the plus.</Text>
        ) : (
          totals.categories.map((item) => <CategoryCard key={item.id} item={item} />)
        )}

        {!showSample && real.status === "error" ? (
          <View className="gap-3">
            <Text tone="danger">We couldn’t load your orders.</Text>
            <Button variant="secondary" title="Try again" loading={real.retrying} onPress={real.reload} />
          </View>
        ) : null}

        {/* The first-day card shows only while there are no orders this month. */}
        {totals.orderCount === 0 && !(real.status === "error" && !showSample) ? <FirstOrderCard /> : null}

        {orders.length > 0 ? (
          <View className="pt-2">
            <Text variant="heading" accessibilityRole="header" className="px-1 pb-1">
              Recent orders
            </Text>
            {orders.map((order, i) => (
              <OrderRow key={order.id} order={order} divider={i < orders.length - 1} />
            ))}
          </View>
        ) : null}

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
