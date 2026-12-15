import { requireSupabase } from "@/features/auth/client";

/** Signs out on this phone only. */
export async function signOut() {
  const { error } = await requireSupabase().auth.signOut({ scope: "local" });
  if (error) throw error;
}
