import { Redirect } from "expo-router";

// Not signed in yet (mock): always start on the welcome screen.
export default function Index() {
  return <Redirect href="/welcome" />;
}
