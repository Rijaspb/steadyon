// The user's saved setup (spending, picked-apps count, onboarding done), loaded once after
// sign-in and shared with every screen. Supabase is the source of truth; the spending also has
// a copy on the phone (App Group) for the shield and as a fallback.
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from "react";

import { useSession } from "@/features/auth/session";
import { loadLocalSpending, saveLocalSpending } from "@/features/spending/local";
import type { Spending } from "@/features/spending/types";

import {
  fetchSetup,
  markOnboardingDoneRemote,
  savePickedCountRemote,
  saveSpendingRemote,
} from "./remote";

type Data = { spending: Spending; pickedCount: number; onboardingDone: boolean };

type Stored = Data & { userId: string | null; failed: boolean };

export type SetupStatus = "idle" | "loading" | "ready" | "error";

type Setup = Data & {
  /** idle: signed out. loading: asking Supabase. error: Supabase could not be reached. */
  status: SetupStatus;
  /** True while "Try again" is asking Supabase. */
  retrying: boolean;
  reload: () => void;
  saveSpending: (spending: Spending) => Promise<void>;
  savePickedCount: (count: number) => Promise<void>;
  /** Development sample list only: remember a count for this run without saving it. */
  showPickedCount: (count: number) => void;
  /**
   * Saves that the user reached the paywall. Only Supabase is written: the answer is used the
   * next time the app starts, so the paywall is not pulled away from under the user now.
   */
  markOnboardingDone: () => Promise<void>;
};

const empty: Data = { spending: {}, pickedCount: 0, onboardingDone: false };

const SetupContext = createContext<Setup | null>(null);

export function useSetup() {
  const setup = use(SetupContext);
  if (!setup) throw new Error("useSetup must be used inside SetupProvider.");
  return setup;
}

export function SetupProvider({ children }: { children: ReactNode }) {
  const { session } = useSession();
  const userId = session?.user.id ?? null;
  const [stored, setStored] = useState<Stored>({ ...empty, userId: null, failed: false });
  const [attempt, setAttempt] = useState(0);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    fetchSetup()
      .then((remote) => {
        // Keep the phone's copy in step with Supabase.
        saveLocalSpending(remote.spending).catch(() => {});
        if (cancelled) return;
        setStored({ ...remote, userId, failed: false });
        setRetrying(false);
      })
      .catch(async () => {
        const spending = await loadLocalSpending().catch(() => ({}) as Spending);
        if (cancelled) return;
        setStored({ ...empty, spending, userId, failed: true });
        setRetrying(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId, attempt]);

  const status: SetupStatus = !userId
    ? "idle"
    : stored.userId !== userId
      ? "loading"
      : stored.failed
        ? "error"
        : "ready";

  const reload = useCallback(() => {
    setRetrying(true);
    setAttempt((n) => n + 1);
  }, []);

  const saveSpending = useCallback(async (spending: Spending) => {
    await saveSpendingRemote(spending);
    await saveLocalSpending(spending).catch(() => {});
    setStored((now) => ({ ...now, spending }));
  }, []);

  const savePickedCount = useCallback(async (count: number) => {
    await savePickedCountRemote(count);
    setStored((now) => ({ ...now, pickedCount: count }));
  }, []);

  const showPickedCount = useCallback((count: number) => {
    setStored((now) => ({ ...now, pickedCount: count }));
  }, []);

  const markOnboardingDone = useCallback(() => markOnboardingDoneRemote(), []);

  const value: Setup = {
    spending: status === "idle" ? empty.spending : stored.spending,
    pickedCount: status === "idle" ? 0 : stored.pickedCount,
    onboardingDone: status === "idle" ? false : stored.onboardingDone,
    status,
    retrying,
    reload,
    saveSpending,
    savePickedCount,
    showPickedCount,
    markOnboardingDone,
  };

  return <SetupContext value={value}>{children}</SetupContext>;
}
