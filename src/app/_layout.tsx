import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

import { SessionProvider, useSession } from "@/features/auth/session";
import { OrdersProvider } from "@/features/orders/provider";
import { clearPickedImages } from "@/features/scan/ocr";
import { SetupProvider, useSetup } from "@/features/setup/provider";
import { placeFor } from "@/features/setup/route";
import { fonts } from "@/theme/fonts";

import "../global.css";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <SessionProvider>
      <SetupProvider>
        <OrdersProvider>
          <Screens />
        </OrdersProvider>
      </SetupProvider>
    </SessionProvider>
  );
}

function Screens() {
  const [loaded, error] = useFonts(fonts);
  const { session, loading } = useSession();
  const { status, onboardingDone } = useSetup();
  // Wait for the fonts, the saved session, and (when signed in) the saved setup.
  // If a font fails to load, carry on with the system font.
  const ready = (loaded || error !== null) && !loading && status !== "loading";

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  // Delete any picked screenshot left behind if the app was closed while reading it.
  useEffect(() => {
    void clearPickedImages();
  }, []);

  if (!ready) return null;

  // Where the user belongs. When a group locks (sign-in, sign-out, setup loaded), `redirectTo`
  // moves them there.
  const place = placeFor(session, status, onboardingDone);
  const home = {
    welcome: "(auth)/welcome",
    retry: "setup-error",
    home: "(tabs)",
    onboarding: "(onboarding)/apps",
  }[place];
  const signedIn = session !== null && status === "ready";

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Protected guard={place === "welcome"} redirectTo={home}>
        <Stack.Screen name="(auth)/welcome" />
      </Stack.Protected>
      <Stack.Protected guard={place === "retry"} redirectTo={home}>
        <Stack.Screen name="setup-error" />
      </Stack.Protected>
      {/* The paywall is last in onboarding but must stay reachable once onboarding is done. */}
      <Stack.Protected guard={signedIn} redirectTo={home}>
        <Stack.Screen name="paywall" />
      </Stack.Protected>
      {/* In development, any signed-in user can open onboarding to try it. */}
      <Stack.Protected guard={place === "onboarding" || (__DEV__ && signedIn)} redirectTo={home}>
        <Stack.Screen name="(onboarding)/apps" />
        <Stack.Screen name="(onboarding)/privacy" />
        <Stack.Screen name="(onboarding)/pick-apps" />
        <Stack.Screen name="(onboarding)/spending" />
        <Stack.Screen name="(onboarding)/add-order" />
        <Stack.Screen name="(onboarding)/nudge" />
      </Stack.Protected>
      {/* In development, "Start free trial" lets any signed-in user in. Before release this must
          become the real "payment succeeded" step (see AGENTS.md). */}
      <Stack.Protected guard={place === "home" || (__DEV__ && signedIn)} redirectTo={home}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="edit-amounts" options={{ headerShown: false }} />
        <Stack.Screen name="edit-apps" options={{ headerShown: false }} />
        <Stack.Screen name="log-order" options={{ headerShown: false }} />
        <Stack.Screen name="scan" options={{ headerShown: false }} />
        <Stack.Screen
          name="add-or-change"
          options={{
            headerShown: false,
            presentation: "formSheet",
            sheetAllowedDetents: [0.7],
            sheetGrabberVisible: true,
            sheetCornerRadius: 28,
          }}
        />
      </Stack.Protected>
      {/* Component preview, not part of the released app. */}
      <Stack.Protected guard={__DEV__}>
        <Stack.Screen name="design-system" />
      </Stack.Protected>
    </Stack>
  );
}
