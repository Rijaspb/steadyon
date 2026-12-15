import { Image } from "expo-image";
import { ActivityIndicator, Pressable, View, type PressableProps } from "react-native";

import { smoothCorners } from "@/theme/shape";
import type { Tone } from "@/theme/tones";

import { Icon, type IconName } from "./icon";
import { Text } from "./text";

const variants = {
  primary: { box: "bg-primary", tone: "text", spinner: "text-text" },
  secondary: { box: "bg-surface border border-border", tone: "text", spinner: "text-text" },
  dark: { box: "bg-text", tone: "surface", spinner: "text-surface" },
  tonal: { box: "bg-tonal", tone: "text", spinner: "text-text" },
} as const satisfies Record<string, { box: string; tone: Tone; spinner: string }>;

const sizes = {
  sm: "min-h-12 px-6",
  md: "min-h-14 px-6",
} as const;

export function Button({
  title,
  variant = "primary",
  size = "md",
  icon,
  iconAfter,
  logo,
  loading = false,
  disabled = false,
  className = "",
  ...props
}: Omit<PressableProps, "children"> & {
  title: string;
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  icon?: IconName;
  iconAfter?: IconName;
  /** Company logo before the title, for the sign-in buttons only. */
  logo?: "apple" | "google";
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  const { box, tone, spinner } = variants[variant];
  const off = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: off, busy: loading }}
      disabled={off}
      style={smoothCorners}
      className={`flex-row items-center justify-center gap-3 rounded-full py-2 active:opacity-70 ${sizes[size]} ${box} ${disabled ? "opacity-40" : ""} ${className}`}
      {...props}
    >
      {loading ? (
        <View>
          <ActivityIndicator className={spinner} />
        </View>
      ) : (
        <>
          {icon ? <Icon name={icon} tone={tone} /> : null}
          {logo === "apple" ? <Icon name="apple" tone={tone} /> : null}
          {/* Google's logo keeps its own colours, so it is an image, not a toned icon. */}
          {logo === "google" ? (
            <Image
              source={require("@/assets/images/brands/google-g.png")}
              style={{ width: 20, height: 20 }}
            />
          ) : null}
          <Text variant="button" tone={tone} className="shrink text-center">
            {title}
          </Text>
          {iconAfter ? <Icon name={iconAfter} tone={tone} /> : null}
        </>
      )}
    </Pressable>
  );
}
