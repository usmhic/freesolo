import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon, type IconName } from "../../components/Icon";
import { Button } from "../../components/ui";
import { haptics } from "../../lib/haptics";
import type { ScreenProps } from "../../navigation/types";
import { Brand, Fonts, Radius, Spacing } from "../../theme";

const PAGES: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "trip",
    title: "Travel solo,\nnot alone",
    body: "Small group trips and local experiences, with people who also came on their own.",
  },
  {
    icon: "verified",
    title: "Everyone here\nis a real person",
    body: "Each member applies and is read by our team, so you know who you're meeting.",
  },
  {
    icon: "group",
    title: "It happens when\nthe group fills",
    body: "Your place confirms once enough travelers join. You pay the host directly, on the day.",
  },
  {
    icon: "host",
    title: "Show people\nyour city",
    body: "Lead a trip or open your venue. FreeSolo brings the group, you run the day.",
  },
];

/** What FreeSolo is, in four swipes, with the way in always at the bottom. */
export default function WelcomeScreen({ navigation }: ScreenProps<"Welcome">) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [page, setPage] = useState(0);

  return (
    <LinearGradient colors={[Brand.navy, Brand.navyDeep, "#0E1720"]} style={{ flex: 1 }}>
      <StatusBar style="light" />
      <View style={[styles.brand, { paddingTop: insets.top + Spacing.md }]}>
        <Image source={require("../../../assets/logo-dark.png")} style={{ width: 30, height: 30 }} contentFit="contain" />
        <Text style={styles.wordmark}>FreeSolo</Text>
      </View>

      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={({ nativeEvent }) => {
          const next = Math.round(nativeEvent.contentOffset.x / width);
          if (next === page || next < 0 || next >= PAGES.length) return;
          haptics.select();
          setPage(next);
        }}
        style={{ flex: 1 }}
      >
        {PAGES.map((p) => (
          <View key={p.title} style={[styles.page, { width }]}>
            <View style={styles.disc}>
              <Icon name={p.icon} size={54} color={Brand.sunset} />
            </View>
            <Text accessibilityRole="header" style={styles.title}>{p.title}</Text>
            <Text style={styles.body}>{p.body}</Text>
          </View>
        ))}
      </ScrollView>

      <View
        accessible
        accessibilityLabel={`Page ${page + 1} of ${PAGES.length}`}
        style={styles.dots}
      >
        {PAGES.map((p, i) => (
          <View key={p.title} style={[styles.dot, i === page && styles.dotOn]} />
        ))}
      </View>

      <View style={{ gap: 12, paddingHorizontal: Spacing.lg, paddingBottom: insets.bottom + Spacing.md }}>
        <Button title="Apply to join" onPress={() => navigation.navigate("Apply")} />
        <Button
          title="I'm already a member"
          variant="quiet"
          onPress={() => navigation.navigate("SignIn")}
          onDark
        />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: Spacing.lg },
  wordmark: { fontFamily: Fonts.title, fontSize: 24, color: Brand.white, letterSpacing: -0.4 },
  page: { justifyContent: "center", padding: Spacing.lg, gap: Spacing.md },
  disc: {
    width: 108, height: 108, borderRadius: 32, borderCurve: "continuous", alignItems: "center",
    justifyContent: "center", backgroundColor: "rgba(255,255,255,0.08)", marginBottom: Spacing.sm,
  },
  title: { fontFamily: Fonts.title, fontSize: 38, lineHeight: 44, letterSpacing: -0.8, color: Brand.white },
  body: { fontSize: 18, lineHeight: 27, color: "rgba(255,255,255,0.78)", maxWidth: 420 },
  dots: { flexDirection: "row", gap: 7, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.lg },
  dot: { width: 7, height: 7, borderRadius: Radius.full, backgroundColor: "rgba(255,255,255,0.28)" },
  dotOn: { width: 24, backgroundColor: Brand.sunset },
});
