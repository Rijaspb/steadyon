import { useState } from "react";
import { Pressable, TextInput, View, type TextInputProps } from "react-native";

import { smoothCorners } from "@/theme/shape";

import { Icon, type IconName } from "./icon";
import { Text } from "./text";

const box = "min-h-13 flex-row items-center gap-4 border px-4";

export function TextField({
  icon,
  error,
  label,
  pill = false,
  onFocus,
  onBlur,
  ...props
}: TextInputProps & {
  icon?: IconName;
  error?: string;
  /** Read aloud by VoiceOver. */
  label: string;
  /** Fully rounded and white, for a search box inside a grey panel. */
  pill?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const state = error
    ? "border-danger-border bg-surface"
    : focused
      ? "border-secondary bg-surface"
      : `border-border ${pill ? "bg-surface" : "bg-background"}`;

  return (
    <View className="gap-2">
      <View style={smoothCorners} className={`${box} ${pill ? "rounded-full" : "rounded-field"} ${state}`}>
        {icon ? <Icon name={icon} /> : null}
        <TextInput
          accessibilityLabel={label}
          // No line height here: iOS shifts the text off centre in inputs.
          className="flex-1 py-3 font-figtree text-[16px] text-text placeholder:text-text-muted"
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
      className={`${box} rounded-field border-border bg-background py-3 active:opacity-70`}
    >
      {icon ? <Icon name={icon} /> : null}
      <Text className="flex-1">{value}</Text>
      <Icon name="chevron" size={16} />
    </Pressable>
  );
}
