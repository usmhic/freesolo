import React, { useLayoutEffect, useState } from "react";
import { Alert } from "react-native";
import { Button, Chip, ChipWrap, Field, Page, Section, T } from "../../components/ui";
import { apiFetch } from "../../lib/api";
import { haptics } from "../../lib/haptics";
import type { ScreenProps } from "../../navigation/types";

const TYPES = ["Museum", "Restaurant", "Gallery", "Studio", "Bar & Music", "Outdoor", "Workshop", "Café", "Market", "Other"];

export default function VenueFormScreen({ navigation }: ScreenProps<"VenueForm">) {
  const [type, setType] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", address: "", city: "", description: "", mapsLink: "", instagram: "" });
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));
  const ready = !!(form.name.trim() && form.address.trim() && form.city.trim() && type);

  useLayoutEffect(() => {
    navigation.setOptions({ title: "Register your venue" });
  }, [navigation]);

  const submit = async () => {
    setBusy(true);
    const { error } = await apiFetch("/api/businesses", { method: "POST", body: JSON.stringify({ ...form, type }) });
    setBusy(false);
    if (error) {
      haptics.error();
      Alert.alert("Couldn't send it", error);
      return;
    }
    haptics.success();
    Alert.alert("Sent for review", "We look at every venue ourselves. You'll get an alert within 3 working days.");
    navigation.goBack();
  };

  return (
    <Page footer={<Button title="Send for review" busy={busy} disabled={!ready} onPress={submit} style={{ flex: 1 }} />}>
      <Section title="The place">
        <Field label="Name" placeholder="The Old Print House" value={form.name} onChangeText={set("name")} autoCapitalize="words" />
        <Field label="Address" placeholder="Street and number" value={form.address} onChangeText={set("address")} autoComplete="street-address" />
        <Field label="City" placeholder="Lisbon" value={form.city} onChangeText={set("city")} autoCapitalize="words" />
        <ChipWrap>
          {TYPES.map((t) => <Chip key={t} label={t} selected={type === t} onPress={() => setType(t)} />)}
        </ChipWrap>
      </Section>
      <Section title="Help people trust it">
        <T kind="small" tone="muted">All optional. One link already helps us approve you faster.</T>
        <Field label="What makes it special" value={form.description} onChangeText={set("description")} multiline />
        <Field
          label="Google Maps link"
          placeholder="https://maps.google.com/…"
          value={form.mapsLink}
          onChangeText={set("mapsLink")}
          keyboardType="url"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <Field label="Instagram" placeholder="@yourvenue" value={form.instagram} onChangeText={set("instagram")} autoCapitalize="none" autoCorrect={false} />
      </Section>
    </Page>
  );
}
