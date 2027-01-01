import { useNavigation } from "@react-navigation/native";
import React, { useCallback, useLayoutEffect } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { IconButton, LoadFailed, Loading, Refresh, T, Touch } from "../../components/ui";
import { type CitySummary, loadPlay, MILES, type PlayerView } from "../../lib/play";
import { useLoad, useReloadOnReturn } from "../../lib/use-load";
import { Brand, Fonts, Radius, Spacing, useUi } from "../../theme";
import { CityCover } from "./CityCover";
import { RankCard } from "./RankCard";

/** The game's home, as on the website's /play: your rank, then every city as a big photo card. */
export default function PlayScreen({ navigation: header }: any) {
  const navigation = useNavigation();
  const { colors } = useUi();
  const load = useCallback(
    () => Promise.all([loadPlay<CitySummary[]>("/cities"), loadPlay<PlayerView>("/me")]),
    [],
  );
  const { data, error, loading, refreshing, refresh, reload } = useLoad(load);
  useReloadOnReturn(reload);

  useLayoutEffect(() => {
    header.setOptions({
      headerRight: () => <IconButton icon="passport" label="Your passport" onPress={() => navigation.navigate("Passport")} />,
    });
  }, [header, navigation]);

  if (loading && !data) return <Loading />;
  if (error && !data) return <LoadFailed error={error} onRetry={reload} />;
  const [cities, player] = data!;

  return (
    <FlatList
      data={cities}
      keyExtractor={(c) => c.id}
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl }}
      refreshControl={<Refresh refreshing={refreshing} onRefresh={refresh} />}
      ListHeaderComponent={
        <View style={{ gap: Spacing.md }}>
          <Touch onPress={() => navigation.navigate("Passport")} accessibilityHint="Opens your passport">
            <RankCard player={player} />
          </Touch>
          <T kind="heading">Pick a city</T>
        </View>
      }
      renderItem={({ item: city }) => {
        const done = city.lessons > 0 && city.solved === city.lessons;
        return (
          <Touch
            onPress={() => navigation.navigate("PlayCity", { cityId: city.id, name: city.name })}
            accessibilityLabel={`${city.name}, ${city.country}. ${city.solved} of ${city.lessons} missions solved`}
            style={styles.card}
          >
            <CityCover city={city} style={styles.cover}>
              <View style={styles.top}>
                <Text style={styles.badge}>{done ? "🏅 Done" : city.unlocked ? `${city.solved}/${city.lessons}` : `${city.freeLessons} free`}</Text>
              </View>
              <View style={styles.bottom}>
                <Text style={styles.name}>{city.emoji} {city.name}</Text>
                <Text style={styles.meta} numberOfLines={1}>
                  {city.lessons} missions · {MILES} {city.points.toLocaleString()}
                </Text>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${city.lessons ? (city.solved / city.lessons) * 100 : 0}%` }]} />
                </View>
              </View>
            </CityCover>
          </Touch>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: Radius.lg, borderCurve: "continuous", overflow: "hidden" },
  cover: { height: 190, justifyContent: "space-between" },
  top: { flexDirection: "row", justifyContent: "flex-end", padding: 12 },
  badge: {
    overflow: "hidden", borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 4,
    backgroundColor: "rgba(0,0,0,0.45)", color: Brand.white, fontSize: 13, fontWeight: "700",
  },
  bottom: { padding: Spacing.md, gap: 4 },
  name: { fontFamily: Fonts.title, fontSize: 26, color: Brand.white },
  meta: { fontSize: 14, color: "rgba(255,255,255,0.85)", fontWeight: "600" },
  track: { height: 5, borderRadius: 3, marginTop: 6, backgroundColor: "rgba(255,255,255,0.25)", overflow: "hidden" },
  fill: { height: "100%", backgroundColor: Brand.sunset },
});
