import { useNavigation } from "@react-navigation/native";
import React, { useCallback, useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Switch, View } from "react-native";
import { Icon } from "../../components/Icon";
import { ListingRow } from "../../components/ListingCard";
import { Avatar, Button, LoadFailed, Loading, Message, Page, Pill, Refresh, Row, Section, Segments, Stat, T, Touch } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { apiFetch, fetchData, uploadPhoto } from "../../lib/api";
import { haptics } from "../../lib/haptics";
import { BOOKING_STATUS, isOpen } from "../../lib/listing";
import { pickPhoto } from "../../lib/photos";
import type { Booking } from "../../lib/types";
import { useLoad, useReloadOnReturn } from "../../lib/use-load";
import { Brand, useUi } from "../../theme";

type Tab = "next" | "past";

export default function ProfileScreen() {
  const navigation = useNavigation();
  const { user, logout, refreshUser } = useAuth();
  const { colors } = useUi();
  const [tab, setTab] = useState<Tab>("next");
  const [uploading, setUploading] = useState(false);
  const [emails, setEmails] = useState<boolean | null>(null);

  const load = useCallback(() => fetchData<Booking[]>("/api/bookings?limit=50"), []);
  const { data, error, refreshing, refresh, reload } = useLoad(load);
  useReloadOnReturn(reload);

  if (!user) return null;
  if (!data) return error ? <LoadFailed error={error} onRetry={reload} /> : <Loading />;

  const next = data.filter((b) => isOpen(b.status));
  const past = data.filter((b) => !isOpen(b.status));
  const shown = tab === "next" ? next : past;

  const changePhoto = async () => {
    const uri = await pickPhoto([1, 1]);
    if (!uri) return;
    setUploading(true);
    const image = await uploadPhoto(uri, "avatar");
    const { error: failed } = image
      ? await apiFetch("/api/users/me", { method: "PATCH", body: JSON.stringify({ image }) })
      : { error: "The photo didn't upload. Try again in a moment." };
    if (failed) Alert.alert("Couldn't change your photo", failed);
    else await refreshUser();
    setUploading(false);
  };

  const changeEmails = async (marketingOptIn: boolean) => {
    haptics.select();
    setEmails(marketingOptIn);
    const { error: failed } = await apiFetch("/api/users/me", { method: "PATCH", body: JSON.stringify({ marketingOptIn }) });
    if (failed) Alert.alert("Couldn't save that", failed);
    await refreshUser();
    setEmails(null);
  };

  const confirmSignOut = () =>
    Alert.alert("Sign out?", user.email, [
      { text: "Cancel", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: () => void logout() },
    ]);

  return (
    <Page
      refreshControl={
        <Refresh refreshing={refreshing} onRefresh={() => { void refreshUser(); void refresh(); }} />
      }
    >
      <Section>
        <View style={styles.me}>
          <Touch accessibilityLabel="Change your photo" onPress={changePhoto} disabled={uploading} style={styles.photo}>
            <Avatar name={user.name ?? user.email} image={user.image} size={76} />
            <View style={styles.camera}>
              {uploading ? <ActivityIndicator size="small" color={Brand.onSunset} /> : <Icon name="camera" size={15} color={Brand.onSunset} />}
            </View>
          </Touch>
          <View style={{ flex: 1, gap: 6 }}>
            <T kind="heading" numberOfLines={2}>{user.name ?? "Traveler"}</T>
            {user.status === "approved"
              ? <Pill icon="verified" tone="success">Verified member</Pill>
              : <Pill icon="clock" tone="warning">Being reviewed</Pill>}
          </View>
        </View>
        <View style={{ flexDirection: "row" }}>
          <Stat value={next.length} label="Coming up" />
          <Stat value={past.filter((b) => b.status === "completed").length} label="Done" />
          <Stat value={user.countriesVisited} label={user.countriesVisited === 1 ? "Country" : "Countries"} />
        </View>
      </Section>

      <Segments<Tab>
        options={[{ value: "next", label: "Coming up" }, { value: "past", label: "Past" }]}
        value={tab}
        onChange={setTab}
      />
      {shown.length === 0 ? (
        <Message
          icon="trip"
          title={tab === "next" ? "Nothing planned yet" : "Your story starts here"}
          body={tab === "next" ? "Find a trip and ask to join." : "Finished trips will be kept here."}
          action={tab === "next" ? { title: "Explore", onPress: () => navigation.navigate("Main", { screen: "Explore" }) } : undefined}
        />
      ) : null}
      {shown.map((b) => (
        <ListingRow key={b.id} listing={b.experience} onPress={() => navigation.navigate("Listing", { experienceId: b.experience.id })}>
          <View style={styles.foot}>
            <Pill tone={BOOKING_STATUS[b.status].tone}>{BOOKING_STATUS[b.status].label}</Pill>
            {b.status === "completed" && !b.hasReview ? (
              <Button title="Rate it" icon="star" variant="quiet" onPress={() => navigation.navigate("Rate", { booking: b })} style={{ minHeight: 44 }} />
            ) : null}
          </View>
        </ListingRow>
      ))}

      <Section style={{ gap: 4 }}>
        <Row icon="person" title="How others see you" onPress={() => navigation.navigate("UserProfile", { userId: user.id })} />
        <View style={styles.setting}>
          <Icon name="megaphone" size={22} color={colors.accent} />
          <View style={{ flex: 1 }}>
            <T>News by email</T>
            <T kind="small" tone="muted">New places and tips, now and then</T>
          </View>
          <Switch
            accessibilityLabel="News by email"
            value={emails ?? user.marketingOptIn}
            onValueChange={changeEmails}
            trackColor={{ true: Brand.sunset }}
          />
        </View>
        <Row icon="signOut" title="Sign out" note={user.email} onPress={confirmSignOut} />
      </Section>
    </Page>
  );
}

const styles = StyleSheet.create({
  me: { flexDirection: "row", alignItems: "center", gap: 16 },
  photo: { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center" },
  camera: {
    position: "absolute", right: 0, bottom: 0, width: 28, height: 28, borderRadius: 14,
    alignItems: "center", justifyContent: "center", backgroundColor: Brand.sunset,
  },
  foot: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  setting: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 60 },
});
