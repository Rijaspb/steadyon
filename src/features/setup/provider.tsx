// The user's saved setup (spending, picked-apps count, onboarding done), loaded once after
// sign-in and shared with every screen. Supabase is the source of truth; the spending also has
// a copy on the phone (App Group) for the shield and as a fallback.
import { createContext, use, useEffect, useState, type ReactNode } from "react";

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
  reload: () => void;
  saveSpending: (spending: Spending) => Promise<void>;
  savePickedCount: (count: number) => Promise<void>;
  /** Development sample list only: remember a count for this run without saving it. */
  showPickedCount: (count: number) => void;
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

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    fetchSetup()
      .then((remote) => {
        // Keep the phone's copy in step with Supabase.
        saveLocalSpending(remote.spending).catch(() => {});
        if (!cancelled) setStored({ ...remote, userId, failed: false });
      })
      .catch(async () => {
        const spending = await loadLocalSpending().catch(() => ({}) as Spending);
        if (!cancelled) setStored({ ...empty, spending, userId, failed: true });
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

  const patch = (values: Partial<Data>) => setStored((now) => ({ ...now, ...values }));

  const value: Setup = {
    spending: status === "idle" ? empty.spending : stored.spending,
    pickedCount: status === "idle" ? 0 : stored.pickedCount,
    onboardingDone: status === "idle" ? false : stored.onboardingDone,
    status,
    reload: () => {
      setStored((now) => ({ ...now, userId: null }));
      setAttempt((n) => n + 1);
    },
    saveSpending: async (spending) => {
      await saveSpendingRemote(spending);
      await saveLocalSpending(spending).catch(() => {});
      patch({ spending });
    },
    savePickedCount: async (count) => {
      await savePickedCountRemote(count);
      patch({ pickedCount: count });
    },
    showPickedCount: (count) => patch({ pickedCount: count }),
    markOnboardingDone: async () => {
      await markOnboardingDoneRemote();
      patch({ onboardingDone: true });
    },
  };

  return <SetupContext value={value}>{children}</SetupContext>;
}
