import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Alert, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon, type IconName } from "./icon";

const tabs: { route: string; icon: IconName; label: string }[] = [
  { route: "home", icon: "home", label: "Home" },
  { route: "settings", icon: "settings", label: "Settings" },
];

/** The floating pill at the bottom: Home on the left, the big plus in the middle, Settings on the right. */
export function FloatingBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const activeRoute = state.routes[state.index]?.name;

  const tab = ({ route, icon, label }: (typeof tabs)[number]) => {
    const active = activeRoute === route;
    return (
      <Pressable
        key={route}
        accessibilityRole="tab"
        accessibilityLabel={label}
        accessibilityState={{ selected: active }}
        onPress={() => {
          const key = state.routes.find((r) => r.name === route)?.key;
          if (key) navigateToTab(key);
        }}
        className="size-14 items-center justify-center active:opacity-60"
      >
        <Icon name={icon} tone={active ? "text" : "text-muted"} size={26} />
      </Pressable>
    );
  };

  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-x-0 bottom-0 items-center"
      style={{ paddingBottom: Math.max(insets.bottom, 16) }}
    >
      <View className="w-64 flex-row items-center justify-between rounded-full border border-border bg-surface px-2 py-2 shadow-soft">
        {tab(tabs[0])}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add or change"
          // Step 2 opens the pop-up here.
          onPress={() => Alert.alert("Coming soon", "This isn’t ready yet.")}
          className="size-16 items-center justify-center rounded-full bg-primary active:opacity-80"
        >
          <Icon name="plus" size={30} />
        </Pressable>
        {tab(tabs[1])}
      </View>
    </View>
  );
}
