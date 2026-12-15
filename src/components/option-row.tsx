import { Pressable, View, type PressableProps } from "react-native";

import { smoothCorners } from "@/theme/shape";

import { Icon, type IconName } from "./icon";
import { Text } from "./text";

/** A tappable row in a sheet: a round icon, a title, a short line and a chevron. */
export function OptionRow({
  icon,
  title,
  subtitle,
  ...props
}: Omit<PressableProps, "children"> & { icon: IconName; title: string; subtitle: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      style={smoothCorners}
      className="min-h-20 flex-row items-center gap-4 rounded-card bg-background px-4 py-3 active:opacity-70"
      {...props}
    >
      <View className="size-14 items-center justify-center rounded-full bg-tonal">
        <Icon name={icon} tone="secondary" size={24} />
      </View>
      <View className="flex-1">
        <Text variant="title">{title}</Text>
        <Text tone="text-muted">{subtitle}</Text>
      </View>
      <Icon name="chevron" tone="text-muted" size={16} />
    </Pressable>
  );
}
