import { SymbolView, type SymbolViewProps } from "expo-symbols";
import type { ColorValue } from "react-native";

import { withTone } from "@/theme/tone";
import type { Tone } from "@/theme/tones";

/** SF Symbols on iPhone, Material Symbols on web. */
const icons = {
  home: { ios: "house", web: "home" },
  plus: { ios: "plus", web: "add" },
  minus: { ios: "minus", web: "remove" },
  camera: { ios: "camera", web: "photo_camera" },
  bell: { ios: "bell", web: "notifications" },
  calendar: { ios: "calendar", web: "calendar_today" },
  pound: { ios: "sterlingsign", web: "currency_pound" },
  bag: { ios: "bag", web: "shopping_bag" },
  cart: { ios: "cart", web: "shopping_cart" },
  coffee: { ios: "cup.and.saucer", web: "local_cafe" },
  beer: { ios: "mug", web: "sports_bar" },
  lock: { ios: "lock", web: "lock" },
  pencil: { ios: "pencil", web: "edit" },
  sliders: { ios: "slider.horizontal.3", web: "tune" },
  bellRing: { ios: "bell.fill", web: "notifications_active" },
  hand: { ios: "hand.raised", web: "back_hand" },
  thumbsUp: { ios: "hand.thumbsup", web: "thumb_up" },
  shield: { ios: "checkmark.shield", web: "verified_user" },
  bank: { ios: "building.columns", web: "account_balance" },
  phoneLock: { ios: "lock.iphone", web: "phonelink_lock" },
  back: { ios: "chevron.left", web: "chevron_left" },
  food: { ios: "fork.knife", web: "restaurant" },
  games: { ios: "gamecontroller", web: "sports_esports" },
  pub: { ios: "wineglass", web: "local_bar" },
  settings: { ios: "gearshape", web: "settings" },
  trash: { ios: "trash", web: "delete" },
  search: { ios: "magnifyingglass", web: "search" },
  grid: { ios: "square.grid.2x2", web: "grid_view" },
  image: { ios: "photo", web: "image" },
  card: { ios: "creditcard", web: "credit_card" },
  star: { ios: "star", web: "star" },
  check: { ios: "checkmark", web: "check" },
  close: { ios: "xmark", web: "close" },
  chevron: { ios: "chevron.right", web: "chevron_right" },
  arrow: { ios: "arrow.right", web: "arrow_forward" },
  // Only for "Continue with Apple". Material Symbols has no Apple logo, so none on web.
  apple: { ios: "apple.logo" },
} as const satisfies Record<string, Exclude<SymbolViewProps["name"], string>>;

export type IconName = keyof typeof icons;

function TintedSymbol({
  color,
  ...props
}: Omit<SymbolViewProps, "tintColor"> & { color?: ColorValue }) {
  return <SymbolView {...props} tintColor={color} />;
}

const TonedSymbol = withTone(TintedSymbol);

export function Icon({
  name,
  tone = "text",
  size = 20,
}: {
  name: IconName;
  tone?: Tone;
  size?: number;
}) {
  return <TonedSymbol name={icons[name]} tone={tone} size={size} />;
}
