import React, { type ReactNode, useCallback, useLayoutEffect, useState } from "react";
import { Alert, View } from "react-native";
import { Avatar, Button, IconButton, LoadFailed, Loading, Notice, Page, Pill, Refresh, Row, Section, T, Touch } from "../../components/ui";
import { apiFetch, fetchData } from "../../lib/api";
import { haptics } from "../../lib/haptics";
import { BOOKING_STATUS } from "../../lib/listing";
import type { JoinRequest } from "../../lib/types";
import { useLoad, useReloadOnReturn } from "../../lib/use-load";
import type { ScreenProps } from "../../navigation/types";

function Traveler({ request, onOpen, children }: { request: JoinRequest; onOpen: () => void; children?: ReactNode }) {
  const { traveler, message, status, seats } = request;
  const countries = traveler.countriesVisited === 1 ? "1 country" : `${traveler.countriesVisited} countries`;
  return (
    <Section>
      <Touch onPress={onOpen} style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 48, borderRadius: 10 }}>
        <Avatar name={traveler.name} image={traveler.image} size={48} />
        <View style={{ flex: 1 }}>
          <T kind="strong">{traveler.name ?? "FreeSolo member"}</T>
          <T kind="small" tone="muted">
            {countries} · since {new Date(traveler.memberSince).getFullYear()}{seats > 1 ? ` · ${seats} seats` : ""}
          </T>
        </View>
        {status !== "requested" ? <Pill tone={BOOKING_STATUS[status].tone} style={{ alignSelf: "center" }}>{BOOKING_STATUS[status].label}</Pill> : null}
      </Touch>
      {message ? <T>“{message}”</T> : traveler.bio ? <T tone="muted">{traveler.bio}</T> : null}
      {children}
    </Section>
  );
}

export default function HostRequestsScreen({ navigation, route }: ScreenProps<"HostRequests">) {
  const { experienceId, title } = route.params;
  const [busy, setBusy] = useState<string | null>(null);
  const load = useCallback(() => fetchData<JoinRequest[]>(`/api/hosting/listings/${experienceId}/requests`), [experienceId]);
  const { data, error, refreshing, refresh, reload } = useLoad(load);
  useReloadOnReturn(reload);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: title ?? "Your group",
      headerRight: () => (
        <IconButton icon="chat" label="Group chat" onPress={() => navigation.navigate("GroupChat", { experienceId, title })} />
      ),
    });
  }, [navigation, experienceId, title]);

  if (!data) return error ? <LoadFailed error={error} onRetry={reload} /> : <Loading />;

  const decide = async (request: JoinRequest, action: "approve" | "decline") => {
    setBusy(request.id);
    const { error: failed } = await apiFetch(`/api/hosting/requests/${request.id}/${action}`, { method: "POST", body: "{}" });
    if (failed) {
      haptics.error();
      Alert.alert("That didn't work", failed);
    } else haptics.success();
    await reload();
    setBusy(null);
  };

  const decline = (request: JoinRequest) =>
    Alert.alert("Decline this request?", `${request.traveler.name ?? "This traveler"} will be told the group was filled another way.`, [
      { text: "Cancel", style: "cancel" },
      { text: "Decline", style: "destructive", onPress: () => void decide(request, "decline") },
    ]);

  const waiting = data.filter((r) => r.status === "requested");
  const group = data.filter((r) => r.status !== "requested");
  const open = (r: JoinRequest) => () => navigation.navigate("UserProfile", { userId: r.traveler.id });

  return (
    <Page refreshControl={<Refresh refreshing={refreshing} onRefresh={refresh} />}>
      <T kind="heading">{waiting.length > 0 ? `${waiting.length} asking to join` : "Nobody is waiting"}</T>
      {waiting.length === 0 ? <Notice icon="bell">You'll get an alert when someone asks.</Notice> : null}
      {waiting.map((r) => (
        <Traveler key={r.id} request={r} onOpen={open(r)}>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Button title="Decline" variant="quiet" disabled={busy === r.id} onPress={() => decline(r)} style={{ flex: 1 }} />
            <Button title="Welcome" icon="check" busy={busy === r.id} onPress={() => void decide(r, "approve")} style={{ flex: 1 }} />
          </View>
        </Traveler>
      ))}
      <T kind="heading" style={{ marginTop: 8 }}>{group.length > 0 ? `${group.length} in the group` : "The group is empty"}</T>
      {group.map((r) => <Traveler key={r.id} request={r} onOpen={open(r)} />)}
      <Section>
        <Row icon="trip" title="See the page travelers see" onPress={() => navigation.navigate("Listing", { experienceId })} />
      </Section>
    </Page>
  );
}
