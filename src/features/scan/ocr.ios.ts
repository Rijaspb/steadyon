// Picks one screenshot and reads it on the phone. The picture is never uploaded, and the text is
// never logged or saved: it stays in memory until it has been matched.
import * as ImagePicker from "expo-image-picker";

import ScreenshotText from "../../../modules/screenshot-text";

import { ukDay } from "../orders/dates.ts";
import { readOrder, type ScannedOrder } from "./parse.ts";

/** order: null if the picture could not be read. leftover: temporary copies found afterwards (should be 0). */
export type Scan = { order: ScannedOrder | null; leftover: number };

/** False in Expo Go, where the native code is not there. */
export const canScan = ScreenshotText !== null;

// The reading in progress, for the "Reading your screenshot" page. In memory only.
let pending: Promise<Scan> | null = null;

export const pendingScan = () => pending;
export function clearPendingScan() {
  pending = null;
}

async function read(uri: string): Promise<Scan> {
  let order: ScannedOrder | null = null;
  try {
    const lines = await ScreenshotText!.readLines(uri);
    order = readOrder(lines, ukDay(new Date()));
  } catch {
    // Nothing about the picture goes into a message or a log.
  }
  const leftover = await clearPickedImages();
  return { order, leftover };
}

/** Opens Apple's photo picker (no photo permission needed). False if the user cancelled. */
export async function pickScreenshot(): Promise<boolean> {
  if (!ScreenshotText) return false;
  await clearPickedImages();
  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"] });
  if (result.canceled) return false;
  // Start reading at once, so the copy is deleted even if the next page never opens.
  pending = read(result.assets[0].uri);
  return true;
}

export async function clearPickedImages(): Promise<number> {
  try {
    return (await ScreenshotText?.clearPickedImages()) ?? 0;
  } catch {
    return 0;
  }
}
