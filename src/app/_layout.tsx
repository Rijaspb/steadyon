import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

import { SessionProvider, useSession } from "@/features/auth/session";
import { fonts } from "@/theme/fonts";

import "../global.css";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <SessionProvider>
      <Screens />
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

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      {/* When a group locks (sign-in or sign-out), `redirectTo` moves the user on. */}
      <Stack.Protected guard={!session} redirectTo="(onboarding)/apps">
        <Stack.Screen name="(auth)/welcome" />
      </Stack.Protected>
      <Stack.Protected guard={session !== null} redirectTo="(auth)/welcome">
        <Stack.Screen name="(onboarding)/apps" />
      </Stack.Protected>
      {/* Component preview, not part of the released app. */}
      <Stack.Protected guard={__DEV__}>
        <Stack.Screen name="design-system" />
      </Stack.Protected>
    </Stack>
  );
}
