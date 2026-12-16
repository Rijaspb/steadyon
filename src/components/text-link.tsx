import { Pressable, type PressableProps } from "react-native";

import { Text } from "./text";

/** Plain tappable text, for small links such as "Restore purchases". */
export function TextLink({
  title,
  strong = false,
  danger = false,
  ...props
}: Omit<PressableProps, "children"> & { title: string; strong?: boolean; danger?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      hitSlop={8}
      className="min-h-11 justify-center active:opacity-60"
      {...props}
    >
      <Text
        variant={strong ? "label" : "caption"}
        tone={danger ? "danger" : strong ? "secondary" : "text-muted"}
        className="text-center"
      >
        {title}
      </Text>
    </Pressable>
  );
}
