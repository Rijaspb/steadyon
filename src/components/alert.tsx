import { Pressable, View } from "react-native";

import { smoothCorners } from "@/theme/shape";

import { Icon } from "./icon";
import { Text } from "./text";

const tones = {
  success: { box: "bg-success-bg", dot: "bg-success", icon: "check" },
  error: { box: "bg-danger-bg", dot: "bg-danger", icon: "close" },
} as const;

export function Alert({
  message,
  tone = "success",
  onClose,
}: {
  message: string;
  tone?: keyof typeof tones;
  onClose?: () => void;
}) {
  const { box, dot, icon } = tones[tone];

  return (
    <View
      accessibilityLiveRegion="polite"
      style={smoothCorners}
      className={`min-h-13 flex-row items-center gap-4 rounded-field px-4 py-3 ${box}`}
    >
      <View className={`size-8 items-center justify-center rounded-full ${dot}`}>
        <Icon name={icon} tone="surface" size={16} />
      </View>
      <Text variant="caption" className="flex-1">
        {message}
      </Text>
      {onClose ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
          hitSlop={16}
          onPress={onClose}
          className="active:opacity-70"
        >
          <Icon name="close" size={16} />
        </Pressable>
      ) : null}
    </View>
  );
}
