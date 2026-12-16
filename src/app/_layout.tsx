import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

import { isNewUser } from "@/features/auth/is-new-user";
import { SessionProvider, useSession } from "@/features/auth/session";
import { SetupProvider } from "@/features/setup/provider";
import { fonts } from "@/theme/fonts";

import "../global.css";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <SessionProvider>
      <SetupProvider>
        <Screens />
      </SetupProvider>
    </SessionProvider>
  );
}

function Screens() {
  const [loaded, error] = useFonts(fonts);
  const { session, loading } = useSession();
  // If a font fails to load, carry on with the system font.
  const ready = (loaded || error !== null) && !loading;

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  if (!ready) return null;

  const isNew = session !== null && isNewUser(session);
  const isReturning = session !== null && !isNew;

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      {/* When a group locks (sign-in or sign-out), `redirectTo` moves the user on. */}
      <Stack.Protected guard={!session} redirectTo={isNew ? "(onboarding)/apps" : "(tabs)"}>
        <Stack.Screen name="(auth)/welcome" />
      </Stack.Protected>
      {/* In development, any signed-in user can open onboarding to try it. */}
      <Stack.Protected guard={isNew || (__DEV__ && isReturning)} redirectTo="(auth)/welcome">
        <Stack.Screen name="(onboarding)/apps" />
        <Stack.Screen name="(onboarding)/privacy" />
        <Stack.Screen name="(onboarding)/pick-apps" />
        <Stack.Screen name="(onboarding)/spending" />
        <Stack.Screen name="(onboarding)/add-order" />
        <Stack.Screen name="(onboarding)/nudge" />
        <Stack.Screen name="paywall" />
      </Stack.Protected>
      {/* In development, "Start free trial" lets any signed-in user in. Before release this must
          become the real "payment succeeded" step (see AGENTS.md). */}
      <Stack.Protected guard={isReturning || (__DEV__ && session !== null)} redirectTo="(auth)/welcome">
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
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
