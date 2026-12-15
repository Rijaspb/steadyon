import { View } from "react-native";

import { Icon, type IconName } from "./icon";
import { Text } from "./text";

/** A round icon, a bold line and a muted line. `slash` crosses the icon out, for "no …". */
export function InfoRow({
  icon,
  slash = false,
  title,
  body,
}: {
  icon: IconName;
  slash?: boolean;
  title: string;
  body: string;
}) {
  return (
    <View className="flex-row items-start gap-4">
      <View className="size-12 items-center justify-center rounded-full bg-tonal">
        <Icon name={icon} tone="secondary" size={24} />
        {slash ? <View className="absolute h-0.5 w-8 -rotate-45 rounded-full bg-secondary" /> : null}
      </View>
      <View className="flex-1 gap-1">
        <Text variant="title">{title}</Text>
        <Text tone="text-muted">{body}</Text>
      </View>
    </View>
  );
}
