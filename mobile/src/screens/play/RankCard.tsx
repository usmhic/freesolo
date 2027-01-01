import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { MILES, type PlayerView, rankStyle } from "../../lib/play";
import { Brand, Fonts, Radius, Spacing } from "../../theme";

/** The player's rank and miles, with how far the next rank is. The same card as the website's passport. */
export function RankCard({ player, compact }: { player: PlayerView; compact?: boolean }) {
  const { rank, stardust } = player;
  const style = rankStyle(rank.key);
  const share = rank.nextAt ? Math.min((stardust - rank.minStardust) / (rank.nextAt - rank.minStardust), 1) : 1;
  return (
    <LinearGradient
      colors={[Brand.navyDeep, Brand.navy]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, compact && { paddingVertical: 14 }]}
      accessible
      accessibilityLabel={`${rank.name}, ${stardust} miles${rank.nextName ? `. ${(rank.nextAt ?? 0) - stardust} to ${rank.nextName}` : ""}`}
    >
      <LinearGradient colors={style.colors} style={[styles.badge, compact && { width: 48, height: 48, borderRadius: 24 }]}>
        <Text allowFontScaling={false} style={{ fontSize: compact ? 24 : 30 }}>{style.icon}</Text>
      </LinearGradient>
      <View style={{ flex: 1, gap: 6 }}>
        <View style={styles.line}>
          <Text style={styles.rank} numberOfLines={1}>{rank.name}</Text>
          <Text style={styles.miles}>{MILES} {stardust.toLocaleString()}</Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${Math.max(share, 0.04) * 100}%` }]} />
        </View>
        {rank.nextName && rank.nextAt ? (
          <Text style={styles.next}>{(rank.nextAt - stardust).toLocaleString()} {MILES} → {rank.nextName}</Text>
        ) : null}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row", alignItems: "center", gap: 14, padding: Spacing.md, paddingVertical: 18,
    borderRadius: Radius.lg, borderCurve: "continuous",
  },
  badge: { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center" },
  line: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 8 },
  rank: { fontFamily: Fonts.title, fontSize: 20, color: Brand.white, flexShrink: 1 },
  miles: { fontSize: 15, fontWeight: "700", color: Brand.white },
  track: { height: 8, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.16)", overflow: "hidden" },
  fill: { height: "100%", borderRadius: 4, backgroundColor: Brand.sunset },
  next: { fontSize: 13, color: "rgba(255,255,255,0.75)" },
});
