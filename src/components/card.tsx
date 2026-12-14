import { View, type ViewProps } from "react-native";

import { smoothCorners } from "@/theme/shape";

export function Card({ className = "", ...props }: ViewProps & { className?: string }) {
  return (
    <View style={smoothCorners} className={`gap-3 rounded-card bg-surface p-4 ${className}`} {...props} />
  );
}
