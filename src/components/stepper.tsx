import { View } from "react-native";

import { IconButton } from "./icon-button";
import { Text } from "./text";

export function Stepper({
  value,
  label,
  onDecrease,
  onIncrease,
  canDecrease = true,
}: {
  /** Already formatted, for example "£100". */
  value: string;
  /** What is being changed, for VoiceOver. */
  label: string;
  onDecrease: () => void;
  onIncrease: () => void;
  canDecrease?: boolean;
}) {
  return (
    <View className="flex-row items-center gap-4">
      <IconButton icon="minus" label={`Lower ${label}`} disabled={!canDecrease} onPress={onDecrease} />
      <Text variant="heading" accessibilityLiveRegion="polite">
        {value}
      </Text>
      <IconButton icon="plus" label={`Raise ${label}`} variant="primary" onPress={onIncrease} />
    </View>
  );
}
