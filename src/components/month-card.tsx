import { View } from "react-native";

import { formatPounds } from "@/features/spending/amounts";
import type { MonthTotals } from "@/features/home/totals";
import { smoothCorners } from "@/theme/shape";

import { Ring } from "./ring";
import { Text } from "./text";

/** The big card on Home: this month's total, the ring and what is left before the nudges. */
export function MonthCard({ totals }: { totals: MonthTotals }) {
  const { spentPence, leftPence, percent, nudgeTotalPounds, allReached } = totals;

  const caption =
    nudgeTotalPounds === 0
      ? "No nudge amounts set yet"
      : allReached
        ? "All your nudges reached"
        : `${formatPounds(Math.round(leftPence / 100))} left before your nudges`;

  return (
    <View
      className="flex-row items-center gap-4 rounded-panel bg-tonal px-6 py-6"
      style={smoothCorners}
    >
      <View className="flex-1 gap-1">
        <Text variant="label" tone="text-muted">
          This month
        </Text>
        <Text variant="display" accessibilityLabel={`Spent this month: ${formatPounds(Math.round(spentPence / 100))}`}>
          {formatPounds(Math.round(spentPence / 100))}
        </Text>
        <Text variant="label" tone="secondary">
          {caption}
        </Text>
      </View>
      <Ring percent={percent} label={`${percent} percent of your nudges used`} />
    </View>
  );
}
