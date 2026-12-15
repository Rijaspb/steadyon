import { View } from "react-native";

import { categories, type CategoryId } from "@/features/categories";
import { formatPounds } from "@/features/spending/amounts";
import type { Spending } from "@/features/spending/types";
import { smoothCorners } from "@/theme/shape";

import { Icon } from "./icon";
import { Text } from "./text";

/** What the user has set up: how many apps, and each category with its nudge amount. */
export function SummaryBox({
  appsLabel,
  spending,
}: {
  appsLabel: string;
  spending: Spending;
}) {
  const ticked = categories.filter((c) => spending[c.id as CategoryId]);

  return (
    <View className="gap-3 rounded-panel bg-background p-4" style={smoothCorners}>
      <Text variant="caption" tone="text-muted">
        {appsLabel}
      </Text>
      {ticked.length === 0 ? (
        <Text tone="text-muted">Nothing set up yet.</Text>
      ) : (
        ticked.map((c) => (
          <View key={c.id} className="flex-row items-center gap-3">
            <View className="size-8 items-center justify-center rounded-full bg-primary">
              <Icon name={c.icon} tone="text" size={16} />
            </View>
            <Text variant="label" className="flex-1">
              {c.name}
            </Text>
            <Text tone="text-muted">{`nudge at ${formatPounds(spending[c.id]?.nudgeAtPounds ?? 0)}`}</Text>
          </View>
        ))
      )}
    </View>
  );
}
