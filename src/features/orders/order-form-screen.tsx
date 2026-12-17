// "Type it in": shop, amount, date and category. Saves one order (source "manual").
// After reading a screenshot it opens filled in with what was found (source "screenshot").
// With an `id` it edits that order instead, and can delete it.
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Alert as NativeAlert,
  KeyboardAvoidingView,
  ScrollView,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Alert } from "@/components/alert";
import { Button } from "@/components/button";
import { Chip } from "@/components/chip";
import { StepHeader } from "@/components/step-header";
import { Text } from "@/components/text";
import { TextField } from "@/components/text-field";
import { TextLink } from "@/components/text-link";
import { categories, categoryById, type CategoryId } from "@/features/categories";
import { useOrders } from "@/features/orders/provider";
import { findMerchant, suggestMerchants } from "@/features/scan/merchants";
import { clearScanned, peekScanned } from "@/features/scan/pending";
import { useSetup } from "@/features/setup/provider";

import { dayBefore, orderedAtFor, parseUkDate, toUkDateText, ukDay } from "./dates";
import { amountProblem, cleanAmount, parsePence, penceToText } from "./money";

type DayChoice = "today" | "yesterday" | "other";

export function OrderFormScreen() {
  const insets = useSafeAreaInsets();
  const { addOrder, updateOrder, deleteOrder, hasDuplicate, recent } = useOrders();
  const { spending } = useSetup();

  // With an id this edits that order (found in the latest orders on Home).
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editing = id !== undefined;
  const existing = editing ? recent.find((o) => o.id === id) : undefined;
  const todayNow = ukDay(new Date());

  // What was just read from a screenshot, if that is how we got here. Taken once.
  const [scanned] = useState(() => (editing ? null : peekScanned()));
  useEffect(() => clearScanned(), []);
  const read = scanned?.order ?? null;
  const unreadable = scanned !== null && read === null;

  // What the fields start with: the order being edited, or what was read, or nothing.
  const existingDay = existing ? ukDay(existing.orderedAt) : null;
  const startDay = existingDay ?? read?.day ?? null;
  const startShop = existing?.merchant ?? read?.shop ?? "";
  const startPence = existing?.amountPence ?? read?.amountPence ?? null;
  const startCategory = existing ? existing.category : (read?.category ?? null);

  const [shop, setShop] = useState(startShop);
  const [amount, setAmount] = useState(startPence === null ? "" : penceToText(startPence));
  const [dayChoice, setDayChoice] = useState<DayChoice>(
    !startDay || startDay === todayNow ? "today" : startDay === dayBefore(todayNow) ? "yesterday" : "other",
  );
  const [otherDay, setOtherDay] = useState(
    startDay && startDay !== todayNow && startDay !== dayBefore(todayNow) ? toUkDateText(startDay) : "",
  );
  const [category, setCategory] = useState<CategoryId | null>(startCategory === "other" ? null : startCategory);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState<"save" | "delete" | null>(null);
  // The known shop the category was last filled in for, so typing more does not undo the user's choice.
  const filledFor = useRef<string | null>(findMerchant(startShop)?.name ?? null);

  const onShop = (text: string) => {
    setShop(text);
    const merchant = findMerchant(text);
    if (merchant && merchant.name !== filledFor.current) setCategory(merchant.category);
    filledFor.current = merchant?.name ?? null;
  };

  const pickShop = (name: string) => onShop(name);

  // Work out what is typed.
  const now = new Date();
  const today = ukDay(now);
  const day =
    dayChoice === "today" ? today : dayChoice === "yesterday" ? dayBefore(today) : parseUkDate(otherDay);
  const dayProblem =
    dayChoice !== "other" || otherDay.trim() === ""
      ? ""
      : day === null
        ? "Use day/month/year, for example 16/12/2026"
        : day > today
          ? "That day hasn’t happened yet"
          : "";
  const pence = parsePence(amount);
  const problem = amountProblem(amount);
  const name = shop.trim();

  const valid =
    name !== "" &&
    pence !== null &&
    problem === "" &&
    category !== null &&
    day !== null &&
    day <= today;

  const noNudge = category !== null && !spending[category];

  const save = async () => {
    if (!valid || pence === null || category === null || day === null) return;
    setFailed(null);
    setSaving(true);
    try {
      if (editing && id) {
        // Keep the original time if the day was not changed.
        const orderedAt = existing && day === existingDay ? existing.orderedAt : orderedAtFor(day);
        await updateOrder(id, { merchant: name, amountPence: pence, orderedAt, category });
        router.back();
        return;
      }
      if (await hasDuplicate(name, pence, day)) {
        setSaving(false);
        NativeAlert.alert("Looks like you already added this. Add it again?", undefined, [
          { text: "Cancel", style: "cancel" },
          { text: "Add it again", onPress: () => void write(name, pence, category, day) },
        ]);
        return;
      }
      await write(name, pence, category, day);
    } catch {
      setFailed("save");
      setSaving(false);
    }
  };

  const confirmDelete = () =>
    NativeAlert.alert("Are you sure?", "This order will be removed.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete order", style: "destructive", onPress: () => void remove() },
    ]);

  const remove = async () => {
    if (!id) return;
    setFailed(null);
    setSaving(true);
    try {
      await deleteOrder(id);
      router.back();
    } catch {
      setFailed("delete");
      setSaving(false);
    }
  };

  const write = async (merchant: string, amountPence: number, chosen: CategoryId, chosenDay: string) => {
    setFailed(null);
    setSaving(true);
    try {
      // A screenshot that could not be read was typed in by hand.
      const source = read ? "screenshot" : "manual";
      await addOrder({ merchant, amountPence, orderedAt: orderedAtFor(chosenDay), category: chosen, source });
      router.back();
    } catch {
      // Keep everything the user typed.
      setFailed("save");
      setSaving(false);
    }
  };

  const suggestions = suggestMerchants(shop);

  if (editing && !existing) {
    return (
      <View
        className="flex-1 justify-center gap-6 bg-surface px-6"
        style={{ paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 24) }}
      >
        <Stack.Screen options={{ headerShown: false }} />
        <View className="gap-3">
          <Text variant="hero" accessibilityRole="header">
            We couldn’t find that order
          </Text>
          <Text tone="text-muted">It may have been deleted already.</Text>
        </View>
        <Button title="Back to Home" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <View
        className="flex-1 bg-surface px-6"
        style={{ paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 24) }}
      >
        <Stack.Screen options={{ headerShown: false }} />
        <StepHeader step={0} total={0} onBack={() => router.back()} />

        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="gap-3 pt-8 pb-4">
            <Text variant="hero" accessibilityRole="header">
              {editing ? "Edit order" : read ? "Check your order" : "Type it in"}
            </Text>
            <Text tone="text-muted">
              {editing
                ? "Change it, or delete it."
                : read
                  ? "Read on your phone. Check it, then save."
                  : "Add an order you made. It stays between you and us."}
            </Text>
            {unreadable ? <Alert tone="error" message="We couldn’t read that. Type it in instead." /> : null}
          </View>

          <View className="gap-6 pb-6">
            <View className="gap-3">
              <Text variant="label">Shop</Text>
              <TextField
                label="Shop"
                placeholder="For example Uber Eats"
                value={shop}
                onChangeText={onShop}
                maxLength={40}
                autoCapitalize="words"
                autoCorrect={false}
                returnKeyType="next"
              />
              {suggestions.length > 0 ? (
                <View className="flex-row flex-wrap gap-2">
                  {suggestions.map((m) => (
                    <Chip
                      key={m.name}
                      title={m.name}
                      selected={findMerchant(shop)?.name === m.name}
                      onPress={() => pickShop(m.name)}
                    />
                  ))}
                </View>
              ) : null}
            </View>

            <View className="gap-3">
              <Text variant="label">Amount</Text>
              <TextField
                bold
                prefix="£"
                label="Amount, in pounds"
                placeholder="0.00"
                keyboardType="decimal-pad"
                inputMode="decimal"
                value={amount}
                onChangeText={(text) => setAmount(cleanAmount(text))}
                error={problem || undefined}
              />
            </View>

            <View className="gap-3">
              <Text variant="label">Date</Text>
              <View className="flex-row flex-wrap gap-2">
                <Chip title="Today" selected={dayChoice === "today"} onPress={() => setDayChoice("today")} />
                <Chip
                  title="Yesterday"
                  selected={dayChoice === "yesterday"}
                  onPress={() => setDayChoice("yesterday")}
                />
                <Chip
                  title="Another day"
                  selected={dayChoice === "other"}
                  onPress={() => setDayChoice("other")}
                />
              </View>
              {dayChoice === "other" ? (
                <TextField
                  label="Date, day then month then year"
                  placeholder="DD/MM/YYYY"
                  keyboardType="numbers-and-punctuation"
                  value={otherDay}
                  onChangeText={setOtherDay}
                  maxLength={10}
                  error={dayProblem || undefined}
                />
              ) : null}
            </View>

            <View className="gap-3">
              <Text variant="label">Category</Text>
              <View className="flex-row flex-wrap gap-2">
                {categories.map((c) => (
                  <Chip
                    key={c.id}
                    title={c.name}
                    icon={c.icon}
                    selected={category === c.id}
                    onPress={() => setCategory(c.id)}
                  />
                ))}
              </View>
              {name !== "" && category === null ? (
                <Text variant="caption" tone="text-muted">
                  Choose a category for this shop.
                </Text>
              ) : null}
              {noNudge && category ? (
                <Text variant="caption" tone="text-muted" accessibilityLiveRegion="polite">
                  {`You haven’t set a nudge for ${categoryById(category).name}. You can add one in Change your amounts.`}
                </Text>
              ) : null}
            </View>
          </View>
        </ScrollView>

        <View className="gap-3 pt-3">
          {failed ? (
            <Alert
              tone="error"
              message={failed === "delete" ? "We couldn’t delete that. Please try again." : "We couldn’t save that. Please try again."}
              onClose={() => setFailed(null)}
            />
          ) : null}
          <Button title={editing ? "Save changes" : "Save order"} disabled={!valid} loading={saving} onPress={save} />
          {editing ? <TextLink danger strong title="Delete order" disabled={saving} onPress={confirmDelete} /> : null}
          {__DEV__ && scanned ? (
            <Text variant="caption" tone="text-muted" className="text-center">
              {`Copies left: ${scanned.leftover}`}
            </Text>
          ) : null}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
