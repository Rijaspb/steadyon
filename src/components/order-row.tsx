import { View } from "react-native";

import type { HomeOrder } from "@/features/home/totals";
import { formatPence } from "@/features/spending/amounts";

import { Text } from "./text";

/** One recent order: a letter tile, the shop, when, and the amount. */
export function OrderRow({ order, divider }: { order: HomeOrder; divider: boolean }) {
  const amount = formatPence(order.amountPence);

  return (
    <View
      accessible
      accessibilityLabel={`${order.merchant}, ${order.when}, ${amount}`}
      className={`min-h-18 flex-row items-center gap-4 py-3 ${divider ? "border-b border-border" : ""}`}
    >
      <View className="size-12 items-center justify-center rounded-full bg-tonal">
        <Text variant="label" tone="secondary">
          {order.merchant.slice(0, 1).toUpperCase()}
        </Text>
      </View>
      <View className="flex-1">
        <Text variant="title">{order.merchant}</Text>
        <Text tone="text-muted">{order.when}</Text>
      </View>
      <Text variant="title">{amount}</Text>
    </View>
  );
}
