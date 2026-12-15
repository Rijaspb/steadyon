// Stands in for Apple's list in Expo Go and the browser, which cannot show it.
import { useState } from "react";
import { ScrollView, View } from "react-native";

import { CheckRow } from "@/components/check-row";
import { Text } from "@/components/text";
import { TextField } from "@/components/text-field";

const apps = [
  "Uber Eats",
  "Deliveroo",
  "Just Eat",
  "McDonald's",
  "Wetherspoon",
  "KFC",
  "Domino's",
  "Greggs",
  "ASOS",
  "Amazon",
];

export function SampleAppList({
  selected,
  onToggle,
}: {
  selected: string[];
  onToggle: (app: string) => void;
}) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const shown = apps.filter((app) => app.toLowerCase().includes(query));

  return (
    <View className="flex-1 gap-3 p-3">
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-1"
        keyboardShouldPersistTaps="handled"
      >
        {shown.map((app, i) => (
          <CheckRow
            key={app}
            title={app}
            checked={selected.includes(app)}
            divider={i > 0}
            onPress={() => onToggle(app)}
          />
        ))}
        {shown.length === 0 ? (
          <Text tone="text-muted" className="py-3 text-center">
            No apps match your search.
          </Text>
        ) : null}
      </ScrollView>
      <TextField
        pill
        icon="search"
        label="Search apps"
        placeholder="Search"
        value={search}
        onChangeText={setSearch}
        autoCorrect={false}
        returnKeyType="search"
      />
    </View>
  );
}
