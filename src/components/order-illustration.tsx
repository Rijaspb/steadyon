import { View } from "react-native";

import { smoothCorners } from "@/theme/shape";

import { Icon } from "./icon";
import { Text } from "./text";

const bars = ["w-14", "w-12", "w-14", "w-10"] as const;
const prices = ["£9.50", "£7.20", "£5.90", "£2.00"] as const;

/**
 * A picture, not controls: an order confirmation turning into a saved order.
 * The numbers are made up.
 */
export function OrderIllustration() {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="An order confirmation for £24.60 turning into an order ready to save"
      className="flex-row items-center gap-2 rounded-panel bg-tonal px-3 py-8"
      style={smoothCorners}
    >
      <View
        className="flex-1 gap-3 rounded-card bg-surface p-4 shadow-soft"
        style={[smoothCorners, { transform: [{ rotate: "-3deg" }] }]}
      >
        <View className="items-center gap-2">
          <View className="size-10 items-center justify-center rounded-full bg-text">
            <Icon name="check" tone="surface" size={20} />
          </View>
          <Text variant="tag">Order placed</Text>
        </View>
        <View className="gap-2">
          {prices.map((price, i) => (
            <View key={price} className="flex-row items-center justify-between">
              <View className={`h-2 rounded-full bg-border ${bars[i]}`} />
              <Text variant="caption" tone="text-muted">
                {price}
              </Text>
            </View>
          ))}
        </View>
        <View className="flex-row items-center justify-between">
          <Text variant="tag">Total</Text>
          <Text variant="tag">£24.60</Text>
        </View>
      </View>

      <View
        className="flex-1 gap-2 rounded-card bg-surface p-4 shadow-soft"
        style={[smoothCorners, { transform: [{ rotate: "3deg" }] }]}
      >
        <Text variant="tag">Add an order</Text>
        <Text variant="caption" tone="text-muted">
          Amount
        </Text>
        <View className="min-h-10 flex-row items-center gap-2 rounded-full bg-background px-3">
          <Text variant="label" tone="text-muted">
            £
          </Text>
          <Text variant="label">24.60</Text>
        </View>
        <Text variant="caption" tone="text-muted">
          Date
        </Text>
        <View className="min-h-10 justify-center rounded-full bg-background px-3">
          <Text variant="tag">Today</Text>
        </View>
        <View className="min-h-10 items-center justify-center rounded-full bg-primary">
          <Text variant="tag">Save</Text>
        </View>
      </View>

      {/* The arrow sits on the gap between the two cards. */}
      <View
        className="absolute size-10 items-center justify-center rounded-full bg-primary"
        style={{ left: "50%", top: "50%", marginLeft: -20, marginTop: -20 }}
      >
        <Icon name="arrow" size={20} />
      </View>
    </View>
  );
}
