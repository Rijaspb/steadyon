import { View } from "react-native";

import { smoothCorners } from "@/theme/shape";

import { Icon } from "./icon";
import { Text } from "./text";

/** The first-day card on Home, before there are any orders. */
export function FirstOrderCard() {
  return (
    <View
      accessible
      className="flex-row items-center gap-4 rounded-panel border-2 border-tonal bg-surface p-4"
      style={smoothCorners}
    >
      <View className="size-14 items-center justify-center rounded-full bg-primary">
        <Icon name="plus" size={28} />
      </View>
      <View className="flex-1 gap-1">
        <Text variant="title">Add your first order</Text>
        <Text tone="text-muted">Tap the plus below. Screenshot an order confirmation or type it in.</Text>
      </View>
    </View>
  );
}
