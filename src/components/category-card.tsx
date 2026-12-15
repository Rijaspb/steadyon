import { View } from "react-native";

import type { CategoryTotal } from "@/features/home/totals";
import { formatPounds } from "@/features/spending/amounts";
import { smoothCorners } from "@/theme/shape";

import { Icon } from "./icon";
import { Text } from "./text";

/** One category on Home: spent so far against its nudge amount. Amber once the nudge is reached. */
export function CategoryCard({ item }: { item: CategoryTotal }) {
  const spent = formatPounds(Math.round(item.spentPence / 100));
  const nudge = formatPounds(item.nudgeAtPounds);
  const percent = Math.round(item.progress * 100);

  return (
    <View
      accessible
      accessibilityLabel={`${item.name}: ${spent} of ${nudge}${item.reached ? ". Nudge reached." : ""}`}
      className="gap-3 rounded-panel bg-background p-4"
      style={smoothCorners}
    >
      <View className="flex-row items-center gap-3">
        <View className="size-10 items-center justify-center rounded-full border border-border bg-surface">
          <Icon name={item.icon} tone="secondary" size={18} />
        </View>
        <Text variant="title" className="flex-1">
          {item.name}
        </Text>
        <Text tone="text-muted">{`${spent} of ${nudge}`}</Text>
      </View>

      <View className="h-2 overflow-hidden rounded-full bg-tonal">
        {/* The width is data, so it cannot be a class name. */}
        <View
          className={`h-full rounded-full ${item.reached ? "bg-amber" : "bg-primary"}`}
          style={{ width: `${percent}%` }}
        />
      </View>

      {item.reached ? (
        <View className="flex-row items-center gap-2">
          <Icon name="bell" tone="amber-text" size={16} />
          <Text variant="label" tone="amber-text">
            Nudge reached
          </Text>
        </View>
      ) : null}
    </View>
  );
}
