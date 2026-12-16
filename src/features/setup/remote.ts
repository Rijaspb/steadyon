// Reads and writes the user's setup in Supabase. Only counts, categories and amounts are stored:
// never app names, never the picker's selection. Money is whole pence in the database.
import { requireSupabase } from "@/features/auth/client";
import { categories, type CategoryId } from "@/features/categories";
import type { Spending } from "@/features/spending/types";

export type RemoteSetup = {
  spending: Spending;
  pickedCount: number;
  onboardingDone: boolean;
};

const ids = categories.map((c) => c.id) as CategoryId[];
const isCategory = (value: string): value is CategoryId => (ids as string[]).includes(value);

async function currentUserId() {
  const { data, error } = await requireSupabase().auth.getSession();
  if (error || !data.session) throw new Error("Not signed in.");
  return data.session.user.id;
}

export async function fetchSetup(): Promise<RemoteSetup> {
  const client = requireSupabase();
  const userId = await currentUserId();

  const [limits, profile] = await Promise.all([
    client.from("category_limits").select("category, usual_pence, nudge_at_pence").eq("user_id", userId),
    client.from("profiles").select("picked_apps_count, onboarding_done_at").eq("id", userId).single(),
  ]);
  if (limits.error) throw limits.error;
  if (profile.error) throw profile.error;

  const spending: Spending = {};
  for (const row of limits.data) {
    if (isCategory(row.category)) {
      spending[row.category] = {
        usualPounds: Math.round(row.usual_pence / 100),
        nudgeAtPounds: Math.round(row.nudge_at_pence / 100),
      };
    }
  }

  return {
    spending,
    pickedCount: profile.data.picked_apps_count,
    onboardingDone: profile.data.onboarding_done_at !== null,
  };
}

/** Saves exactly this set: ticked categories are added or updated, the others are removed. */
export async function saveSpendingRemote(spending: Spending): Promise<void> {
  const client = requireSupabase();
  const userId = await currentUserId();
  const ticked = ids.filter((id) => spending[id]);

  if (ticked.length > 0) {
    const rows = ticked.map((id) => ({
      user_id: userId,
      category: id,
      usual_pence: (spending[id]?.usualPounds ?? 0) * 100,
      nudge_at_pence: (spending[id]?.nudgeAtPounds ?? 0) * 100,
    }));
    const { error } = await client.from("category_limits").upsert(rows, { onConflict: "user_id,category" });
    if (error) throw error;
  }

  const removal = client.from("category_limits").delete().eq("user_id", userId);
  const { error } = await (ticked.length > 0
    ? removal.not("category", "in", `(${ticked.join(",")})`)
    : removal);
  if (error) throw error;
}

async function updateProfile(values: { picked_apps_count: number } | { onboarding_done_at: string }) {
  const userId = await currentUserId();
  const { data, error } = await requireSupabase().from("profiles").update(values).eq("id", userId).select("id");
  if (error) throw error;
  if (data.length === 0) throw new Error("No profile for this user.");
}

export const savePickedCountRemote = (count: number) => updateProfile({ picked_apps_count: count });

export const markOnboardingDoneRemote = () => updateProfile({ onboarding_done_at: new Date().toISOString() });
