import { Pressable, type PressableProps } from "react-native";

import { Icon, type IconName } from "./icon";
import { Text } from "./text";

export function ListRow({
  icon,
  title,
  ...props
}: Omit<PressableProps, "children"> & { icon: IconName; title: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      className="min-h-14 flex-row items-center gap-4 py-2 active:opacity-70"
      {...props}
    >
      <Icon name={icon} />
      <Text variant="label" className="flex-1">
        {title}
      </Text>
      <Icon name="chevron" tone="text-muted" size={16} />
    </Pressable>
  );
}
