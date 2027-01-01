import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AccessibilityInfo, Alert, Animated, Linking, StyleSheet, Text, View } from "react-native";
import { Button, Field, LoadFailed, Loading, Notice, Page, Pill, T, Touch } from "../../components/ui";
import { apiFetch } from "../../lib/api";
import { haptics } from "../../lib/haptics";
import { type AttemptResult, type Fact, type LessonView, loadPlay, MILES, photoUrl, playPath, type Source } from "../../lib/play";
import { useLoad } from "../../lib/use-load";
import type { ScreenProps } from "../../navigation/types";
import { Brand, Fonts, Radius, Spacing, useUi } from "../../theme";

const HINT_SHARE = 0.2;

/**
 * One mission, as on the website: the place's photo stays blurred until you solve it,
 * then a passport stamp lands and the story opens. Hints cost a little of the miles.
 */
export default function MissionScreen({ navigation, route }: ScreenProps<"Mission">) {
  const { lessonId, title } = route.params;
  const { colors } = useUi();
  const load = useCallback(() => loadPlay<LessonView>(`/lessons/${encodeURIComponent(lessonId)}`), [lessonId]);
  const { data: lesson, error, loading, reload } = useLoad(load);
  const [answer, setAnswer] = useState("");
  const [hints, setHints] = useState(0);
  const [busy, setBusy] = useState(false);
  const [miss, setMiss] = useState<string | null>(null);
  const [result, setResult] = useState<AttemptResult | null>(null);

  useLayoutEffect(() => navigation.setOptions({ title: title ?? "" }), [navigation, title]);

  const submit = useCallback(async () => {
    if (!answer.trim()) return;
    setBusy(true);
    setMiss(null);
    const { data, error: failed } = await apiFetch<AttemptResult>(playPath(`/lessons/${encodeURIComponent(lessonId)}/attempts`), {
      method: "POST",
      body: JSON.stringify({ answer: answer.trim(), hintsUsed: hints }),
    });
    setBusy(false);
    if (failed || !data) return Alert.alert("Couldn't check that", failed ?? "Try again.");
    if (data.correct) {
      haptics.success();
      setResult(data);
    } else {
      haptics.error();
      setMiss(data.feedback || "Not quite. Look again!");
    }
  }, [answer, hints, lessonId]);

  if (loading && !lesson) return <Loading />;
  if (error && !lesson) return <LoadFailed error={error} onRetry={reload} />;
  const { card } = lesson!;
  const story = result?.story ?? lesson!.story;
  const facts = result?.facts ?? lesson!.facts;
  const sources = result?.sources ?? lesson!.sources;
  const solved = Boolean(story) || card.solved;
  const uri = photoUrl(card.photo);
  // Same sum as the API (TravelRanks.stardustFor): each hint takes HINT_SHARE off, never below half.
  const cost = card.points - Math.round((card.points * Math.max(0.5, 1 - HINT_SHARE * hints)) / 5) * 5;

  return (
    <Page>
      <View style={styles.hero}>
        {uri ? (
          <Image source={uri} style={StyleSheet.absoluteFill} contentFit="cover" blurRadius={solved ? 0 : 24} transition={400} accessible={false} />
        ) : (
          <LinearGradient colors={[Brand.navy, Brand.sunset]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        )}
        <LinearGradient colors={["rgba(0,0,0,0)", "rgba(10,18,26,0.8)"]} locations={[0.3, 1]} style={StyleSheet.absoluteFill} />
        {!solved ? <Text style={styles.mystery} accessible={false}>❓</Text> : null}
        <View style={styles.heroText}>
          <Text style={styles.place} numberOfLines={1}>📍 {card.place}</Text>
          <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
            <Tag>{`${MILES} ${card.points}`}</Tag>
            <Tag>{`⏱ ${card.minutes}′`}</Tag>
            <Tag>{`🏛 ${card.era}`}</Tag>
          </View>
        </View>
      </View>

      {solved ? (
        <Solved earned={result?.stardustEarned ?? null} story={story} facts={facts} sources={sources} city={lesson!.cityName} onBack={() => navigation.goBack()} />
      ) : (
        <>
          <T tone="muted">{card.hook}</T>
          <View style={[styles.challenge, { backgroundColor: colors.accentSoft }]}>
            <Text style={{ fontSize: 26 }} accessible={false}>🔎</Text>
            <T kind="heading" style={{ flex: 1 }}>{lesson!.challenge}</T>
          </View>

          {lesson!.hints.slice(0, hints).map((hint, i) => (
            <Notice key={i} icon="info" tone="warning">{`💡 ${hint}`}</Notice>
          ))}

          <Field
            label="Your answer"
            placeholder="A word or two"
            value={answer}
            onChangeText={setAnswer}
            returnKeyType="send"
            autoCapitalize="none"
            autoCorrect={false}
            onSubmitEditing={() => void submit()}
          />
          {miss ? <Notice icon="alert" tone="danger">{miss}</Notice> : null}
          <Button title="Check" icon="check" busy={busy} disabled={!answer.trim()} onPress={() => void submit()} />
          {hints < lesson!.hints.length ? (
            <Button
              variant="quiet"
              title={`Hint ${hints + 1}/${lesson!.hints.length}`}
              icon="hint"
              onPress={() => {
                haptics.select();
                setHints((n) => n + 1);
              }}
            />
          ) : null}
          {hints > 0 ? <T kind="small" tone="muted" center>{`Hints cost −${MILES} ${cost}`}</T> : null}
        </>
      )}
    </Page>
  );
}

function Tag({ children }: { children: string }) {
  return <Text style={styles.tag}>{children}</Text>;
}

/** The reward: a stamp that drops in, the miles earned, then the real story and where it comes from. */
function Solved({ earned, story, facts, sources, city, onBack }: {
  earned: number | null; story: string | null; facts: Fact[] | null; sources: Source[] | null; city: string; onBack: () => void;
}) {
  const { colors } = useUi();
  const drop = useRef(new Animated.Value(earned !== null ? 0 : 1)).current;
  useEffect(() => {
    if (earned === null) return;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (reduced) drop.setValue(1);
      else Animated.spring(drop, { toValue: 1, tension: 60, friction: 5, useNativeDriver: true }).start();
    });
  }, [drop, earned]);
  const scale = drop.interpolate({ inputRange: [0, 1], outputRange: [2.2, 1] });
  const rotate = drop.interpolate({ inputRange: [0, 1], outputRange: ["-24deg", "-8deg"] });

  return (
    <View style={{ gap: Spacing.md }}>
      <View style={{ alignItems: "center", gap: 8 }}>
        <Animated.View style={[styles.stamp, { opacity: drop, transform: [{ scale }, { rotate }] }]}>
          <Text style={styles.stampText}>{city.toUpperCase()}</Text>
          <Text style={{ fontSize: 30 }}>✅</Text>
        </Animated.View>
        {earned !== null ? (
          <Pill tone="success">{earned > 0 ? `+${MILES} ${earned}` : "Already stamped"}</Pill>
        ) : (
          <Pill tone="success">Stamped</Pill>
        )}
      </View>
      {facts && facts.length > 0 ? (
        <View style={{ flexDirection: "row", gap: Spacing.sm }}>
          {facts.map((f) => (
            <View key={f.label} style={[styles.fact, { backgroundColor: colors.surface, borderColor: colors.line }]}>
              <T kind="heading" center numberOfLines={1} adjustsFontSizeToFit>{f.value}</T>
              <T kind="small" tone="muted" center>{f.label}</T>
            </View>
          ))}
        </View>
      ) : null}
      {story ? <T>{story}</T> : null}
      {sources?.map((s) => (
        <Touch key={s.url} onPress={() => void Linking.openURL(s.url)} accessibilityRole="link">
          <T kind="small" tone="accent">📚 {s.label}</T>
        </Touch>
      ))}
      <Button title="Next mission" icon="next" onPress={onBack} />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { height: 240, borderRadius: Radius.lg, borderCurve: "continuous", overflow: "hidden", justifyContent: "flex-end" },
  mystery: { position: "absolute", alignSelf: "center", top: 70, fontSize: 56 },
  heroText: { padding: Spacing.md, gap: 8 },
  place: { color: Brand.white, fontSize: 16, fontWeight: "700" },
  tag: {
    overflow: "hidden", borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 4,
    backgroundColor: "rgba(255,255,255,0.18)", color: Brand.white, fontSize: 13, fontWeight: "700",
  },
  challenge: { flexDirection: "row", gap: 12, alignItems: "center", padding: Spacing.md, borderRadius: Radius.lg, borderCurve: "continuous" },
  stamp: {
    width: 150, height: 150, borderRadius: 75, borderWidth: 4, borderColor: Brand.sunset, borderStyle: "dashed",
    alignItems: "center", justifyContent: "center", gap: 4,
  },
  stampText: { fontFamily: Fonts.title, fontSize: 16, color: Brand.sunset, letterSpacing: 1 },
  fact: { flex: 1, padding: 12, borderRadius: Radius.md, borderCurve: "continuous", borderWidth: StyleSheet.hairlineWidth },
});
