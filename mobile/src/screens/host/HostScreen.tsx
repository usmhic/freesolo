import { useNavigation } from "@react-navigation/native";
import React, { useCallback } from "react";
import { Text, View } from "react-native";
import { ListingRow } from "../../components/ListingCard";
import { Button, LoadFailed, Loading, Message, Notice, Page, Refresh, Row, Seats, Section, T } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { fetchData } from "../../lib/api";
import { groupStatus } from "../../lib/listing";
import type { HostedListing } from "../../lib/types";
import { useLoad, useReloadOnReturn } from "../../lib/use-load";
import { Brand } from "../../theme";

export default function HostScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const load = useCallback(() => fetchData<HostedListing[]>("/api/hosting/listings"), []);
  const { data, error, refreshing, refresh, reload } = useLoad(load);
  useReloadOnReturn(reload);

  if (!data) return error ? <LoadFailed error={error} onRetry={reload} /> : <Loading />;
  const approved = user?.status === "approved";
  // Whoever has people waiting comes first.
  const items = [...data].sort((a, b) => b.pendingRequests - a.pendingRequests);

  return (
    <Page refreshControl={<Refresh refreshing={refreshing} onRefresh={refresh} />}>
      {approved ? (
        <Section>
          <T tone="muted">Lead a small group for a few days, or open your venue for a few hours.</T>
          <Button title="Host a trip" icon="trip" onPress={() => navigation.navigate("CreateListing", { kind: "trip" })} />
          <Button
            title="Host an experience"
            icon="venue"
            variant="quiet"
            onPress={() => navigation.navigate("CreateListing", { kind: "experience" })}
          />
        </Section>
      ) : (
        <Notice icon="clock" tone="warning">Hosting opens as soon as your membership is approved.</Notice>
      )}

      {items.length === 0 ? (
        <Message icon="host" title="Nothing hosted yet" body="Your trips and experiences will be kept here, with everyone who asks to join." />
      ) : null}
      {items.map(({ listing, pendingRequests }) => (
        <ListingRow
          key={listing.id}
          listing={listing}
          onPress={() => navigation.navigate("HostRequests", { experienceId: listing.id, title: listing.title })}
        >
          <Seats filled={listing.filledSeats} total={listing.maxSeats} />
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <T kind="small" tone="muted" style={{ flex: 1 }}>
              {listing.filledSeats} of {listing.maxSeats} going · {listing.status === "active" ? groupStatus(listing).label : listing.status}
            </T>
            {pendingRequests > 0 ? (
              <Text
                style={{
                  backgroundColor: Brand.sunset, color: Brand.onSunset, fontSize: 13, fontWeight: "700",
                  borderRadius: 12, overflow: "hidden", paddingHorizontal: 10, paddingVertical: 4,
                }}
              >
                {pendingRequests} {pendingRequests === 1 ? "request" : "requests"}
              </Text>
            ) : null}
          </View>
        </ListingRow>
      ))}

      <Section>
        <Row icon="venue" title="Your venue" note="Register it, or see how it's doing" onPress={() => navigation.navigate("VenueDashboard")} />
      </Section>
    </Page>
  );
}
