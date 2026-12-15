import { Children, type ReactNode } from "react";
import { Pressable, View, type PressableProps } from "react-native";

import { smoothCorners } from "@/theme/shape";

import { Icon } from "./icon";
import { Text } from "./text";

/** A small heading and a grey panel of rows, with a line between the rows. */
export function SettingsGroup({ title, children }: { title: string; children: ReactNode }) {
  const rows = Children.toArray(children);

  return (
    <View className="gap-2">
      <Text variant="label" tone="text-muted" accessibilityRole="header" className="px-3">
        {title}
      </Text>
      <View className="rounded-panel bg-background px-4" style={smoothCorners}>
        {rows.map((row, i) => (
          <View key={i} className={i > 0 ? "border-t border-border" : ""}>
            {row}
          </View>
        ))}
      </View>
    </View>
  );
}

/** One row in a settings group. */
export function SettingsRow({
  title,
  chevron = false,
  danger = false,
  ...props
}: Omit<PressableProps, "children"> & { title: string; chevron?: boolean; danger?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      className="min-h-14 flex-row items-center gap-4 py-3 active:opacity-60"
      {...props}
    >
      <Text variant="title" tone={danger ? "danger" : "text"} className="flex-1">
        {title}
      </Text>
      {chevron ? <Icon name="chevron" tone="text-muted" size={16} /> : null}
    </Pressable>
  );
}
