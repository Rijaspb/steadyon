import { Redirect } from "expo-router";

import { isNewUser } from "@/features/auth/is-new-user";
import { useSession } from "@/features/auth/session";

export default function Index() {
  const { session } = useSession();
  if (!session) return <Redirect href="/welcome" />;
  return <Redirect href={isNewUser(session) ? "/apps" : "/dashboard"} />;
}
