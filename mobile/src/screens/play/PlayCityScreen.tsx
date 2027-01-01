import React, { useCallback, useLayoutEffect, useState } from "react";
import { Alert, FlatList, StyleSheet, Text, View } from "react-native";
import { Icon } from "../../components/Icon";
import { Button, LoadFailed, Loading, Refresh, T, Touch } from "../../components/ui";
import { apiFetch } from "../../lib/api";
import { haptics } from "../../lib/haptics";
import { type CityView, type LessonCard, loadPlay, MILES, playPath } from "../../lib/play";
import { useLoad, useReloadOnReturn } from "../../lib/use-load";
import type { ScreenProps } from "../../navigation/types";
import { Brand, Fonts, Radius, Spacing, useUi } from "../../theme";
import { CityCover } from "./CityCover";

/** One city: a photo header, then its missions as a trail of numbered stops, like the website's level path. */
export default function PlayCityScreen({ navigation, route }: ScreenProps<"PlayCity">) {
  const { cityId, name } = route.params;
  const { colors } = useUi();
  const [unlocking, setUnlocking] = useState(false);
  const load = useCallback(() => loadPlay<CityView>(`/cities/${encodeURIComponent(cityId)}`), [cityId]);
  const { data, error, loading, refreshing, refresh, reload } = useLoad(load);
  useReloadOnReturn(reload);

  useLayoutEffect(() => navigation.setOptions({ title: name ?? "" }), [navigation, name]);

  const unlock = useCallback(async () => {
    setUnlocking(true);
    const { error: failed } = await apiFetch(playPath(`/cities/${encodeURIComponent(cityId)}/unlock`), { method: "POST" });
    setUnlocking(false);
    if (failed) return Alert.alert("Couldn't unlock", failed);
    haptics.success();
    void reload();
  }, [cityId, reload]);

  if (loading && !data) return <Loading />;
  if (error && !data) return <LoadFailed error={error} onRetry={reload} />;
  const { city, lessons } = data!;
  const next = lessons.find((l) => !l.solved && !l.locked);
  const locked = lessons.some((l) => l.locked);

  const open = (lesson: LessonCard) =>
    lesson.locked ? void unlock() : navigation.navigate("Mission", { lessonId: lesson.id, title: lesson.title });

  return (
    <FlatList
      data={lessons}
      keyExtractor={(l) => l.id}
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingBottom: Spacing.xl }}
      refreshControl={<Refresh refreshing={refreshing} onRefresh={refresh} />}
      ListHeaderComponent={
        <View>
          <CityCover city={city} style={styles.cover}>
            <View style={{ padding: Spacing.md, gap: 4 }}>
              <Text style={styles.name}>{city.emoji} {city.name}</Text>
              <Text style={styles.tagline} numberOfLines={2}>{city.tagline}</Text>
            </View>
          </CityCover>
          <View style={styles.stats}>
            <Stat value={`${city.solved}/${city.lessons}`} label="solved" />
            <Stat value={`${MILES} ${city.points.toLocaleString()}`} label="to earn" />
            <Stat value={`${lessons.reduce((n, l) => n + l.minutes, 0)}′`} label="walking" />
          </View>
          <View style={{ paddingHorizontal: Spacing.md, gap: Spacing.sm }}>
            {next ? <Button title={city.solved ? "Next mission" : "Start"} icon="play" onPress={() => open(next)} /> : null}
            {locked ? <Button variant="quiet" title="Unlock every mission · free" icon="lock" busy={unlocking} onPress={() => void unlock()} /> : null}
          </View>
        </View>
      }
      renderItem={({ item, index }) => (
        <Stop lesson={item} n={index + 1} last={index === lessons.length - 1} current={item.id === next?.id} onPress={() => open(item)} />
      )}
    />
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1, alignItems: "center" }}>
      <T kind="heading" numberOfLines={1} adjustsFontSizeToFit>{value}</T>
      <T kind="small" tone="muted">{label}</T>
    </View>
  );
}

/** One mission on the trail: a round stop with its number, a tick once solved or a lock. */
function Stop({ lesson, n, last, current, onPress }: { lesson: LessonCard; n: number; last: boolean; current: boolean; onPress: () => void }) {
  const { colors } = useUi();
  const fill = lesson.solved ? colors.success : current ? Brand.sunset : colors.raised;
  const ink = lesson.solved ? colors.bg : current ? Brand.onSunset : colors.muted;
  return (
    <Touch
      onPress={onPress}
      accessibilityLabel={`Mission ${n}: ${lesson.title}. ${lesson.solved ? "Solved" : lesson.locked ? "Locked" : `${lesson.points} miles`}`}
      style={styles.stop}
    >
      <View style={styles.rail}>
        <View style={[styles.dot, { backgroundColor: fill }, current && styles.current]}>
          {lesson.solved ? <Icon name="check" size={20} color={ink} /> : lesson.locked ? <Icon name="lock" size={16} color={ink} /> : <Text style={[styles.n, { color: ink }]}>{n}</Text>}
        </View>
        {!last ? <View style={[styles.line, { backgroundColor: lesson.solved ? colors.success : colors.line }]} /> : null}
      </View>
      <View style={[styles.body, { backgroundColor: colors.surface, borderColor: current ? Brand.sunset : colors.line }]}>
        <T kind="strong" numberOfLines={2}>{lesson.title}</T>
        <T kind="small" tone="muted" numberOfLines={1}>📍 {lesson.place}</T>
        <View style={{ flexDirection: "row", gap: 12 }}>
          <T kind="small" tone="accent" style={{ fontWeight: "700" }}>{MILES} {lesson.points}</T>
          <T kind="small" tone="muted">⏱ {lesson.minutes}′</T>
          {lesson.free && !lesson.solved ? <T kind="small" tone="success" style={{ fontWeight: "700" }}>Free</T> : null}
        </View>
      </View>
    </Touch>
  );
}

const styles = StyleSheet.create({
  cover: { height: 220, justifyContent: "flex-end" },
  name: { fontFamily: Fonts.title, fontSize: 30, color: Brand.white },
  tagline: { fontSize: 15, color: "rgba(255,255,255,0.9)" },
  stats: { flexDirection: "row", paddingVertical: Spacing.md, paddingHorizontal: Spacing.sm },
  stop: { flexDirection: "row", gap: 12, paddingHorizontal: Spacing.md, marginTop: Spacing.md },
  rail: { width: 44, alignItems: "center" },
  dot: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  current: { borderWidth: 3, borderColor: "rgba(255,109,29,0.35)" },
  n: { fontFamily: Fonts.heading, fontSize: 17 },
  line: { width: 3, flex: 1, marginTop: 4, marginBottom: -Spacing.md - 4, borderRadius: 2 },
  body: { flex: 1, gap: 4, padding: 12, borderRadius: Radius.md, borderCurve: "continuous", borderWidth: StyleSheet.hairlineWidth },
});
