import { Pressable, View } from "react-native";

import { Text } from "./text";

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View className="flex-row self-start rounded-full bg-surface p-1">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            className={`min-h-12 items-center justify-center rounded-full px-8 active:opacity-70 ${selected ? "bg-text" : ""}`}
          >
            <Text variant="tag" tone={selected ? "surface" : "text"}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
