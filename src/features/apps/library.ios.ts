import { requireOptionalNativeModule } from "expo";

export type Library = typeof import("react-native-device-activity");

// The library fails to draw without its native code (Expo Go), so load it only when that is there.
export const library: Library | null = requireOptionalNativeModule("ReactNativeDeviceActivity")
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    require("react-native-device-activity")
  : null;
