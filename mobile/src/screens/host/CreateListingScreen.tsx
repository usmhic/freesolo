import { usePreventRemove } from "@react-navigation/native";
import React, { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, View } from "react-native";
import { DateField } from "../../components/DateField";
import { ListingCover } from "../../components/ListingCover";
import { Button, Chip, ChipWrap, Field, Notice, Page, Row, Section, Segments, Stepper, T, Touch } from "../../components/ui";
import { apiFetch, fetchData, uploadPhoto } from "../../lib/api";
import { haptics } from "../../lib/haptics";
import { toApiDate, toApiTime } from "../../lib/listing";
import { pickPhoto } from "../../lib/photos";
import type { Listing, Venue } from "../../lib/types";
import { useLoad, useReloadOnReturn } from "../../lib/use-load";
import type { ScreenProps } from "../../navigation/types";
import { Radius, useUi } from "../../theme";

type Kind = Listing["kind"];
type Policy = Listing["joinPolicy"];

const CATEGORIES = [
  { id: "Art & Culture", icon: "art" },
  { id: "Food & Drink", icon: "food" },
  { id: "Outdoor", icon: "outdoor" },
  { id: "Music", icon: "music" },
  { id: "Photography", icon: "camera" },
  { id: "History", icon: "history" },
  { id: "Wellness", icon: "wellness" },
  { id: "Learning", icon: "learn" },
] as const;

const EMOJIS: Record<Kind, string[]> = {
  trip: ["🧭", "🏝️", "🏔️", "🚐", "⛺", "🌋", "🏜️", "🛶", "🚂", "🌄", "🐋", "🍷"],
  experience: ["🏺", "🎵", "📸", "🍜", "🥾", "🏛️", "🎨", "🧘", "🌄", "🎭", "🛖", "📚"],
};

const INCLUDED = ["Accommodation", "Local transport", "Breakfasts", "Some dinners", "Activities & entry fees", "Host guiding"];

// The API's own limits.
const MIN_TITLE = 4;
const MIN_DESCRIPTION = 20;
/** FreeSolo groups stay small on purpose. */
const MAX_GROUP = 12;
const MAX_DAYS = 30;

const inDays = (days: number, hour = 10) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const EMPTY = { title: "", description: "", city: "", price: "" };

export default function CreateListingScreen({ navigation, route }: ScreenProps<"CreateListing">) {
  const { colors } = useUi();
  const [kind, setKind] = useState<Kind>(route.params.kind);
  const trip = kind === "trip";
  const [text, setText] = useState(EMPTY);
  const [category, setCategory] = useState<string | null>(null);
  const [emoji, setEmoji] = useState<string | null>(null);
  const [cover, setCover] = useState<string | null>(null);
  const [venueId, setVenueId] = useState<string | null>(null);
  const [start, setStart] = useState(() => inDays(30));
  const [end, setEnd] = useState(() => inDays(33));
  const [days, setDays] = useState([{ title: "", description: "" }]);
  const [included, setIncluded] = useState<string[]>([]);
  const [min, setMin] = useState(4);
  const [max, setMax] = useState(8);
  // Trips are vetted unless the host says otherwise; venues take bookings straight away.
  const [policy, setPolicy] = useState<Policy | null>(null);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [published, setPublished] = useState(false);

  const { data: venues, reload } = useLoad(
    useCallback(async () => (await fetchData<Venue[]>("/api/hosting/venues")).filter((v) => v.status === "approved"), []),
  );
  useReloadOnReturn(reload);

  const venue = venues?.find((v) => v.id === venueId) ?? (venues?.length === 1 ? venues[0] : undefined);
  const joinPolicy = policy ?? (trip ? "approval" : "instant");
  const icon = emoji ?? EMOJIS[kind][0];
  const set = (key: keyof typeof EMPTY) => (value: string) => setText((t) => ({ ...t, [key]: value }));
  const setDay = (i: number, change: Partial<(typeof days)[number]>) =>
    setDays((list) => list.map((d, n) => (n === i ? { ...d, ...change } : d)));

  useLayoutEffect(() => {
    navigation.setOptions({ title: trip ? "Host a trip" : "Host an experience" });
  }, [navigation, trip]);

  // A swipe or the back button must not throw away what was written.
  const started = Object.values(text).some(Boolean) || days.some((d) => d.title || d.description) || !!cover;
  usePreventRemove(started && !published, ({ data }) => {
    Alert.alert("Throw this away?", "What you wrote isn't saved.", [
      { text: "Keep writing", style: "cancel" },
      { text: "Throw away", style: "destructive", onPress: () => navigation.dispatch(data.action) },
    ]);
  });
  useEffect(() => {
    if (published) navigation.goBack();
  }, [published, navigation]);

  const pickCover = async () => {
    const uri = await pickPhoto([16, 10]);
    if (!uri) return;
    setUploading(true);
    const url = await uploadPhoto(uri, "experience");
    setUploading(false);
    if (url) setCover(url);
    else Alert.alert("The photo didn't upload", "Try another one, or publish without it.");
  };

  const plan = days.filter((d) => d.title.trim());
  const price = Number(text.price.replace(",", "."));

  /** The first thing still missing, in the order of the form. */
  const missing = () => {
    if (text.title.trim().length < MIN_TITLE) return "Give it a name of a few words.";
    if (text.description.trim().length < MIN_DESCRIPTION) return "Describe it in a sentence or two.";
    if (!category) return "Choose what it's about.";
    if (trip && !text.city.trim()) return "Say where you're going.";
    if (!trip && !venue) return "Choose the venue. Experiences happen at an approved one.";
    if (trip && end < start) return "The trip ends before it starts.";
    if (trip && plan.length === 0) return "Say what happens on the first day.";
    if (!(price > 0)) return "Set a price per person.";
    return null;
  };

  const publish = async () => {
    const problem = missing();
    if (problem) {
      haptics.error();
      Alert.alert("Almost there", problem);
      return;
    }
    setBusy(true);
    const { error } = await apiFetch<Listing>("/api/experiences", {
      method: "POST",
      body: JSON.stringify({
        kind,
        businessId: trip ? null : venue?.id,
        title: text.title.trim(),
        description: text.description.trim(),
        category,
        emoji: icon,
        city: trip ? text.city.trim() : venue?.city,
        date: toApiDate(start),
        endDate: trip ? toApiDate(end) : null,
        time: toApiTime(start),
        minSeats: min,
        maxSeats: max,
        price,
        itinerary: trip ? plan.map((d) => ({ title: d.title.trim(), description: d.description.trim() || null })) : [],
        included: trip ? included : [],
        joinPolicy,
        coverImage: cover,
      }),
    });
    setBusy(false);
    if (error) {
      haptics.error();
      Alert.alert("Couldn't publish", error);
      return;
    }
    haptics.success();
    Alert.alert(
      "It's live",
      joinPolicy === "approval" ? "You'll get an alert for each traveler who asks to join." : "Travelers can take a seat right now.",
    );
    setPublished(true);
  };

  return (
    <Page footer={<Button title="Publish" busy={busy} disabled={uploading} onPress={publish} style={{ flex: 1 }} />}>
      <Segments<Kind>
        options={[{ value: "trip", label: "Several days" }, { value: "experience", label: "A few hours" }]}
        value={kind}
        onChange={(next) => {
          setKind(next);
          setEmoji(null);
        }}
      />

      <Touch accessibilityLabel={cover ? "Change the photo" : "Add a photo"} disabled={uploading} onPress={pickCover} style={styles.cover}>
        <ListingCover listing={{ id: kind, emoji: icon, coverImage: cover }} style={StyleSheet.absoluteFill} size={64} />
        <View style={styles.coverAction}>
          {uploading ? <ActivityIndicator color="#16232E" /> : <Text style={styles.coverText}>{cover ? "Change photo" : "Add a photo"}</Text>}
        </View>
      </Touch>
      {cover ? null : (
        <ChipWrap>
          {EMOJIS[kind].map((e) => (
            <Touch
              key={e}
              accessibilityLabel={`Use ${e} as the picture`}
              accessibilityState={{ selected: e === icon }}
              onPress={() => {
                haptics.select();
                setEmoji(e);
              }}
              style={[styles.emoji, { backgroundColor: e === icon ? colors.accentSoft : colors.raised, borderColor: e === icon ? colors.accent : "transparent" }]}
            >
              <Text allowFontScaling={false} style={{ fontSize: 22 }}>{e}</Text>
            </Touch>
          ))}
        </ChipWrap>
      )}

      <Section title="What">
        <Field label="Name" placeholder={trip ? "Azores island hop" : "Old City pottery morning"} value={text.title} onChangeText={set("title")} />
        <Field
          label="Description"
          placeholder={trip ? "The pace, the mood, who it's for" : "What will people do, and what makes it yours?"}
          value={text.description}
          onChangeText={set("description")}
          multiline
        />
        <ChipWrap>
          {CATEGORIES.map((c) => (
            <Chip key={c.id} label={c.id} icon={c.icon} selected={category === c.id} onPress={() => setCategory(c.id)} />
          ))}
        </ChipWrap>
      </Section>

      <Section title="Where and when">
        {trip ? (
          <Field label="Destination" placeholder="São Miguel, Azores" value={text.city} onChangeText={set("city")} autoCapitalize="words" />
        ) : !venues ? (
          <ActivityIndicator color={colors.accent} />
        ) : venues.length === 0 ? (
          <>
            <Notice icon="venue" tone="warning">Experiences happen at an approved venue, and you don't have one yet. Trips don't need one.</Notice>
            <Row icon="venue" title="Register your venue" onPress={() => navigation.navigate("VenueForm")} />
          </>
        ) : (
          <ChipWrap>
            {venues.map((v) => (
              <Chip key={v.id} label={`${v.name}, ${v.city}`} selected={venue?.id === v.id} onPress={() => setVenueId(v.id)} />
            ))}
          </ChipWrap>
        )}
        <DateField
          label={trip ? "Starts" : "Day"}
          mode="date"
          value={start}
          minimumDate={new Date()}
          onChange={(d) => {
            const next = new Date(start);
            next.setFullYear(d.getFullYear(), d.getMonth(), d.getDate());
            // Moving the start keeps the length of the trip.
            setEnd(new Date(end.getTime() + (next.getTime() - start.getTime())));
            setStart(next);
          }}
        />
        {trip ? <DateField label="Ends" mode="date" value={end} minimumDate={start} onChange={setEnd} /> : null}
        <DateField
          label={trip ? "Meet at" : "Time"}
          mode="time"
          value={start}
          onChange={(t) => {
            const next = new Date(start);
            next.setHours(t.getHours(), t.getMinutes(), 0, 0);
            setStart(next);
          }}
        />
      </Section>

      {trip ? (
        <>
          <Section title="Day by day">
            {days.map((day, i) => (
              <View key={i} style={{ gap: 8 }}>
                <Field
                  label={`Day ${i + 1}`}
                  placeholder="Arrive, sunset at Sete Cidades"
                  value={day.title}
                  onChangeText={(title) => setDay(i, { title })}
                  maxLength={120}
                />
                {day.title.trim() ? (
                  <Field
                    label={`More about day ${i + 1} (optional)`}
                    value={day.description}
                    onChangeText={(description) => setDay(i, { description })}
                    maxLength={2000}
                    multiline
                    style={{ minHeight: 76 }}
                  />
                ) : null}
              </View>
            ))}
            <View style={{ flexDirection: "row", gap: 10 }}>
              {days.length > 1 ? (
                <Button title="Remove last" icon="trash" variant="quiet" onPress={() => setDays((d) => d.slice(0, -1))} style={{ flex: 1 }} />
              ) : null}
              {days.length < MAX_DAYS ? (
                <Button
                  title={`Day ${days.length + 1}`}
                  icon="add"
                  variant="quiet"
                  onPress={() => setDays((d) => [...d, { title: "", description: "" }])}
                  style={{ flex: 1 }}
                />
              ) : null}
            </View>
          </Section>
          <Section title="What the price covers">
            <ChipWrap>
              {INCLUDED.map((item) => (
                <Chip
                  key={item}
                  label={item}
                  selected={included.includes(item)}
                  onPress={() => setIncluded((list) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]))}
                />
              ))}
            </ChipWrap>
          </Section>
        </>
      ) : null}

      <Section title="The group">
        <Stepper label="Confirms from" value={min} min={2} max={max} onChange={setMin} />
        <Stepper label="Full at" value={max} min={min} max={MAX_GROUP} onChange={setMax} />
        <Field
          label={trip ? "Price per person for the whole trip, in €" : "Price per person, in €"}
          placeholder={trip ? "640" : "25"}
          value={text.price}
          onChangeText={(v) => set("price")(v.replace(/[^0-9.,]/g, ""))}
          keyboardType="decimal-pad"
          hint="Travelers pay you directly. FreeSolo takes nothing."
        />
      </Section>

      <Section title="Who gets in">
        <Segments<Policy>
          options={[{ value: "approval", label: "People I choose" }, { value: "instant", label: "Any member" }]}
          value={joinPolicy}
          onChange={setPolicy}
        />
        <T kind="small" tone="muted">
          {joinPolicy === "approval"
            ? "Travelers send a short intro and you pick the group."
            : "Any approved member can take a seat straight away."}
        </T>
      </Section>
    </Page>
  );
}

const styles = StyleSheet.create({
  cover: { height: 190, borderRadius: Radius.lg, borderCurve: "continuous", overflow: "hidden", justifyContent: "flex-end", alignItems: "center" },
  coverAction: { backgroundColor: "rgba(255,255,255,0.94)", borderRadius: Radius.full, paddingHorizontal: 16, paddingVertical: 8, marginBottom: 14 },
  coverText: { fontSize: 15, fontWeight: "600", color: "#16232E" },
  emoji: { width: 46, height: 46, borderRadius: 14, borderCurve: "continuous", borderWidth: 2, alignItems: "center", justifyContent: "center", overflow: "hidden" },
});
