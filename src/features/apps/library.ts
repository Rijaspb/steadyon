// Screen Time only exists on iPhone. Keep the exports the same as library.ios.ts.
export type Library = typeof import("react-native-device-activity");

export const library: Library | null = null;
