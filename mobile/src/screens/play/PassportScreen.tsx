import { useNavigation } from "@react-navigation/native";
import React, { useCallback } from "react";
import { StyleSheet, Text, View } from "react-native";
import { LoadFailed, Loading, Message, Page, Refresh, T, Touch } from "../../components/ui";
import { type CitySummary, type CityView, loadPlay, type PlayerView } from "../../lib/play";
import { useLoad, useReloadOnReturn } from "../../lib/use-load";
import { Brand, Fonts, Radius, Spacing, useUi } from "../../theme";
import { CityCover } from "./CityCover";
import { RankCard } from "./RankCard";

/** Your rank and a page of stamps for every city you've played, as on the website's /passport. */
export default function PassportScreen() {
  const navigation = useNavigation();
  const { colors } = useUi();
  const load = useCallback(async () => {
    const [player, cities] = await Promise.all([loadPlay<PlayerView>("/me"), loadPlay<CitySummary[]>("/cities")]);
    const played = await Promise.all(
      cities.filter((c) => c.solved > 0).map((c) => loadPlay<CityView>(`/cities/${encodeURIComponent(c.id)}`)),
    );
    return { player, played };
  }, []);
  const { data, error, loading, refreshing, refresh, reload } = useLoad(load);
  useReloadOnReturn(reload);

  if (loading && !data) return <Loading />;
  if (error && !data) return <LoadFailed error={error} onRetry={reload} />;
  const { player, played } = data!;

  return (
    <Page refreshControl={<Refresh refreshing={refreshing} onRefresh={refresh} />}>
      <RankCard player={player} />
      {played.length === 0 ? (
        <Message icon="passport" title="No stamps yet" body="Solve a mission to get your first." action={{ title: "Pick a city", onPress: () => navigation.goBack() }} />
      ) : (
        played.map(({ city, lessons }) => (
          <View key={city.id} style={[styles.page, { backgroundColor: colors.surface, borderColor: colors.line }]}>
            <Touch onPress={() => navigation.navigate("PlayCity", { cityId: city.id, name: city.name })}>
              <CityCover city={city} style={styles.cover}>
                <View style={styles.head}>
                  <Text style={styles.name}>{city.emoji} {city.name}</Text>
                  <Text style={styles.count}>{city.solved}/{city.lessons}</Text>
                </View>
              </CityCover>
            </Touch>
            <View style={styles.grid}>
              {lessons.map((l, i) => (
                <Touch
                  key={l.id}
                  disabled={l.locked}
                  onPress={() => navigation.navigate("Mission", { lessonId: l.id, title: l.title })}
                  accessibilityLabel={`${l.title}. ${l.solved ? "Stamped" : "Not yet"}`}
                  style={[
                    styles.stamp,
                    l.solved
                      ? { borderColor: Brand.sunset, transform: [{ rotate: `${(i % 3) * 5 - 5}deg` }] }
                      : { borderColor: colors.line, opacity: 0.55 },
                  ]}
                >
                  <Text style={{ fontSize: 20 }}>{l.solved ? "✅" : "·"}</Text>
                  <T kind="small" tone={l.solved ? "accent" : "muted"} center numberOfLines={2} style={{ fontSize: 11, lineHeight: 14, fontWeight: "700" }}>
                    {l.place}
                  </T>
                </Touch>
              ))}
            </View>
          </View>
        ))
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  page: { borderRadius: Radius.lg, borderCurve: "continuous", borderWidth: StyleSheet.hairlineWidth, overflow: "hidden" },
  cover: { height: 110, justifyContent: "flex-end" },
  head: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", padding: 12 },
  name: { fontFamily: Fonts.title, fontSize: 22, color: Brand.white },
  count: { fontSize: 15, fontWeight: "700", color: Brand.white },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10, padding: Spacing.md, justifyContent: "center" },
  stamp: {
    width: 88, height: 88, borderRadius: 44, borderWidth: 2, borderStyle: "dashed",
    alignItems: "center", justifyContent: "center", padding: 8, gap: 2,
  },
});
