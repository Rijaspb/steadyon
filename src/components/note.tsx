import { View } from "react-native";

import { Icon, type IconName } from "./icon";
import { Text } from "./text";

/** A small icon and a muted line, for a reassuring note under something bigger. */
export function Note({
  icon,
  children,
  className = "",
}: {
  icon: IconName;
  children: string;
  className?: string;
}) {
  return (
    <View className={`flex-row items-start gap-3 px-1 ${className}`}>
      <Icon name={icon} tone="secondary" />
      <Text variant="caption" tone="text-muted" className="shrink">
        {children}
      </Text>
    </View>
  );
}
