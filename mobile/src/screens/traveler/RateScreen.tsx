import { Image } from "expo-image";
import React, { useLayoutEffect, useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, View } from "react-native";
import { Icon } from "../../components/Icon";
import { ListingRow } from "../../components/ListingCard";
import { Button, Field, Page, Section, T, Touch } from "../../components/ui";
import { apiFetch, uploadPhoto } from "../../lib/api";
import { haptics } from "../../lib/haptics";
import { pickPhoto } from "../../lib/photos";
import type { ScreenProps } from "../../navigation/types";
import { Radius, useUi } from "../../theme";

/** The API's own minimum. */
const MIN_REVIEW = 10;
const WORDS = ["", "Not for me", "Could be better", "Good", "Very good", "Unforgettable"];

export default function RateScreen({ navigation, route }: ScreenProps<"Rate">) {
  const { booking } = route.params;
  const { colors } = useUi();
  const [sent, setSent] = useState(false);
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({ title: sent ? "Share photos" : "How was it?" });
  }, [navigation, sent]);

  const submit = async () => {
    setBusy(true);
    const { error } = await apiFetch("/api/reviews", {
      method: "POST",
      body: JSON.stringify({ bookingId: booking.id, rating, body: body.trim() }),
    });
    setBusy(false);
    if (error) {
      haptics.error();
      Alert.alert("Couldn't send your review", error);
      return;
    }
    haptics.success();
    setSent(true);
  };

  const addPhoto = async () => {
    const uri = await pickPhoto([4, 3]);
    if (!uri) return;
    setBusy(true);
    const url = await uploadPhoto(uri, "event-photo", { experienceId: booking.experience.id, bookingId: booking.id });
    setBusy(false);
    if (url) setPhotos((list) => [...list, url]);
    else Alert.alert("The photo didn't upload", "Try again in a moment, or finish without it.");
  };

  if (sent)
    return (
      <Page footer={<Button title="Done" onPress={() => navigation.goBack()} style={{ flex: 1 }} />}>
        <T kind="title">Thank you</T>
        <T tone="muted">Got a photo you like? Everyone who was there will find it in the group's gallery.</T>
        <View style={styles.grid}>
          {photos.map((url) => <Image key={url} source={url} style={styles.photo} contentFit="cover" />)}
          <Touch
            accessibilityLabel="Add a photo"
            disabled={busy}
            onPress={addPhoto}
            style={[styles.photo, styles.add, { backgroundColor: colors.raised }]}
          >
            {busy ? <ActivityIndicator color={colors.accent} /> : <Icon name="addPhoto" size={30} color={colors.accent} />}
          </Touch>
        </View>
      </Page>
    );

  return (
    <Page
      footer={
        <Button title="Send review" busy={busy} disabled={rating === 0 || body.trim().length < MIN_REVIEW} onPress={submit} style={{ flex: 1 }} />
      }
    >
      <ListingRow listing={booking.experience} />
      <Section>
        <View style={styles.stars}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Touch
              key={n}
              accessibilityLabel={n === 1 ? "1 star" : `${n} stars`}
              accessibilityState={{ selected: n === rating }}
              onPress={() => {
                haptics.select();
                setRating(n);
              }}
              style={styles.star}
            >
              <Icon name="starFull" size={38} color={n <= rating ? "#F0A020" : colors.line} />
            </Touch>
          ))}
        </View>
        <T center tone="muted">{rating ? WORDS[rating] : "Tap a star"}</T>
        <Field
          label="Tell the next traveler"
          placeholder="What will you remember?"
          value={body}
          onChangeText={setBody}
          multiline
          hint={body && body.trim().length < MIN_REVIEW ? "A few more words, please." : undefined}
        />
      </Section>
    </Page>
  );
}

const styles = StyleSheet.create({
  stars: { flexDirection: "row", justifyContent: "center", gap: 4 },
  star: { width: 52, height: 52, alignItems: "center", justifyContent: "center", borderRadius: 26, overflow: "hidden" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  photo: { width: 104, height: 104, borderRadius: Radius.md, borderCurve: "continuous" },
  add: { alignItems: "center", justifyContent: "center", overflow: "hidden" },
});
