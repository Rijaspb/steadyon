import { View } from "react-native";

import { Icon, type IconName } from "./icon";
import { Text } from "./text";

const tones = {
  neutral: "bg-background",
  info: "bg-tonal",
  track: "bg-track",
  warning: "bg-warning-bg",
  over: "bg-over-bg",
  success: "bg-success-bg",
} as const;

export function Badge({
  title,
  tone = "info",
  icon,
}: {
  title: string;
  tone?: keyof typeof tones;
  icon?: IconName;
}) {
  return (
    <View className={`flex-row items-center gap-2 self-start rounded-full px-4 py-2 ${tones[tone]}`}>
      {icon ? <Icon name={icon} size={16} /> : null}
      <Text variant="tag">
        {title}
      </Text>
    </View>
  );
}
