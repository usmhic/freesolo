import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import React, { type ReactNode, useEffect, useRef } from "react";
import { AccessibilityInfo, Animated, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Brand, Fonts, Spacing } from "../theme";
import { Icon, type IconName } from "./Icon";
import { Button } from "./ui";

/** A full screen for the moments that matter: applied, in the group, request sent. */
export default function Celebration({
  icon,
  title,
  body,
  children,
  actions,
}: {
  icon: IconName;
  title: string;
  body: string;
  children?: ReactNode;
  actions: { title: string; onPress: () => void }[];
}) {
  const insets = useSafeAreaInsets();
  const enter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (!live) return;
      if (reduced) enter.setValue(1);
      else Animated.spring(enter, { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }).start();
    });
    return () => {
      live = false;
    };
  }, [enter]);

  return (
    <LinearGradient
      colors={[Brand.navy, Brand.navyDeep, "#0E1720"]}
      style={{ flex: 1, padding: Spacing.lg, paddingTop: insets.top + Spacing.lg, paddingBottom: insets.bottom + Spacing.md }}
    >
      <StatusBar style="light" />
      <View style={styles.content}>
        <Animated.View style={{ transform: [{ scale: enter }] }}>
          <Icon name={icon} size={92} color={Brand.sunset} />
        </Animated.View>
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
        <Text style={styles.body}>{body}</Text>
        {children ? <View style={{ alignSelf: "stretch", marginTop: Spacing.sm }}>{children}</View> : null}
      </View>
      <View style={{ gap: 12 }}>
        {actions.map((a, i) => (
          <Button key={a.title} title={a.title} onPress={a.onPress} variant={i === 0 ? "primary" : "quiet"} onDark />
        ))}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, alignItems: "center", justifyContent: "center", gap: Spacing.md },
  title: { fontFamily: Fonts.title, fontSize: 34, lineHeight: 40, letterSpacing: -0.6, color: Brand.white, textAlign: "center" },
  body: { fontSize: 17, lineHeight: 25, color: "rgba(255,255,255,0.78)", textAlign: "center", maxWidth: 360 },
});
