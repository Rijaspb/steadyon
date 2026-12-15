import { Redirect } from "expo-router";

import { useSession } from "@/features/auth/session";

export default function Index() {
  const { session } = useSession();
  return <Redirect href={session ? "/apps" : "/welcome"} />;
}
