import React, { useCallback, useLayoutEffect } from "react";
import { Alert, ScrollView, Share, StyleSheet, View } from "react-native";
import { ListingCover } from "../../components/ListingCover";
import { kindLabel } from "../../components/ListingCard";
import MapView, { Marker, Polyline } from "../../components/Map";
import {
  Avatar, Button, Fact, IconButton, LoadFailed, Loading, Notice, Page, Pill, Refresh, Row, Seats, Section, Stars, Stat, T, Touch,
} from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { apiFetch, fetchData, SITE_URL } from "../../lib/api";
import { haptics } from "../../lib/haptics";
import {
  formatDistance, formatDuration, groupStatus, isOpen, isTrip, type ItineraryDay, modeLabel, needsApproval, parseList, parseRoute,
  regionFor, whenLabel,
} from "../../lib/listing";
import type { Booking, Listing, Member, Review } from "../../lib/types";
import { useLoad, useReloadOnReturn } from "../../lib/use-load";
import type { ScreenProps } from "../../navigation/types";
import { Brand, Radius, Spacing } from "../../theme";

export default function ListingScreen({ navigation, route }: ScreenProps<"Listing">) {
  const { experienceId } = route.params;
  const { user } = useAuth();

  const load = useCallback(async () => {
    const [listing, reviews, members, bookings] = await Promise.all([
      fetchData<Listing>(`/api/experiences/${experienceId}`),
      apiFetch<Review[]>("/api/reviews", { params: { experienceId } }),
      // Approved members only; the others see why instead of a list.
      apiFetch<Member[]>(`/api/experiences/${experienceId}/members`),
      apiFetch<Booking[]>("/api/bookings", { params: { limit: "50" } }),
    ]);
    return {
      listing,
      reviews: reviews.data ?? [],
      members: members.data,
      booking: bookings.data?.find((b) => b.experience.id === experienceId && isOpen(b.status)) ?? null,
    };
  }, [experienceId]);
  const { data, error, refreshing, refresh, reload } = useLoad(load);
  useReloadOnReturn(reload);

  const listing = data?.listing;
  useLayoutEffect(() => {
    if (!listing) return;
    navigation.setOptions({
      title: kindLabel(listing),
      headerRight: () => (
        <IconButton
          icon="share"
          label="Share"
          onPress={() => void Share.share({ message: `${listing.title}\n${SITE_URL}/trips/${listing.id}` })}
        />
      ),
    });
  }, [navigation, listing]);

  if (!data || !listing) return error ? <LoadFailed error={error} onRetry={reload} /> : <Loading />;

  const { reviews, members, booking } = data;
  const trip = isTrip(listing);
  const vetted = needsApproval(listing);
  const status = groupStatus(listing);
  const full = listing.filledSeats >= listing.maxSeats;
  const isHost = user?.id === listing.host?.id;
  const inGroup = isHost || booking?.status === "pending" || booking?.status === "confirmed";
  const itinerary = parseList<ItineraryDay>(listing.itinerary);
  const included = parseList(listing.included);
  const path = parseRoute(listing.route);
  const line = path?.coordinates.map(([longitude, latitude]) => ({ latitude, longitude })) ?? [];
  const rating = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : null;
  const chat = () => navigation.navigate("GroupChat", { experienceId: listing.id, title: listing.title });

  const leave = () => {
    if (!booking) return;
    const asked = booking.status === "requested";
    Alert.alert(
      asked ? "Withdraw your request?" : "Give up your place?",
      asked ? "The host won't see it any more." : "Someone else can take it straight away.",
      [
        { text: "Keep it", style: "cancel" },
        {
          text: asked ? "Withdraw" : "Give it up",
          style: "destructive",
          onPress: async () => {
            const { error: failed } = await apiFetch(`/api/bookings/${booking.id}/cancel`, { method: "POST", body: "{}" });
            if (failed) {
              haptics.error();
              Alert.alert("That didn't work", failed);
            } else haptics.success();
            void reload();
          },
        },
      ],
    );
  };

  const action = isHost ? (
    <Button title="Manage your group" onPress={() => navigation.navigate("HostRequests", { experienceId: listing.id, title: listing.title })} style={{ flex: 1 }} />
  ) : inGroup ? (
    <Button title="Open group chat" icon="chat" onPress={chat} style={{ flex: 1 }} />
  ) : booking ? (
    <Button title="Waiting for the host" icon="clock" variant="quiet" disabled onPress={() => undefined} style={{ flex: 1 }} />
  ) : (
    <Button
      title={full ? "The group is full" : vetted ? "Ask to join" : trip ? "Join this trip" : "Reserve a seat"}
      disabled={full}
      onPress={() => navigation.navigate("Booking", { listing })}
      style={{ flex: 1 }}
    />
  );

  return (
    <Page
      refreshControl={<Refresh refreshing={refreshing} onRefresh={refresh} />}
      footer={
        <>
          <View>
            <T kind="heading">€{listing.price}</T>
            <T kind="small" tone="muted">per person</T>
          </View>
          {action}
        </>
      }
    >
      <ListingCover listing={listing} style={styles.cover} size={84} />

      <View style={{ gap: 10 }}>
        <T kind="title">{listing.title}</T>
        <View style={{ gap: 6 }}>
          <Fact icon="calendar">
            {whenLabel(listing)}{trip ? "" : ` · ${formatDuration(listing.durationMins * 60)}`}
          </Fact>
          <Fact icon="pin">{listing.business ? `${listing.business.name}, ${listing.city}` : listing.city}</Fact>
        </View>
        <Pill>{listing.category}</Pill>
      </View>

      {booking ? (
        <Section>
          <T kind="heading">
            {booking.status === "requested" ? "You asked to join" : booking.status === "confirmed" ? "You're going" : "Your seat is held"}
          </T>
          <T tone="muted">
            {booking.status === "requested"
              ? "The host is reading your intro. You'll get an alert when they decide."
              : booking.status === "confirmed"
                ? "The group is complete enough: it's happening."
                : `It confirms once ${listing.minSeats} travelers are in.`}
          </T>
          <Button variant="danger" title={booking.status === "requested" ? "Withdraw request" : "Give up my place"} onPress={leave} />
        </Section>
      ) : null}

      <Section>
        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
          <T kind="heading">{listing.filledSeats} of {listing.maxSeats} going</T>
          <T tone={status.low ? "danger" : "muted"} style={{ fontWeight: "600" }}>{status.label}</T>
        </View>
        <Seats filled={listing.filledSeats} total={listing.maxSeats} low={status.low} />
        {members === null ? (
          <T kind="small" tone="muted">Approved members can see who's going.</T>
        ) : members.length === 0 ? (
          <T kind="small" tone="muted">Nobody yet. Be the first to {vetted ? "ask" : "join"}.</T>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
            {members.map((m) => (
              <Touch
                key={m.id}
                accessibilityLabel={`${m.name ?? "Traveler"}, ${m.countriesVisited} countries`}
                onPress={() => navigation.navigate("UserProfile", { userId: m.id })}
                style={{ alignItems: "center", width: 64, gap: 4, borderRadius: Radius.sm }}
              >
                <Avatar name={m.name} image={m.image} size={52} />
                <T kind="small" numberOfLines={1}>{m.name?.split(" ")[0] ?? "Traveler"}</T>
              </Touch>
            ))}
          </ScrollView>
        )}
        {vetted ? <Notice icon="verified">The host reads each request and picks the group.</Notice> : null}
      </Section>

      <Section title={trip ? "About this trip" : "About this experience"}>
        <T>{listing.description}</T>
        {listing.host ? (
          <Touch onPress={() => navigation.navigate("UserProfile", { userId: listing.host!.id })} style={styles.host}>
            <Avatar name={listing.host.name} image={listing.host.image} size={44} />
            <View style={{ flex: 1 }}>
              <T kind="strong">{listing.host.name ?? "Local host"}</T>
              <T kind="small" tone="muted">Your host</T>
            </View>
            {rating !== null ? <Pill icon="starFull" tone="warning" style={{ alignSelf: "center" }}>{rating.toFixed(1)}</Pill> : null}
          </Touch>
        ) : null}
      </Section>

      {itinerary.length > 0 ? (
        <Section title="Day by day">
          {itinerary.map((day, i) => (
            <View key={i} style={{ flexDirection: "row", gap: 12 }}>
              <View style={styles.dot}><T kind="small" style={{ color: Brand.white, fontWeight: "700" }}>{i + 1}</T></View>
              <View style={{ flex: 1, gap: 2 }}>
                <T kind="strong" style={{ paddingTop: 3 }}>{day.title}</T>
                {day.description ? <T kind="small" tone="muted">{day.description}</T> : null}
              </View>
            </View>
          ))}
        </Section>
      ) : null}

      {included.length > 0 ? (
        <Section title="What the price covers">
          {included.map((item) => <Fact key={item} icon="check" tone="ink">{item}</Fact>)}
        </Section>
      ) : null}

      {path ? (
        <Section title="The route">
          <MapView style={styles.map} initialRegion={regionFor(line)}>
            <Polyline coordinates={line} strokeColor="#FFFFFF" strokeWidth={7} />
            <Polyline
              coordinates={line}
              strokeColor={Brand.sunset}
              strokeWidth={4}
              lineDashPattern={path.estimated ? [8, 8] : undefined}
            />
            {path.stops.map((s, i) => (
              <Marker key={`${s.name}-${i}`} coordinate={{ latitude: s.lat, longitude: s.lng }} title={`${i + 1}. ${s.name}`}>
                <View style={styles.dot}><T kind="small" style={{ color: Brand.white, fontWeight: "700" }}>{i + 1}</T></View>
              </Marker>
            ))}
          </MapView>
          <View style={{ flexDirection: "row" }}>
            <Stat label="Distance" value={formatDistance(path.distanceMeters)} />
            <Stat label="Moving" value={formatDuration(path.durationSeconds)} />
            <Stat label="By" value={modeLabel(path.profile)} />
          </View>
          {path.stops.map((s, i) => {
            const leg = path.legs[i];
            return (
              <View key={`${s.name}-${i}`} style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
                <View style={styles.dot}><T kind="small" style={{ color: Brand.white, fontWeight: "700" }}>{i + 1}</T></View>
                <View style={{ flex: 1 }}>
                  <T>{s.name}</T>
                  {leg ? (
                    <T kind="small" tone="muted">Then {formatDistance(leg.distanceMeters)}, {formatDuration(leg.durationSeconds)}</T>
                  ) : null}
                </View>
                {s.day ? <T kind="small" tone="muted">Day {s.day}</T> : null}
              </View>
            );
          })}
          {path.estimated ? <T kind="small" tone="muted">Distances are straight lines; the real way is longer.</T> : null}
        </Section>
      ) : null}

      {!path && listing.lat !== null && listing.lng !== null ? (
        <Section title="Where">
          <MapView
            style={styles.map}
            initialRegion={{ latitude: listing.lat, longitude: listing.lng, latitudeDelta: 0.01, longitudeDelta: 0.01 }}
            scrollEnabled={false}
          >
            <Marker coordinate={{ latitude: listing.lat, longitude: listing.lng }} title={listing.business?.name ?? listing.title} />
          </MapView>
          {listing.business ? <T kind="small" tone="muted">{listing.business.address}</T> : null}
        </Section>
      ) : null}

      {reviews.length > 0 ? (
        <Section title={reviews.length === 1 ? "1 review" : `${reviews.length} reviews`}>
          {reviews.slice(0, 3).map((r) => (
            <View key={r.id} style={{ gap: 6 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <Avatar name={r.author?.name} image={r.author?.image} size={32} />
                <T kind="strong" style={{ flex: 1 }}>{r.author?.name ?? "Traveler"}</T>
                <Stars rating={r.rating} />
              </View>
              <T tone="muted">{r.body}</T>
            </View>
          ))}
        </Section>
      ) : null}

      {isHost ? (
        <Section><Row icon="chat" title="Group chat" note="You and everyone with a place" onPress={chat} /></Section>
      ) : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  cover: { height: 230, borderRadius: Radius.lg, borderCurve: "continuous" },
  host: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 56, borderRadius: Radius.sm },
  dot: {
    width: 28, height: 28, borderRadius: 14, backgroundColor: Brand.navy, borderWidth: 2, borderColor: "rgba(255,255,255,0.85)",
    alignItems: "center", justifyContent: "center",
  },
  map: { height: 220, borderRadius: Radius.md, overflow: "hidden", marginVertical: Spacing.xs },
});
