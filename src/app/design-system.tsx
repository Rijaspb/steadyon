// Development only: preview of every design-system component. Open /design-system.
import { Stack } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";

import { Alert } from "@/components/alert";
import { Badge } from "@/components/badge";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Chip } from "@/components/chip";
import { IconButton } from "@/components/icon-button";
import { ListRow } from "@/components/list-row";
import { NudgeCard } from "@/components/nudge-card";
import { ProgressBar } from "@/components/progress-bar";
import { SegmentedControl } from "@/components/segmented-control";
import { Stepper } from "@/components/stepper";
import { Text } from "@/components/text";
import { SelectField, TextField } from "@/components/text-field";
import { Toggle } from "@/components/toggle";

const plans = [
  { value: "yearly", label: "Yearly" },
  { value: "monthly", label: "Monthly" },
] as const;

const amounts = ["£50", "£100", "£150", "£200+", "Custom"];

export default function DesignSystem() {
  const [plan, setPlan] = useState<"yearly" | "monthly">("yearly");
  const [amount, setAmount] = useState("£100");
  const [limit, setLimit] = useState(100);
  const [on, setOn] = useState(true);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-6 p-4 pb-8"
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
    >
      <Stack.Screen options={{ title: "Design system" }} />
      <View className="gap-2">
        <Text variant="display">Stop the spend</Text>
        <Text variant="heading">£14 left this month</Text>
        <Text tone="text-muted">We don’t block your apps. You get a gentle nudge before you order.</Text>
        <Text variant="caption">Uber Eats · Today</Text>
      </View>

      <View className="gap-3">
        <Button title="Log an order" iconAfter="arrow" />
        <Button title="Continue with Google" variant="secondary" />
        <Button title="Continue with Apple" variant="dark" />
        <Button title="Add from screenshot" variant="tonal" icon="image" />
        <View className="flex-row gap-3">
          <Button title="Disabled" size="sm" disabled />
          <Button title="Loading" size="sm" loading />
        </View>
        <View className="flex-row gap-3">
          <IconButton icon="plus" label="Add" />
          <IconButton icon="camera" label="Camera" />
          <IconButton icon="bell" label="Notifications" />
          <IconButton icon="trash" label="Delete" />
        </View>
      </View>

      <Card>
        <TextField label="Search merchant" icon="search" placeholder="Search merchant" />
        <TextField label="Amount" icon="pound" placeholder="Enter an amount" keyboardType="decimal-pad" />
        <SelectField label="Date" icon="calendar" value="Today, 14 Dec" />
        <TextField label="Amount" icon="pound" defaultValue="0.00" error="Enter an amount above £0." />
      </Card>

      <View className="flex-row flex-wrap gap-2">
        {amounts.map((item) => (
          <Chip key={item} title={item} selected={item === amount} onPress={() => setAmount(item)} />
        ))}
        <Chip title="Takeaway" icon="food" />
        <Chip title="Shopping" icon="bag" />
        <Chip title="Uber Eats" suggested />
      </View>

      <Card>
        <Text variant="title">December spend</Text>
        <Text variant="heading">£86</Text>
        <ProgressBar progress={0.86} label="86% of your limit used" />
        <View className="flex-row flex-wrap gap-2">
          <Badge title="Best value" icon="star" />
          <Badge title="On track" tone="track" />
          <Badge title="Nearly there" tone="warning" icon="bell" />
          <Badge title="Over limit" tone="over" />
          <Badge title="7 days free" tone="success" />
          <Badge title="4 orders" tone="neutral" icon="bag" />
        </View>
      </Card>

      <NudgeCard icon="bell" title="Steady on." message="£86 on takeaways this month. Still ordering?" />

      <Card>
        <ListRow icon="pound" title="Monthly limit" />
        <ListRow icon="grid" title="Apps to nudge" />
        <ListRow icon="card" title="Subscription" />
      </Card>

      <SegmentedControl options={plans} value={plan} onChange={setPlan} />

      <View className="flex-row flex-wrap items-center gap-4">
        <Toggle label="Nudges" value={on} onValueChange={setOn} />
        <Stepper
          label="monthly limit"
          value={`£${limit}`}
          canDecrease={limit > 10}
          onDecrease={() => setLimit(limit - 10)}
          onIncrease={() => setLimit(limit + 10)}
        />
      </View>

      <Alert message="Order saved" onClose={() => {}} />
      <Alert tone="error" message="Something went wrong. Please try again." onClose={() => {}} />
    </ScrollView>
  );
}
