import { Text as RNText, type TextProps } from "react-native";

import type { Tone } from "@/theme/tones";

const variants = {
  display: "font-figtree-extrabold text-display",
  /** Big screen headlines, e.g. the welcome slides. */
  hero: "font-figtree-extrabold text-hero tracking-tight",
  /** The "steady on" wordmark. */
  logo: "font-figtree-extrabold text-logo tracking-tight",
  heading: "font-figtree-bold text-heading",
  title: "font-figtree-bold text-title",
  button: "font-figtree-bold text-button",
  label: "font-figtree-bold text-body",
  body: "font-figtree text-body",
  caption: "font-figtree-medium text-caption",
  /** Short bold labels: chips, badges, segments. */
  tag: "font-figtree-bold text-caption",
} as const;

const tones: Record<Tone, string> = {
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

export type TextVariant = keyof typeof variants;

export function Text({
  variant = "body",
  tone = "text",
  className = "",
  ...props
}: TextProps & { variant?: TextVariant; tone?: Tone; className?: string }) {
  return <RNText className={`${variants[variant]} ${tones[tone]} ${className}`} {...props} />;
}
