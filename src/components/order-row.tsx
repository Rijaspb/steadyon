import { Pressable, View } from "react-native";

import type { HomeOrder } from "@/features/home/totals";
import { formatPence } from "@/features/spending/amounts";

import { Text } from "./text";

/** One recent order: a letter tile, the shop, when, and the amount. */
export function OrderRow({
  order,
  divider,
  onPress,
}: {
  order: HomeOrder;
  divider: boolean;
  /** Tapping the row (to edit the order). Not tappable without it. */
  onPress?: () => void;
}) {
  const amount = formatPence(order.amountPence);

  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      accessible
      accessibilityLabel={`${order.merchant}, ${order.when}, ${amount}`}
      accessibilityHint={onPress ? "Edit or delete this order" : undefined}
      disabled={!onPress}
      onPress={onPress}
      className={`min-h-18 flex-row items-center gap-4 py-3 active:opacity-70 ${divider ? "border-b border-border" : ""}`}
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
    </Pressable>
  );
}
