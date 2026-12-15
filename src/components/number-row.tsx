import { View } from "react-native";

import { Text } from "./text";

/** A numbered step: a round number and one line. */
export function NumberRow({ number, title }: { number: number; title: string }) {
  return (
    <View className="flex-row items-center gap-3">
      <View className="size-8 items-center justify-center rounded-full bg-tonal" accessible={false}>
        <Text variant="tag" tone="secondary">
          {number}
        </Text>
      </View>
      <Text variant="label" className="flex-1">
        {title}
      </Text>
    </View>
  );
}
