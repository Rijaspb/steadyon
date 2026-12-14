import type { ComponentType } from "react";
import type { ColorValue } from "react-native";

import type { Tone } from "./tones";

export function withTone<P extends object>(
  Component: ComponentType<P & { color?: ColorValue }>,
) {
  return function Toned({ tone, ...props }: P & { tone: Tone }) {
    return <Component {...(props as unknown as P)} color={`var(--color-${tone})`} />;
  };
}
