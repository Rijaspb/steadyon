import { Pressable, type PressableProps } from "react-native";

import { Icon, type IconName } from "./icon";

const variants = {
  surface: { box: "bg-surface shadow-soft", tone: "text" },
  primary: { box: "bg-primary", tone: "text" },
} as const;

export function IconButton({
  icon,
  label,
  variant = "surface",
  disabled = false,
  className = "",
  ...props
}: Omit<PressableProps, "children"> & {
  icon: IconName;
  /** Read aloud by VoiceOver. */
  label: string;
  variant?: keyof typeof variants;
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
      className={`size-14 items-center justify-center rounded-full active:opacity-70 ${box} ${disabled ? "opacity-40" : ""} ${className}`}
      {...props}
    >
      <Icon name={icon} tone={tone} size={22} />
    </Pressable>
  );
}
