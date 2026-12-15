import { Pressable, type PressableProps } from "react-native";

import { Icon, type IconName } from "./icon";

const variants = {
  surface: { box: "bg-surface shadow-soft", tone: "text" },
  primary: { box: "bg-primary", tone: "text" },
  muted: { box: "bg-background", tone: "text" },
} as const;

export function IconButton({
  icon,
  label,
  variant = "surface",
  size = "md",
  disabled = false,
  className = "",
  ...props
}: Omit<PressableProps, "children"> & {
  icon: IconName;
  /** Read aloud by VoiceOver. */
  label: string;
  variant?: keyof typeof variants;
  /** 56, or 44 for top bars. */
  size?: "md" | "sm";
  disabled?: boolean;
  className?: string;
}) {
  const { box, tone } = variants[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      className={`${size === "sm" ? "size-11" : "size-14"} items-center justify-center rounded-full active:opacity-70 ${box} ${disabled ? "opacity-40" : ""} ${className}`}
      {...props}
    >
      <Icon name={icon} tone={tone} size={22} />
    </Pressable>
  );
}
