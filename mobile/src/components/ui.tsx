import { SegmentedControl } from "@expo/ui/community/segmented-control";
import { useHeaderHeight } from "@react-navigation/elements";
import { Image } from "expo-image";
import React, { type ComponentProps, type ReactNode, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  type RefreshControlProps,
  ScrollView,
  type ScrollViewProps,
  type StyleProp,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  type TextProps,
  View,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { haptics } from "../lib/haptics";
import { Brand, type Colors, Fonts, Radius, Spacing, useUi } from "../theme";
import { Icon, type IconName } from "./Icon";

type Style = StyleProp<ViewStyle>;

// ─── Text ─────────────────────────────────────────────────────────────────────
const TEXT = {
  /** The one big line of a page. */
  title: { fontFamily: Fonts.title, fontSize: 28, lineHeight: 34, letterSpacing: -0.4 },
  heading: { fontFamily: Fonts.heading, fontSize: 19, lineHeight: 25, letterSpacing: -0.2 },
  strong: { fontSize: 16, lineHeight: 22, fontWeight: "600" },
  body: { fontSize: 16, lineHeight: 23 },
  small: { fontSize: 14, lineHeight: 20 },
} as const;

export function T({
  kind = "body",
  tone = "ink",
  center,
  style,
  ...rest
}: TextProps & { kind?: keyof typeof TEXT; tone?: keyof Colors; center?: boolean }) {
  const { colors } = useUi();
  return (
    <Text
      accessibilityRole={kind === "title" || kind === "heading" ? "header" : undefined}
      {...rest}
      style={[TEXT[kind], { color: colors[tone] }, center && { textAlign: "center" }, style]}
    />
  );
}

/** An icon with a few words next to it, such as a date or a place. */
export function Fact({ icon, children, tone = "muted" }: { icon: IconName; children: ReactNode; tone?: keyof Colors }) {
  const { colors } = useUi();
  return (
    <View style={styles.fact}>
      <Icon name={icon} size={16} color={colors[tone]} />
      <T kind="small" tone={tone} style={{ flexShrink: 1 }}>{children}</T>
    </View>
  );
}

// ─── Pressables ───────────────────────────────────────────────────────────────
/** Android ripples and iOS dims, so a press feels like the rest of the phone. */
export function Touch({
  style,
  disabled,
  ripple,
  children,
  ...rest
}: Omit<ComponentProps<typeof Pressable>, "style" | "children"> & { style?: Style; ripple?: string; children: ReactNode }) {
  const { isDark } = useUi();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      android_ripple={{ color: ripple ?? (isDark ? "rgba(255,255,255,0.14)" : "rgba(22,35,46,0.1)"), foreground: true }}
      {...rest}
      style={({ pressed }) => [style, { opacity: disabled ? 0.45 : pressed && Platform.OS !== "android" ? 0.7 : 1 }]}
    >
      {children}
    </Pressable>
  );
}

export function Button({
  title,
  onPress,
  icon,
  variant = "primary",
  onDark,
  busy,
  disabled,
  style,
}: {
  title: string;
  onPress: () => void;
  icon?: IconName;
  variant?: "primary" | "quiet" | "danger";
  /** On the brand's navy screens, which stay dark in light mode too. */
  onDark?: boolean;
  busy?: boolean;
  disabled?: boolean;
  style?: Style;
}) {
  const { colors } = useUi();
  const color = { primary: Brand.onSunset, quiet: onDark ? Brand.white : colors.ink, danger: colors.danger }[variant];
  const quiet = onDark ? "rgba(255,255,255,0.14)" : colors.raised;
  return (
    <Touch
      accessibilityState={{ disabled: disabled || busy, busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={[styles.button, { backgroundColor: variant === "primary" ? Brand.sunset : quiet }, style]}
    >
      {busy ? <ActivityIndicator color={color} /> : icon ? <Icon name={icon} size={19} color={color} /> : null}
      <Text style={[styles.buttonText, { color }]}>{title}</Text>
    </Touch>
  );
}

/** A round button that is only an icon; `label` is what screen readers say. */
export function IconButton({
  icon,
  label,
  onPress,
  color,
  disabled,
  style,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: string;
  disabled?: boolean;
  style?: Style;
}) {
  const { colors } = useUi();
  return (
    <Touch accessibilityLabel={label} hitSlop={6} onPress={onPress} disabled={disabled} style={[styles.iconButton, style]}>
      <Icon name={icon} size={22} color={color ?? colors.accent} />
    </Touch>
  );
}

// ─── Choices ──────────────────────────────────────────────────────────────────
/** Two or three views of the same thing: the system's segmented control. */
export function Segments<V extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { value: V; label: string }[];
  value: V;
  onChange: (value: V) => void;
}) {
  const { colors, isDark } = useUi();
  return (
    <SegmentedControl
      values={options.map((o) => o.label)}
      selectedIndex={options.findIndex((o) => o.value === value)}
      onChange={({ nativeEvent }) => {
        const next = options[nativeEvent.selectedSegmentIndex];
        if (!next || next.value === value) return;
        haptics.select();
        onChange(next.value);
      }}
      appearance={isDark ? "dark" : "light"}
      // Android only: Material writes its own text colour on it, so it has to be the soft one.
      tintColor={colors.accentSoft}
      style={{ height: 40 }}
    />
  );
}

export function Chip({
  label,
  icon,
  selected,
  onPress,
}: {
  label: string;
  icon?: IconName;
  selected?: boolean;
  onPress: () => void;
}) {
  const { colors } = useUi();
  const color = selected ? colors.bg : colors.ink;
  return (
    <Touch
      accessibilityState={{ selected }}
      onPress={() => {
        haptics.select();
        onPress();
      }}
      style={[styles.chip, { backgroundColor: selected ? colors.ink : colors.raised }]}
    >
      {icon ? <Icon name={icon} size={17} color={color} /> : null}
      <Text style={{ fontSize: 15, fontWeight: selected ? "600" : "400", color }}>{label}</Text>
    </Touch>
  );
}

/** Chips on one line that scrolls sideways, edge to edge. */
export function ChipRow({ children }: { children: ReactNode }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ gap: Spacing.sm, paddingHorizontal: Spacing.md }}
      style={{ marginHorizontal: -Spacing.md, flexGrow: 0 }}
    >
      {children}
    </ScrollView>
  );
}

export function ChipWrap({ children }: { children: ReactNode }) {
  return <View style={{ flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm }}>{children}</View>;
}

/** A small number people nudge up or down. Screen readers get a single adjustable control. */
export function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const { colors } = useUi();
  const step = (by: number) => {
    const next = value + by;
    if (next < min || next > max) return;
    haptics.select();
    onChange(next);
  };
  const button = (icon: IconName, by: number, disabled: boolean) => (
    <Touch disabled={disabled} onPress={() => step(by)} style={[styles.step, { backgroundColor: colors.raised }]}>
      <Icon name={icon} size={18} />
    </Touch>
  );
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min, max, now: value, text: String(value) }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => step(e.nativeEvent.actionName === "increment" ? 1 : -1)}
      style={styles.stepper}
    >
      <T style={{ flex: 1 }}>{label}</T>
      {button("minus", -1, value <= min)}
      <T kind="strong" center style={{ minWidth: 28, fontVariant: ["tabular-nums"] }}>{value}</T>
      {button("add", 1, value >= max)}
    </View>
  );
}

// ─── Fields ───────────────────────────────────────────────────────────────────
/** A text field with a visible label above it, read out by screen readers. */
export function Field({ label, hint, ...input }: TextInputProps & { label: string; hint?: string }) {
  const { colors } = useUi();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <T kind="small" style={{ fontWeight: "600" }}>{label}</T>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        selectionColor={colors.accent}
        cursorColor={colors.accent}
        clearButtonMode={input.multiline ? "never" : "while-editing"}
        {...input}
        onFocus={(e) => {
          setFocused(true);
          input.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          input.onBlur?.(e);
        }}
        style={[
          styles.input,
          { backgroundColor: colors.bg, borderColor: focused ? colors.accent : colors.line, color: colors.ink },
          input.multiline && { minHeight: 112, paddingVertical: 12, textAlignVertical: "top" },
          input.style,
        ]}
      />
      {hint ? <T kind="small" tone="muted">{hint}</T> : null}
    </View>
  );
}

// ─── Groups ───────────────────────────────────────────────────────────────────
/** A titled group on a card, like iOS grouped lists and Android cards. */
export function Section({ title, children, style }: { title?: string; children: ReactNode; style?: Style }) {
  const { colors } = useUi();
  return (
    <View style={[styles.card, styles.section, { backgroundColor: colors.surface, borderColor: colors.line }, style]}>
      {title ? <T kind="heading">{title}</T> : null}
      {children}
    </View>
  );
}

const TONES = {
  neutral: ["raised", "ink"],
  accent: ["accentSoft", "accent"],
  success: ["successSoft", "success"],
  warning: ["warningSoft", "warning"],
  danger: ["dangerSoft", "danger"],
} as const satisfies Record<string, readonly [keyof Colors, keyof Colors]>;

export type Tone = keyof typeof TONES;

export function Notice({ icon = "info", tone = "neutral", children }: { icon?: IconName; tone?: Tone; children: string }) {
  const { colors } = useUi();
  const [background, color] = TONES[tone];
  return (
    <View style={[styles.notice, { backgroundColor: colors[background] }]}>
      <Icon name={icon} size={18} color={colors[color]} />
      <T kind="small" tone={color} style={{ flex: 1 }}>{children}</T>
    </View>
  );
}

export function Pill({ tone = "neutral", icon, style, children }: { tone?: Tone; icon?: IconName; style?: Style; children: ReactNode }) {
  const { colors } = useUi();
  const [background, color] = TONES[tone];
  return (
    <View style={[styles.pill, { backgroundColor: colors[background] }, style]}>
      {icon ? <Icon name={icon} size={13} color={colors[color]} /> : null}
      <Text style={{ fontSize: 13, fontWeight: "600", color: colors[color] }}>{children}</Text>
    </View>
  );
}

/** A number with a word under it. */
export function Stat({ value, label }: { value: ReactNode; label: string }) {
  return (
    <View accessible style={{ flex: 1, alignItems: "center", gap: 2 }}>
      <T kind="heading" numberOfLines={1} adjustsFontSizeToFit>{value}</T>
      <T kind="small" tone="muted" center>{label}</T>
    </View>
  );
}

/** How full a group is. */
export function Seats({ filled, total, low }: { filled: number; total: number; low?: boolean }) {
  const { colors } = useUi();
  const share = total > 0 ? Math.min(filled / total, 1) : 0;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={`${filled} of ${total} going`}
      style={[styles.track, { backgroundColor: colors.raised }]}
    >
      <View style={[styles.fill, { width: `${share * 100}%`, backgroundColor: low ? colors.danger : Brand.sunset }]} />
    </View>
  );
}

export function Stars({ rating, size = 15 }: { rating: number; size?: number }) {
  const { colors } = useUi();
  return (
    <View accessible accessibilityLabel={`${rating} out of 5 stars`} style={{ flexDirection: "row", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Icon key={n} name="starFull" size={size} color={n <= rating ? "#F0A020" : colors.line} />
      ))}
    </View>
  );
}

export function Avatar({ name, image, size = 44 }: { name?: string | null; image?: string | null; size?: number }) {
  const shape = { width: size, height: size, borderRadius: size / 2 };
  if (image) return <Image source={image} style={shape} contentFit="cover" transition={150} accessible={false} />;
  return (
    <View style={[shape, styles.avatar]}>
      <Text allowFontScaling={false} style={{ fontFamily: Fonts.heading, fontSize: size * 0.42, color: Brand.white }}>
        {(name?.trim()[0] ?? "F").toUpperCase()}
      </Text>
    </View>
  );
}

/** A tappable line in a list, with a chevron that says it leads somewhere. */
export function Row({
  icon,
  title,
  note,
  trailing,
  onPress,
}: {
  icon: IconName;
  title: string;
  note?: string;
  trailing?: ReactNode;
  onPress: () => void;
}) {
  const { colors } = useUi();
  return (
    <Touch onPress={onPress} style={styles.row}>
      <Icon name={icon} size={22} color={colors.accent} />
      <View style={{ flex: 1 }}>
        <T>{title}</T>
        {note ? <T kind="small" tone="muted">{note}</T> : null}
      </View>
      {trailing}
      <Icon name="next" size={16} color={colors.muted} />
    </Touch>
  );
}

// ─── Screens ──────────────────────────────────────────────────────────────────
export function Refresh(props: RefreshControlProps) {
  const { colors } = useUi();
  return (
    <RefreshControl
      tintColor={colors.accent}
      colors={[colors.accent]}
      progressBackgroundColor={colors.surface}
      {...props}
    />
  );
}

/** Moves content above the keyboard on both platforms, whatever the header's height. */
export function AboveKeyboard({ children }: { children: ReactNode }) {
  return (
    <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={useHeaderHeight()} style={{ flex: 1 }}>
      {children}
    </KeyboardAvoidingView>
  );
}

/** A scrolling page under a native header, with an optional bar of actions that stays in reach. */
export function Page({ footer, children, ...scroll }: ScrollViewProps & { footer?: ReactNode }) {
  const { colors } = useUi();
  const { bottom } = useSafeAreaInsets();
  return (
    <AboveKeyboard>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        style={{ flex: 1, backgroundColor: colors.bg }}
        {...scroll}
        contentContainerStyle={[
          { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.lg + (footer ? 0 : bottom) },
          scroll.contentContainerStyle,
        ]}
      >
        {children}
      </ScrollView>
      {footer ? <BottomBar>{footer}</BottomBar> : null}
    </AboveKeyboard>
  );
}

export function BottomBar({ children }: { children: ReactNode }) {
  const { colors } = useUi();
  const { bottom } = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.bar,
        { backgroundColor: colors.surface, borderTopColor: colors.line, paddingBottom: Math.max(bottom, 12) },
      ]}
    >
      {children}
    </View>
  );
}

export function Loading() {
  const { colors } = useUi();
  return (
    <View style={[styles.center, { backgroundColor: colors.bg }]}>
      <ActivityIndicator size="large" color={colors.accent} accessibilityLabel="Loading" />
    </View>
  );
}

/** An empty list, a lost connection, good news: one picture, one sentence, one action. */
export function Message({
  icon,
  title,
  body,
  action,
}: {
  icon: IconName;
  title: string;
  body?: string;
  action?: { title: string; onPress: () => void };
}) {
  const { colors } = useUi();
  return (
    <View style={styles.message}>
      <Icon name={icon} size={48} color={colors.muted} />
      <T kind="heading" center>{title}</T>
      {body ? <T tone="muted" center>{body}</T> : null}
      {action ? <Button variant="quiet" title={action.title} onPress={action.onPress} style={{ marginTop: Spacing.sm }} /> : null}
    </View>
  );
}

export function LoadFailed({ error, onRetry }: { error: string; onRetry: () => void }) {
  const { colors } = useUi();
  return (
    <View style={[styles.center, { backgroundColor: colors.bg }]}>
      <Message icon="offline" title="This didn't load" body={error} action={{ title: "Try again", onPress: onRetry }} />
    </View>
  );
}

const styles = StyleSheet.create({
  fact: { flexDirection: "row", alignItems: "center", gap: 6 },
  button: {
    flexDirection: "row", gap: 8, minHeight: 50, paddingHorizontal: 20, borderRadius: Radius.full,
    alignItems: "center", justifyContent: "center", overflow: "hidden",
  },
  buttonText: { fontSize: 16, fontWeight: "600", flexShrink: 1, textAlign: "center" },
  iconButton: { minWidth: 36, minHeight: 36, alignItems: "center", justifyContent: "center", borderRadius: 18 },
  chip: {
    flexDirection: "row", alignItems: "center", gap: 6, minHeight: 40, paddingHorizontal: 14,
    borderRadius: Radius.full, overflow: "hidden",
  },
  stepper: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 48 },
  step: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  input: { minHeight: 50, borderWidth: 1, borderRadius: Radius.md, borderCurve: "continuous", paddingHorizontal: 14, fontSize: 16 },
  card: { borderRadius: Radius.lg, borderCurve: "continuous", borderWidth: StyleSheet.hairlineWidth, overflow: "hidden" },
  section: { padding: Spacing.md, gap: 12 },
  notice: { flexDirection: "row", gap: 10, padding: 12, borderRadius: Radius.md, borderCurve: "continuous" },
  pill: {
    flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start",
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full,
  },
  track: { height: 6, borderRadius: 3, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 3 },
  avatar: { backgroundColor: Brand.navy, alignItems: "center", justifyContent: "center" },
  row: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 52, paddingVertical: 6 },
  bar: {
    flexDirection: "row", alignItems: "center", gap: Spacing.md,
    paddingHorizontal: Spacing.md, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth,
  },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  message: { flexGrow: 1, alignItems: "center", justifyContent: "center", gap: 10, padding: Spacing.xl },
});
