import { requireOptionalNativeModule } from "expo";

import { nothingPicked, type Picked } from "./picked";

export { nothingPicked, type Picked };

type Library = typeof import("react-native-device-activity");

// The library fails to draw without its native code (Expo Go), so load it only when that is there.
const library: Library | null = requireOptionalNativeModule("ReactNativeDeviceActivity")
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    require("react-native-device-activity")
  : null;

/** The name the choice is saved under, on the phone, in the App Group. */
const SELECTION_ID = "steadyon-apps";

export const screenTimeAvailable: boolean = library !== null;

/** Shows Apple's permission sheet if needed. False if the user says no. */
export async function allowScreenTime(): Promise<boolean> {
  if (!library) return false;
  const { approved } = library.AuthorizationStatus;
  if (library.getAuthorizationStatus() === approved) return true;
  try {
    await library.requestAuthorization("individual");
  } catch {
    return false;
  }
  return (await library.pollAuthorizationStatus()) === approved;
}

function toPicked(counts?: {
  applicationCount: number;
  categoryCount: number;
  webDomainCount: number;
}): Picked {
  if (!counts) return nothingPicked;
  return {
    apps: counts.applicationCount,
    categories: counts.categoryCount,
    websites: counts.webDomainCount,
  };
}

/**
 * The saved selection as it is right now, so it can be put back. The value is Apple's opaque
 * token (we cannot read names from it); it is only kept in memory.
 */
export type SelectionSnapshot = { value: string | undefined };

export function snapshotSelection(): SelectionSnapshot | null {
  if (!library) return null;
  return { value: library.getFamilyActivitySelectionId(SELECTION_ID) };
}

/** Puts back what `snapshotSelection` saw. Apple's picker saves every tick as it happens. */
export function restoreSelection(snapshot: SelectionSnapshot) {
  if (!library) return;
  if (snapshot.value) {
    library.setFamilyActivitySelectionId({ id: SELECTION_ID, familyActivitySelection: snapshot.value });
    return;
  }
  // Nothing was saved before: take the new choice away again.
  const all = library.userDefaultsGet<Record<string, string>>("familyActivitySelectionIds") ?? {};
  const { [SELECTION_ID]: _removed, ...rest } = all;
  library.userDefaultsSet("familyActivitySelectionIds", rest);
}

/** What was chosen last time. */
export function savedSelection(): Picked {
  if (!library?.getFamilyActivitySelectionId(SELECTION_ID)) return nothingPicked;
  return toPicked(library.activitySelectionMetadata({ activitySelectionId: SELECTION_ID }));
}

/** Apple's own list of apps, inside our screen. The library saves the choice itself. */
export function AppPicker({ onChange }: { onChange: (picked: Picked) => void }) {
  if (!library) return null;
  const { DeviceActivitySelectionViewPersisted } = library;

  return (
    <DeviceActivitySelectionViewPersisted
      familyActivitySelectionId={SELECTION_ID}
      // Keeps a picked category usable for "Continue" on the shield later.
      includeEntireCategory
      onSelectionChange={(event) => onChange(toPicked(event.nativeEvent))}
      style={{ flex: 1 }}
    />
  );
}
