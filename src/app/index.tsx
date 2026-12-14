import { Text, View } from "react-native";

export default function Index() {
  return (
    <View className="flex-1 items-center justify-center gap-4 bg-background">
      <Text className="text-xl text-text">Welcome to Steady On</Text>
      <View className="h-2 w-40 rounded-full bg-primary" />
    </View>
  );
}
