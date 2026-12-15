import type { Session } from "@supabase/supabase-js";
import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { AppState, Platform } from "react-native";

import { supabase } from "@/lib/supabase";

type SessionState = { session: Session | null; loading: boolean };

const SessionContext = createContext<SessionState>({ session: null, loading: true });

export const useSession = () => use(SessionContext);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({ session: null, loading: supabase !== null });

  useEffect(() => {
    if (!supabase) return;

    // Fires once with the saved session, then on every sign-in, refresh and sign-out.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setState({ session, loading: false });
    });

    // Refresh tokens only while the app is on screen. The browser handles this itself.
    const appState =
      Platform.OS === "web"
        ? null
        : AppState.addEventListener("change", (next) => {
            if (next === "active") supabase?.auth.startAutoRefresh();
            else supabase?.auth.stopAutoRefresh();
          });
    if (appState) supabase.auth.startAutoRefresh();

    return () => {
      data.subscription.unsubscribe();
      appState?.remove();
    };
  }, []);

  return <SessionContext value={state}>{children}</SessionContext>;
}
