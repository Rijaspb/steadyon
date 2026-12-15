import type { Session } from "@supabase/supabase-js";

/** A new account signs in as it is created; a returning one was created earlier. */
const JUST_CREATED_MS = 60_000;

export function isNewUser(session: Session) {
  const { created_at, last_sign_in_at } = session.user;
  if (!last_sign_in_at) return true;
  return Date.parse(last_sign_in_at) - Date.parse(created_at) < JUST_CREATED_MS;
}
