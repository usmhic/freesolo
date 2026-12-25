import { useNavigation } from "@react-navigation/native";
import * as Location from "expo-location";
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Alert, Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import { ListingRow } from "../../components/ListingCard";
import MapView, { Marker } from "../../components/Map";
import { Chip, IconButton, LoadFailed, T } from "../../components/ui";
import { fetchData } from "../../lib/api";
import { haptics } from "../../lib/haptics";
import { regionFor, TOPICS, type Topic } from "../../lib/listing";
import type { Listing } from "../../lib/types";
import { useLoad } from "../../lib/use-load";
import { Brand, Radius, Spacing, useUi } from "../../theme";

const WORLD = { latitude: 30, longitude: 5, latitudeDelta: 70, longitudeDelta: 70 };

/** Everything with a place, on the phone's own map. Location is asked for only when the user wants it. */
export default function MapScreen({ navigation: header }: any) {
  const navigation = useNavigation();
  const { colors } = useUi();
  const map = useRef<any>(null);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [selected, setSelected] = useState<Listing | null>(null);
  const [located, setLocated] = useState(false);

  const load = useCallback(
    () => fetchData<Listing[]>(`/api/experiences?limit=50${topic ? `&category=${topic}` : ""}`),
    [topic],
  );
  const { data, error, loading, reload } = useLoad(load);
  const places = useMemo(() => (data ?? []).filter((l) => l.lat !== null && l.lng !== null), [data]);

  // Show every pin, so the map never opens on an empty city.
  useEffect(() => {
    setSelected(null);
    if (places.length > 0)
      map.current?.animateToRegion(regionFor(places.map((l) => ({ latitude: l.lat!, longitude: l.lng! }))));
  }, [places]);

  const locate = useCallback(async () => {
    const { granted, canAskAgain } = await Location.requestForegroundPermissionsAsync();
    if (!granted) {
      if (!canAskAgain)
        Alert.alert("Location is off", "Allow it in Settings to see what's around you.", [
          { text: "Not now", style: "cancel" },
          { text: "Open Settings", onPress: () => void Linking.openSettings() },
        ]);
      return;
    }
    setLocated(true);
    try {
      const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      map.current?.animateToRegion({
        latitude: coords.latitude, longitude: coords.longitude, latitudeDelta: 0.1, longitudeDelta: 0.1,
      });
    } catch {
      Alert.alert("Couldn't find you", "Your phone didn't get a position. Try again in a moment.");
    }
  }, []);

  useLayoutEffect(() => {
    header.setOptions({
      headerRight: () => <IconButton icon="locate" label="Show what's around me" onPress={() => void locate()} />,
    });
  }, [header, locate]);

  if (error && !data) return <LoadFailed error={error} onRetry={reload} />;

  return (
    <View style={{ flex: 1 }}>
      <MapView
        ref={map}
        style={StyleSheet.absoluteFill}
        initialRegion={WORLD}
        showsUserLocation={located}
        showsMyLocationButton={false}
        onPress={() => setSelected(null)}
      >
        {places.map((l) => {
          const on = selected?.id === l.id;
          return (
            <Marker
              key={`${l.id}-${on}`}
              coordinate={{ latitude: l.lat, longitude: l.lng }}
              accessibilityLabel={`${l.title}, €${l.price}`}
              onPress={(e: any) => {
                e.stopPropagation?.();
                haptics.select();
                setSelected(l);
              }}
            >
              <View style={[styles.pin, { backgroundColor: on ? Brand.sunset : colors.surface, borderColor: on ? Brand.sunset : colors.line }]}>
                {l.emoji ? <Text style={{ fontSize: 15 }}>{l.emoji}</Text> : null}
                <Text style={{ fontSize: 14, fontWeight: "700", color: on ? Brand.onSunset : colors.ink }}>€{l.price}</Text>
              </View>
            </Marker>
          );
        })}
      </MapView>

      <View pointerEvents="box-none">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: Spacing.sm, padding: 12 }}
          style={{ flexGrow: 0 }}
        >
          {TOPICS.map((t) => (
            <Chip
              key={t.id}
              label={t.id}
              icon={t.icon}
              selected={topic === t.id}
              onPress={() => setTopic(topic === t.id ? null : t.id)}
            />
          ))}
        </ScrollView>
        {loading ? (
          <View style={[styles.status, { backgroundColor: colors.surface }]}><ActivityIndicator color={colors.accent} /></View>
        ) : places.length === 0 ? (
          <View style={[styles.status, { backgroundColor: colors.surface }]}><T kind="small">Nothing on the map for this yet</T></View>
        ) : null}
      </View>

      {selected ? (
        <View style={styles.preview}>
          <ListingRow
            listing={selected}
            trailing={<T kind="strong">€{selected.price}</T>}
            onPress={() => navigation.navigate("Listing", { experienceId: selected.id })}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pin: {
    flexDirection: "row", alignItems: "center", gap: 4, borderWidth: 1, borderRadius: Radius.full,
    paddingHorizontal: 10, paddingVertical: 6,
  },
  status: { alignSelf: "center", borderRadius: Radius.full, paddingHorizontal: 14, paddingVertical: 8 },
  preview: { position: "absolute", left: Spacing.md, right: Spacing.md, bottom: Spacing.md },
});
