import { styled } from "nativewind";
import type { ComponentType } from "react";
import type { ColorValue } from "react-native";

import type { Tone } from "./tones";

const toneClass: Record<Tone, string> = {
  primary: "text-primary",
  secondary: "text-secondary",
  text: "text-text",
  "text-muted": "text-text-muted",
  surface: "text-surface",
  border: "text-border",
  success: "text-success",
  danger: "text-danger",
  "amber-text": "text-amber-text",
};

/**
 * For native components that take a colour as a prop (icons, switches), so the
 * value still comes from the theme.
 */
export function withTone<P extends object>(
  Component: ComponentType<P & { color?: ColorValue }>,
) {
  const Styled = styled(Component as ComponentType<object>, {
    className: { target: false, nativeStyleMapping: { color: true } },
  } as never) as unknown as ComponentType<P & { className: string }>;

  return function Toned({ tone, ...props }: P & { tone: Tone }) {
    return <Styled {...(props as unknown as P)} className={toneClass[tone]} />;
  };
}
