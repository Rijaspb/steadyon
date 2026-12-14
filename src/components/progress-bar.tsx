import { View } from "react-native";

export function ProgressBar({
  progress,
  label,
}: {
  /** 0 to 1. Values outside this are clamped. */
  progress: number;
  label: string;
}) {
  const percent = Math.round(Math.min(Math.max(progress, 0), 1) * 100);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      className="h-2 overflow-hidden rounded-full bg-border"
    >
      {/* The width is data, so it cannot be a class name. */}
      <View className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
    </View>
  );
}
