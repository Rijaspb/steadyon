import { Pressable, View, type PressableProps } from "react-native";

import { smoothCorners } from "@/theme/shape";

import { Icon } from "./icon";
import { Text } from "./text";

/** A tickable row with a letter tile, for example a shop. */
export function CheckRow({
  title,
  checked,
  divider = false,
  ...props
}: Omit<PressableProps, "children"> & {
  title: string;
  checked: boolean;
  /** A line above the row. */
  divider?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={title}
      accessibilityState={{ checked }}
      className="flex-row items-center gap-3 active:opacity-70"
      {...props}
    >
      <View
        className={`size-6 items-center justify-center rounded-full ${checked ? "bg-secondary" : "border-2 border-border"}`}
      >
        {checked ? <Icon name="check" tone="surface" size={14} /> : null}
      </View>
      <View
        className={`min-h-13 flex-1 flex-row items-center gap-3 ${divider ? "border-t border-border" : ""}`}
      >
        <View
          style={smoothCorners}
          className="size-9 items-center justify-center rounded-field border border-border bg-surface"
        >
          <Text variant="tag" tone="secondary">
            {title[0]}
          </Text>
        </View>
        <Text className="flex-1">{title}</Text>
      </View>
    </Pressable>
  );
}
