import { Pressable, View, type PressableProps } from "react-native";

import { smoothCorners } from "@/theme/shape";

import { Icon } from "./icon";
import { Text } from "./text";

/** A plan you can pick on the paywall. */
export function PlanCard({
  name,
  price,
  extra,
  tag,
  selected,
  ...props
}: Omit<PressableProps, "children"> & {
  name: string;
  price: string;
  extra?: string;
  tag?: string;
  selected: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={`${name}, ${price}${extra ? `, ${extra}` : ""}${tag ? `, ${tag}` : ""}`}
      accessibilityState={{ selected }}
      style={smoothCorners}
      className={`min-h-24 flex-row items-center gap-4 rounded-panel border-2 px-4 py-4 active:opacity-80 ${
        selected ? "border-secondary bg-tonal" : "border-border bg-surface"
      }`}
      {...props}
    >
      <View
        className={`size-8 items-center justify-center rounded-full ${
          selected ? "bg-secondary" : "border-2 border-border"
        }`}
      >
        {selected ? <Icon name="check" tone="surface" size={16} /> : null}
      </View>
      <View className="flex-1">
        <Text variant="title">{name}</Text>
        <Text tone="text-muted">{price}</Text>
        {extra ? <Text tone="text-muted">{extra}</Text> : null}
      </View>
      {tag ? (
        <View className="rounded-full bg-primary px-4 py-2">
          <Text variant="tag" tone="text">
            {tag}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}
