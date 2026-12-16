import { View } from "react-native";

import { IconButton } from "./icon-button";

/** Top bar: an optional back arrow and one dash per step (no dashes when `total` is 0). */
export function StepHeader({
  step,
  total = 5,
  onBack,
}: {
  step: number;
  total?: number;
  onBack?: () => void;
}) {
  return (
    <View className="h-11 flex-row items-center justify-center">
      {onBack ? (
        <IconButton
          icon="back"
          label="Back"
          variant="muted"
          size="sm"
          onPress={onBack}
          className="absolute left-0"
        />
      ) : null}
      {total > 0 ? (
        <View
          className="flex-row gap-2"
          accessible
          accessibilityLabel={`Step ${step} of ${total}`}
        >
          {Array.from({ length: total }, (_, i) => (
            <View
              key={i}
              className={`h-1 w-8 rounded-full ${i === step - 1 ? "bg-primary" : "bg-border"}`}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}
