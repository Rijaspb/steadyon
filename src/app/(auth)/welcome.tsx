import { Image } from "expo-image";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useRef, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { Icon } from "@/components/icon";
import { Text } from "@/components/text";
import { signInWithApple } from "@/features/auth/apple";
import { signInWithGoogle } from "@/features/auth/google";
import { welcomeSlides, type WelcomeSlide } from "@/features/auth/welcome-slides";

/** Space the buttons, links and safe area need below the slides. */
const FOOTER_SPACE = 440;
/** Gap from the top of the white sheet to the page dashes (from the design). */
const DASHES_OFFSET = 44;

/**
 * Where the white sheet starts, and the oval that gives it a curved top:
 * high on the left, falling about 40pt towards the right edge (as designed).
 */
function useSheetGeometry() {
  const { width, height } = useWindowDimensions();
  const sheetTop = Math.round(Math.max(height - FOOTER_SPACE, height * 0.36));
  const radius = width * 0.67; // vertical radius of the oval
  const stretch = 1.9; // horizontal radius = radius * stretch
  const peakX = width * 0.28; // where the curve is highest
  return { width, sheetTop, radius, stretch, peakX };
}

export default function Welcome() {
  const insets = useSafeAreaInsets();
  const { width, sheetTop } = useSheetGeometry();
  const scroller = useRef<ScrollViewInstance>(null);
  const [index, setIndex] = useState(0);

  // onScroll rather than onMomentumScrollEnd: the latter never fires on web.
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(event.nativeEvent.contentOffset.x / width);
    if (next !== index) setIndex(Math.min(Math.max(next, 0), welcomeSlides.length - 1));
  };

  const goTo = (next: number) => {
    scroller.current?.scrollTo({ x: next * width, animated: true });
    setIndex(next);
  };

  const [busy, setBusy] = useState<"apple" | "google" | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // On success the signed-in screens unlock by themselves (see app/_layout.tsx).
  const signIn = async (provider: "apple" | "google") => {
    setMessage(null);
    if (Platform.OS === "web") {
      setMessage("Sign in works in the iPhone app.");
      return;
    }
    setBusy(provider);
    try {
      await (provider === "apple" ? signInWithApple() : signInWithGoogle());
    } catch (error) {
      if (__DEV__) console.warn("Sign-in failed:", (error as Error).message);
      setMessage("We couldn’t sign you in. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <View className="flex-1 bg-surface">
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style={welcomeSlides[index].logoTone === "surface" ? "light" : "dark"} />

      <View className="flex-1">
        <ScrollView
          ref={scroller}
          horizontal
          pagingEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={32}
          className="flex-1"
        >
          {welcomeSlides.map((slide) => (
            <Slide key={slide.key} slide={slide} topInset={insets.top} />
          ))}
        </ScrollView>

        <View
          className="absolute left-6 flex-row gap-2"
          style={{ top: sheetTop + DASHES_OFFSET }}
          accessibilityRole="tablist"
        >
          {welcomeSlides.map((slide, i) => (
            <Pressable
              key={slide.key}
              onPress={() => goTo(i)}
              hitSlop={12}
              accessibilityRole="tab"
              accessibilityLabel={`Slide ${i + 1} of ${welcomeSlides.length}`}
              accessibilityState={{ selected: i === index }}
              className={`h-1 w-8 rounded-full ${i === index ? "bg-primary" : "bg-border"}`}
            />
          ))}
        </View>
      </View>

      <View className="gap-3 px-6 pt-4" style={{ paddingBottom: insets.bottom + 8 }}>
        {message ? (
          <Text variant="caption" tone="danger" className="text-center" accessibilityRole="alert">
            {message}
          </Text>
        ) : null}
        <Button
          title="Continue with Apple"
          variant="dark"
          logo="apple"
          loading={busy === "apple"}
          disabled={busy === "google"}
          onPress={() => signIn("apple")}
        />
        <Button
          title="Continue with Google"
          variant="secondary"
          logo="google"
          loading={busy === "google"}
          disabled={busy === "apple"}
          onPress={() => signIn("google")}
        />
        {/* Terms and Privacy pages are not written yet; links do nothing for now. */}
        <View className="flex-row justify-center gap-8 pt-1">
          <Pressable accessibilityRole="link" hitSlop={8}>
            <Text tone="text-muted">Terms</Text>
          </Pressable>
          <Pressable accessibilityRole="link" hitSlop={8}>
            <Text tone="text-muted">Privacy</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function Slide({ slide, topInset }: { slide: WelcomeSlide; topInset: number }) {
  const { width, sheetTop, radius, stretch, peakX } = useSheetGeometry();

  return (
    <View style={{ width }} className="flex-1 overflow-hidden">
      <Image
        source={slide.image}
        accessibilityLabel={slide.imageLabel}
        contentFit="cover"
        // Ends just below the lowest point of the curve (right edge), so little is hidden.
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: sheetTop + width * 0.12 }}
      />

      <Text
        variant="logo"
        tone={slide.logoTone}
        className="absolute left-6"
        style={{ top: topInset + 24 }}
        accessibilityRole="header"
      >
        steady on
      </Text>

      <View
        className="absolute left-6 flex-row items-center gap-2 rounded-full border border-surface/30 bg-text/60 px-4 py-2"
        style={{ top: sheetTop - 48 }}
        accessible
        accessibilityLabel={slide.pill.text}
      >
        <Icon name={slide.pill.icon} tone="surface" size={18} />
        <Text variant="tag" tone="surface">
          {slide.pill.text}
        </Text>
      </View>

      {/* Curved top of the white sheet: a circle stretched sideways. */}
      <View
        className="absolute rounded-full bg-surface"
        style={{
          top: sheetTop,
          left: peakX - radius,
          width: radius * 2,
          height: radius * 2,
          transform: [{ scaleX: stretch }],
        }}
      />

      <View className="gap-3 px-6" style={{ paddingTop: sheetTop + DASHES_OFFSET + 28 }}>
        <Text variant="hero">{slide.headline}</Text>
        <Text tone="text-muted">{slide.body}</Text>
      </View>
    </View>
  );
}
