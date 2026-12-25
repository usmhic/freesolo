import DateTimePicker from "@expo/ui/community/datetime-picker";
import React, { useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { formatDay, formatTime } from "../lib/listing";
import { Brand, Radius, useUi } from "../theme";
import { T, Touch } from "./ui";

/** The phone's own date or time picker: inline and compact on iOS, a Material dialog on Android. */
export function DateField({
  label,
  mode,
  value,
  minimumDate,
  onChange,
}: {
  label: string;
  mode: "date" | "time";
  value: Date;
  minimumDate?: Date;
  onChange: (value: Date) => void;
}) {
  const { colors, isDark } = useUi();
  const [open, setOpen] = useState(false);
  const android = Platform.OS === "android";

  const picker = (
    <DateTimePicker
      mode={mode}
      value={value}
      minimumDate={minimumDate}
      display={android ? "default" : "compact"}
      accentColor={android ? Brand.sunset : colors.accent}
      themeVariant={isDark ? "dark" : "light"}
      onValueChange={(_, next) => {
        setOpen(false);
        onChange(next);
      }}
      onDismiss={() => setOpen(false)}
    />
  );

  return (
    <View style={styles.row}>
      <T style={{ flex: 1 }}>{label}</T>
      {android ? (
        <Touch
          accessibilityLabel={`${label}, ${mode === "date" ? formatDay(value) : formatTime(value)}`}
          onPress={() => setOpen(true)}
          style={[styles.value, { backgroundColor: colors.raised }]}
        >
          <T kind="strong">{mode === "date" ? formatDay(value) : formatTime(value)}</T>
        </Touch>
      ) : null}
      {!android || open ? picker : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 48 },
  value: { minHeight: 44, justifyContent: "center", paddingHorizontal: 14, borderRadius: Radius.sm, overflow: "hidden" },
});
