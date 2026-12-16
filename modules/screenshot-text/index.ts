// Apple's Vision text recognition, on the phone (see ios/ScreenshotTextModule.swift).
// null where the native code is not there: Expo Go, the browser, Android.
import { requireOptionalNativeModule } from "expo";

export type ReadLine = {
  text: string;
  /** From the top left of the picture, 0 to 1. */
  x: number;
  y: number;
  height: number;
};

type ScreenshotTextModule = {
  readLines(uri: string): Promise<ReadLine[]>;
  clearPickedImages(): Promise<number>;
};

export default requireOptionalNativeModule<ScreenshotTextModule>("ScreenshotText");
