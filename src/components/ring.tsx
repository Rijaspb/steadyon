import { View } from "react-native";

import { Text } from "./text";

const SIZE = 84;
const THICKNESS = 11;
const HALF = SIZE / 2;

// Half a ring, drawn with a border. "right" is the right half, "left" the left half.
const halfRing = (side: "right" | "left") =>
  ({
    position: "absolute",
    top: 0,
    [side === "right" ? "left" : "right"]: 0,
    width: HALF,
    height: SIZE,
    borderWidth: THICKNESS,
    [side === "right" ? "borderLeftWidth" : "borderRightWidth"]: 0,
    [side === "right" ? "borderTopRightRadius" : "borderTopLeftRadius"]: HALF,
    [side === "right" ? "borderBottomRightRadius" : "borderBottomLeftRadius"]: HALF,
  }) as const;

/**
 * A progress ring made of plain views (no drawing library). Each half is a half ring inside a
 * box that cuts off whatever sticks out; a white half ring, turned about the centre, hides the
 * part that is not filled yet.
 */
export function Ring({ percent, label }: { percent: number; label: string }) {
  const p = Math.min(100, Math.max(0, percent));
  const angle = (p / 100) * 360;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(p) }}
      className="items-center justify-center"
      style={{ width: SIZE, height: SIZE }}
    >
      {/* The empty ring */}
      <View
        className="absolute border-surface"
        style={{ width: SIZE, height: SIZE, borderRadius: HALF, borderWidth: THICKNESS }}
      />

      {/* Right half: filled from the top, clockwise, up to 180 degrees */}
      {p > 0 ? (
        <View
          className="absolute overflow-hidden"
          style={{ left: HALF, top: 0, width: HALF, height: SIZE }}
        >
          <View className="border-primary" style={halfRing("right")} />
          {angle < 180 ? (
            <View
              className="border-surface"
              style={[halfRing("right"), { transformOrigin: "left center", transform: [{ rotate: `${angle}deg` }] }]}
            />
          ) : null}
        </View>
      ) : null}

      {/* Left half: from 180 degrees round to the top */}
      {angle > 180 ? (
        <View
          className="absolute overflow-hidden"
          style={{ left: 0, top: 0, width: HALF, height: SIZE }}
        >
          <View className="border-primary" style={halfRing("left")} />
          {angle < 360 ? (
            <View
              className="border-surface"
              style={[
                halfRing("left"),
                { transformOrigin: "right center", transform: [{ rotate: `${angle - 180}deg` }] },
              ]}
            />
          ) : null}
        </View>
      ) : null}

      <Text variant="label" accessible={false}>{`${Math.round(p)}%`}</Text>
    </View>
  );
}
