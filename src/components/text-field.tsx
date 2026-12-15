import { useState } from "react";
import { Pressable, TextInput, View, type TextInputProps } from "react-native";

import { smoothCorners } from "@/theme/shape";
import type { Tone } from "@/theme/tones";

import { Icon, type IconName } from "./icon";
import { Text } from "./text";

const box = "min-h-13 flex-row items-center border px-4";

export function TextField({
  icon,
  iconTone = "text",
  prefix,
  error,
  label,
  pill = false,
  bold = false,
  onFocus,
  onBlur,
  ...props
}: TextInputProps & {
  icon?: IconName;
  iconTone?: Tone;
  /** Text before the value, for example "£". */
  prefix?: string;
  error?: string;
  /** Read aloud by VoiceOver. */
  label: string;
  /** Fully rounded and white, for a search box inside a grey panel. */
  pill?: boolean;
  /** Bold value, for amounts. */
  bold?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const state = error
    ? "border-danger-border bg-surface"
    : focused
      ? "border-secondary bg-surface"
      : `border-border ${pill ? "bg-surface" : "bg-background"}`;

  return (
    <View className="gap-2">
      <View
        style={smoothCorners}
        className={`${box} ${prefix ? "gap-2" : "gap-4"} ${pill ? "rounded-full" : "rounded-field"} ${state}`}
      >
        {icon ? <Icon name={icon} tone={iconTone} /> : null}
        {prefix ? <Text variant="label" tone="text-muted">{prefix}</Text> : null}
        <TextInput
          accessibilityLabel={label}
          // No line height here: iOS shifts the text off centre in inputs.
          className={`flex-1 py-3 ${bold ? "font-figtree-bold" : "font-figtree"} text-[16px] text-text placeholder:text-text-muted`}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          {...props}
        />
      </View>
      {error ? (
        <Text variant="caption" tone="danger" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

/** Looks like a field but opens a picker, for example the order date. */
export function SelectField({
  icon,
  value,
  label,
  onPress,
}: {
  icon?: IconName;
  value: string;
  label: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
      onPress={onPress}
      style={smoothCorners}
      className={`${box} gap-4 rounded-field border-border bg-background py-3 active:opacity-70`}
    >
      {icon ? <Icon name={icon} /> : null}
      <Text className="flex-1">{value}</Text>
      <Icon name="chevron" size={16} />
    </Pressable>
  );
}
