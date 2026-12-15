// Screen Time only exists on iPhone. This is the version for the browser.
// Keep the exports the same as screen-time.ios.tsx.

import { nothingPicked, type Picked } from "./picked";

export { nothingPicked, type Picked };

export const screenTimeAvailable: boolean = false;

export async function allowScreenTime(): Promise<boolean> {
  return false;
}

export function savedSelection(): Picked {
  return nothingPicked;
}

export function AppPicker(_props: { onChange: (picked: Picked) => void }) {
  return null;
}
