import { View, type ViewProps } from "react-native";

import { smoothCorners } from "@/theme/shape";

import { Icon, type IconName } from "./icon";
import { Text } from "./text";

/** A grey card with an icon tile, a name and a line under it. The fields go inside. */
export function SpendCard({
  icon,
  title,
  subtitle,
  children,
  ...props
}: ViewProps & { icon: IconName; title: string; subtitle: string }) {
  return (
    <View style={smoothCorners} className="gap-4 rounded-panel bg-background p-4" {...props}>
      <View className="flex-row items-center gap-3">
        <View
          style={smoothCorners}
          className="size-12 items-center justify-center rounded-field border border-border bg-surface"
        >
          <Icon name={icon} tone="secondary" size={24} />
        </View>
        <View className="flex-1">
          <Text variant="title">{title}</Text>
          <Text variant="caption" tone="text-muted">
            {subtitle}
          </Text>
        </View>
      </View>
      {children}
    </View>
  );
}
