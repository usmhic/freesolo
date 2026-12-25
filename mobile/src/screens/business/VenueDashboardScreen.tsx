import React, { useCallback, useLayoutEffect } from "react";
import { View } from "react-native";
import { ListingRow } from "../../components/ListingCard";
import { LoadFailed, Loading, Message, Page, Pill, Refresh, Seats, Section, Stat, T } from "../../components/ui";
import { fetchData } from "../../lib/api";
import type { Venue, VenueDashboard } from "../../lib/types";
import { useLoad, useReloadOnReturn } from "../../lib/use-load";
import type { ScreenProps } from "../../navigation/types";

export default function VenueDashboardScreen({ navigation }: ScreenProps<"VenueDashboard">) {
  const load = useCallback(async () => {
    const venue = (await fetchData<Venue[]>("/api/businesses/mine"))[0] ?? null;
    const dashboard = venue?.status === "approved" ? await fetchData<VenueDashboard>(`/api/businesses/${venue.id}/dashboard`) : null;
    return { venue, dashboard };
  }, []);
  const { data, error, refreshing, refresh, reload } = useLoad(load);
  useReloadOnReturn(reload);

  const name = data?.venue?.name;
  useLayoutEffect(() => {
    if (name) navigation.setOptions({ title: name });
  }, [navigation, name]);

  if (!data) return error ? <LoadFailed error={error} onRetry={reload} /> : <Loading />;
  const { venue, dashboard } = data;
  const refreshControl = <Refresh refreshing={refreshing} onRefresh={refresh} />;

  if (!venue)
    return (
      <Page refreshControl={refreshControl} contentContainerStyle={{ flexGrow: 1 }}>
        <Message
          icon="venue"
          title="Open your doors"
          body="Register your venue to host small groups of travelers for a few hours."
          action={{ title: "Register your venue", onPress: () => navigation.navigate("VenueForm") }}
        />
      </Page>
    );
  if (!dashboard)
    return (
      <Page refreshControl={refreshControl} contentContainerStyle={{ flexGrow: 1 }}>
        <Message
          icon="clock"
          title={venue.status === "pending" ? "We're looking at it" : "Not open on FreeSolo"}
          body={venue.status === "pending"
            ? "You'll get an alert as soon as your venue is approved, usually within 3 working days."
            : "This venue isn't approved right now. Write to us if you think that's wrong."}
        />
      </Page>
    );

  const { stats, upcoming } = dashboard;
  return (
    <Page refreshControl={refreshControl}>
      <Section>
        <View style={{ flexDirection: "row" }}>
          <Stat value={`€${Math.round(stats.revenue)}`} label="This month" />
          <Stat value={stats.liveExperiences} label="Live" />
          <Stat value={stats.travelers} label="Travelers" />
        </View>
        <T kind="small" tone="muted">Travelers pay you directly, however you normally take payment.</T>
      </Section>
      {upcoming.length === 0 ? (
        <Message
          icon="calendar"
          title="Nothing coming up"
          action={{ title: "Host an experience", onPress: () => navigation.navigate("CreateListing", { kind: "experience" }) }}
        />
      ) : null}
      {upcoming.map((e) => (
        <ListingRow
          key={e.id}
          listing={{ ...e, kind: "experience", endDate: null, city: venue.city, coverImage: null }}
          onPress={() => navigation.navigate("HostRequests", { experienceId: e.id, title: e.title })}
        >
          <Seats filled={e.filled} total={e.total} />
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <T kind="small" tone="muted">{e.filled} of {e.total} going</T>
            <Pill tone={e.status === "confirmed" ? "success" : "warning"}>{e.status === "confirmed" ? "Confirmed" : "Filling up"}</Pill>
          </View>
        </ListingRow>
      ))}
    </Page>
  );
}
