// Reading screenshots needs Apple's Vision, so it is iPhone only (see ocr.ios.ts).
// Keep the exports the same as ocr.ios.ts.
import type { ScannedOrder } from "./parse.ts";

export type Scan = { order: ScannedOrder | null; leftover: number };

export const canScan: boolean = false;
export const pendingScan = (): Promise<Scan> | null => null;
export const clearPendingScan = () => {};
export const pickScreenshot = async (): Promise<boolean> => false;
export const clearPickedImages = async (): Promise<number> => 0;
