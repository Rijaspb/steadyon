import { Pressable, View } from "react-native";

import { smoothCorners } from "@/theme/shape";

import { Icon, type IconName } from "./icon";
import { Text } from "./text";

export function NudgeCard({
  icon,
  title,
  message,
  onPress,
}: {
  icon: IconName;
  title: string;
  message: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title} ${message}`}
      onPress={onPress}
      style={smoothCorners}
      className="flex-row items-center gap-4 rounded-card bg-tonal p-4 active:opacity-70"
    >
      <Icon name={icon} tone="secondary" size={28} />
      <View className="flex-1">
        <Text variant="label">{title}</Text>
        <Text variant="caption" tone="text-muted">
          {message}
        </Text>
      </View>
      <Icon name="chevron" tone="secondary" size={16} />
    </Pressable>
  );
}
