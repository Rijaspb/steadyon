import { Switch, type ColorValue, type SwitchProps } from "react-native";

import { withTone } from "@/theme/tone";

function TintedSwitch({ color, ...props }: SwitchProps & { color?: ColorValue }) {
  // Web only: without this the thumb is green. iOS ignores it.
  const web = { activeThumbColor: "var(--color-surface)" };
  return <Switch {...web} {...props} trackColor={{ true: color }} />;
}

const TonedSwitch = withTone(TintedSwitch);

/** The system switch, tinted with the primary colour. */
export function Toggle({ label, ...props }: SwitchProps & { label: string }) {
  return <TonedSwitch tone="primary" accessibilityLabel={label} {...props} />;
}
