import { View } from "react-native";

import { smoothCorners } from "@/theme/shape";

import { Icon } from "./icon";
import { Text } from "./text";

/**
 * A picture of the pop-up, not controls. It shows only what Apple's real shield allows:
 * an icon, a title, one short line, two buttons and colours.
 */
export function ShieldPreview({ appName, line }: { appName: string; line: string }) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Example of the pop-up. Pause before ${appName}. ${line} Buttons: Continue and Close app.`}
      className="gap-3 rounded-panel bg-tonal p-4"
      style={smoothCorners}
    >
      <Text variant="caption" tone="text-muted" className="text-center">
        Example
      </Text>
      <View className="items-center gap-3 rounded-panel bg-surface p-6" style={smoothCorners}>
        <View
          className="size-16 items-center justify-center rounded-card bg-primary"
          style={smoothCorners}
        >
          <Icon name="hand" tone="text" size={32} />
        </View>
        <Text variant="title" className="text-center">
          {`Pause before ${appName}`}
        </Text>
        <Text tone="text-muted" className="text-center">
          {line}
        </Text>
        <View className="mt-3 min-h-14 w-full items-center justify-center rounded-full bg-primary">
          <Text variant="button" tone="text">Continue</Text>
        </View>
        <Text variant="label" tone="secondary" className="py-2">
          Close app
        </Text>
      </View>
    </View>
  );
}
