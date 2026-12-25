import React, { useCallback, useMemo, useState } from "react";
import { ActivityIndicator } from "react-native";
import { Icon } from "../../components/Icon";
import { Button, Field, Page, Row, Section, T } from "../../components/ui";
import { fetchData } from "../../lib/api";
import { haptics } from "../../lib/haptics";
import type { Listing } from "../../lib/types";
import { useLoad } from "../../lib/use-load";
import type { ScreenProps } from "../../navigation/types";
import { useUi } from "../../theme";

/** A sheet with the cities people host in right now, most active first. */
export default function CityScreen({ navigation, route }: ScreenProps<"City">) {
  const current = route.params?.city;
  const { colors } = useUi();
  const [text, setText] = useState("");
  const { data } = useLoad(useCallback(() => fetchData<Listing[]>("/api/experiences?limit=50"), []));

  const cities = useMemo(() => {
    const count = new Map<string, number>();
    for (const l of data ?? []) count.set(l.city, (count.get(l.city) ?? 0) + 1);
    const typed = text.trim().toLowerCase();
    return [...count].filter(([city]) => city.toLowerCase().includes(typed)).sort((a, b) => b[1] - a[1]);
  }, [data, text]);

  const choose = (city: string | undefined) => {
    haptics.select();
    navigation.popTo("Main", { screen: "Explore", params: { screen: "Feed", params: { city } } });
  };

  const tick = <Icon name="check" size={18} color={colors.accent} />;
  return (
    <Page>
      <Field
        label="City or region"
        placeholder="Lisbon, Tokyo, Istanbul…"
        value={text}
        onChangeText={setText}
        autoCapitalize="words"
        autoCorrect={false}
        returnKeyType="search"
        onSubmitEditing={() => text.trim() && choose(text.trim())}
      />
      {text.trim() ? <Button title={`Look in ${text.trim()}`} icon="search" onPress={() => choose(text.trim())} /> : null}
      <Section title={text.trim() ? undefined : "Happening now"} style={{ gap: 4 }}>
        {text.trim() ? null : (
          <Row icon="trip" title="Anywhere" trailing={current ? null : tick} onPress={() => choose(undefined)} />
        )}
        {cities.map(([city, n]) => (
          <Row
            key={city}
            icon="pin"
            title={city}
            note={`${n} ${n === 1 ? "listing" : "listings"}`}
            trailing={city === current ? tick : null}
            onPress={() => choose(city)}
          />
        ))}
        {!data ? <ActivityIndicator color={colors.accent} /> : null}
        {data && text.trim() && cities.length === 0 ? <T tone="muted">Nobody is hosting there yet.</T> : null}
      </Section>
    </Page>
  );
}
