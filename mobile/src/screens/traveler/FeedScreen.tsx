import { useNavigation } from "@react-navigation/native";
import React, { useCallback, useLayoutEffect, useMemo, useState } from "react";
import { FlatList, View } from "react-native";
import { Icon } from "../../components/Icon";
import { ListingCard } from "../../components/ListingCard";
import { Chip, ChipRow, IconButton, LoadFailed, Loading, Message, Refresh, Segments, T, Touch } from "../../components/ui";
import { fetchData } from "../../lib/api";
import { TOPICS, type Topic } from "../../lib/listing";
import type { Listing } from "../../lib/types";
import { useLoad, useReloadOnReturn } from "../../lib/use-load";
import { Spacing, useUi } from "../../theme";

const KINDS = [
  { value: "all", label: "All" },
  { value: "trip", label: "Trips" },
  { value: "experience", label: "Experiences" },
] as const;
type Kind = (typeof KINDS)[number]["value"];

export default function FeedScreen({ route, navigation: header }: any) {
  const city: string | undefined = route.params?.city;
  const navigation = useNavigation();
  const { colors } = useUi();
  const [kind, setKind] = useState<Kind>("all");
  const [topic, setTopic] = useState<Topic | null>(null);
  const [search, setSearch] = useState("");

  const load = useCallback(() => {
    const query = new URLSearchParams({ limit: "50" });
    if (city) query.set("city", city);
    if (topic) query.set("category", topic);
    if (kind !== "all") query.set("kind", kind);
    return fetchData<Listing[]>(`/api/experiences?${query}`);
  }, [city, topic, kind]);
  const { data, error, loading, refreshing, refresh, reload } = useLoad(load);
  useReloadOnReturn(reload);

  useLayoutEffect(() => {
    header.setOptions({
      headerSearchBarOptions: {
        placeholder: "Title, place or host",
        hideWhenScrolling: false,
        autoCapitalize: "none",
        tintColor: colors.accent,
        textColor: colors.ink,
        hintTextColor: colors.muted,
        headerIconColor: colors.accent,
        onChangeText: (e: { nativeEvent: { text: string } }) => setSearch(e.nativeEvent.text),
        onCancelButtonPress: () => setSearch(""),
        onClose: () => setSearch(""),
      },
      headerLeft: () => <IconButton icon="map" label="Map" onPress={() => navigation.navigate("ExploreMap")} />,
      headerRight: () => (
        <Touch
          accessibilityLabel={`City: ${city ?? "anywhere"}. Change`}
          hitSlop={8}
          onPress={() => navigation.navigate("City", { city })}
          style={{ flexDirection: "row", alignItems: "center", gap: 4, minHeight: 36, paddingHorizontal: 8, borderRadius: 18 }}
        >
          <Icon name="pin" size={18} color={colors.accent} />
          <T tone="accent" numberOfLines={1} style={{ fontWeight: "600", maxWidth: 140 }}>{city ?? "Anywhere"}</T>
        </Touch>
      ),
    });
  }, [header, navigation, city, colors]);

  const shown = useMemo(() => {
    const words = search.trim().toLowerCase();
    if (!words) return data ?? [];
    return (data ?? []).filter((l) => `${l.title} ${l.city} ${l.host?.name ?? ""}`.toLowerCase().includes(words));
  }, [data, search]);

  if (!data) return error ? <LoadFailed error={error} onRetry={reload} /> : <Loading />;

  const filtered = !!(topic || search.trim() || kind !== "all" || city);
  return (
    <FlatList
      data={shown}
      keyExtractor={(l) => l.id}
      contentInsetAdjustmentBehavior="automatic"
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      refreshControl={<Refresh refreshing={refreshing} onRefresh={refresh} />}
      contentContainerStyle={{ padding: Spacing.md, gap: Spacing.md, flexGrow: 1 }}
      ListHeaderComponent={
        <View style={{ gap: 12 }}>
          <Segments options={KINDS} value={kind} onChange={setKind} />
          <ChipRow>
            {TOPICS.map((t) => (
              <Chip
                key={t.id}
                label={t.id}
                icon={t.icon}
                selected={topic === t.id}
                onPress={() => setTopic(topic === t.id ? null : t.id)}
              />
            ))}
          </ChipRow>
        </View>
      }
      ListEmptyComponent={
        loading ? <Loading /> : (
          <Message
            icon="search"
            title={filtered ? "Nothing matches yet" : "Nothing planned yet"}
            body={city ? `Nobody is hosting this in ${city} right now.` : "New trips and experiences appear here as hosts publish them."}
            action={city
              ? { title: "Look anywhere", onPress: () => header.setParams({ city: undefined }) }
              : { title: "Host the first one", onPress: () => navigation.navigate("CreateListing", { kind: "trip" }) }}
          />
        )
      }
      renderItem={({ item }) => (
        <ListingCard listing={item} onPress={() => navigation.navigate("Listing", { experienceId: item.id })} />
      )}
      style={{ opacity: loading && shown.length > 0 ? 0.6 : 1 }}
    />
  );
}
