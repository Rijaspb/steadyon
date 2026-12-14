import { Pressable, type PressableProps } from "react-native";

import { Icon, type IconName } from "./icon";
import { Text } from "./text";

export function Chip({
  title,
  icon,
  selected = false,
  suggested = false,
  className = "",
  ...props
}: Omit<PressableProps, "children"> & {
  title: string;
  icon?: IconName;
  selected?: boolean;
  /** Pale blue, for a shop the app has guessed. */
  suggested?: boolean;
  className?: string;
}) {
  const box = selected ? "bg-primary" : suggested ? "bg-tonal" : "bg-surface";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ selected }}
      className={`min-h-12 flex-row items-center justify-center gap-2 rounded-full px-4 py-2 active:opacity-70 ${box} ${className}`}
      {...props}
    >
      {icon ? <Icon name={icon} size={18} /> : null}
      <Text variant="tag">
        {title}
      </Text>
    </Pressable>
  );
}
