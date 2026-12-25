import React, { useLayoutEffect, useState } from "react";
import { Alert } from "react-native";
import { ListingRow } from "../../components/ListingCard";
import { Button, Field, Notice, Page, Section, Stepper, T } from "../../components/ui";
import { apiFetch } from "../../lib/api";
import { haptics } from "../../lib/haptics";
import { isTrip, needsApproval } from "../../lib/listing";
import type { Booking } from "../../lib/types";
import type { ScreenProps } from "../../navigation/types";

const MIN_INTRO = 10;
const MAX_SEATS = 4;

export default function BookingScreen({ navigation, route }: ScreenProps<"Booking">) {
  const { listing } = route.params;
  const [seats, setSeats] = useState(1);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const trip = isTrip(listing);
  const vetted = needsApproval(listing);
  const left = listing.maxSeats - listing.filledSeats;
  const ready = !vetted || note.trim().length >= MIN_INTRO;

  useLayoutEffect(() => {
    navigation.setOptions({ title: vetted ? "Ask to join" : trip ? "Join this trip" : "Reserve" });
  }, [navigation, vetted, trip]);

  const book = async () => {
    setBusy(true);
    const { data, error } = await apiFetch<Booking>(`/api/experiences/${listing.id}/book`, {
      method: "POST",
      body: JSON.stringify({ seats, guestNote: note.trim() || null }),
    });
    setBusy(false);
    if (error || !data) {
      haptics.error();
      Alert.alert(vetted ? "Couldn't send your request" : "Couldn't book", error ?? undefined);
      return;
    }
    haptics.success();
    navigation.replace("Confirmed", { listing, seats, status: data.status });
  };

  return (
    <Page
      footer={
        <Button
          title={vetted ? "Send request" : trip ? "Join" : seats === 1 ? "Reserve my seat" : `Reserve ${seats} seats`}
          busy={busy}
          disabled={!ready}
          onPress={book}
          style={{ flex: 1 }}
        />
      }
    >
      <ListingRow listing={listing} />
      {/* A trip is joined one traveler at a time. */}
      {trip ? null : (
        <Section><Stepper label="Seats" value={seats} min={1} max={Math.max(1, Math.min(MAX_SEATS, left))} onChange={setSeats} /></Section>
      )}
      <Section>
        <Field
          label={vetted ? "Introduce yourself" : "A note for the host (optional)"}
          placeholder={vetted ? "Where you've been, and what you hope for from this one" : "Anything they should know"}
          value={note}
          onChangeText={setNote}
          multiline
          hint={vetted ? "The host reads this to choose the group." : undefined}
        />
      </Section>
      <Section title={`€${(listing.price * seats).toFixed(2)}`}>
        <T tone="muted">
          {trip ? "You settle this with the host directly." : "You pay this at the venue, on the day."} FreeSolo never takes payment.
        </T>
        <Notice icon="group">
          {vetted
            ? `Once the host says yes, your place confirms when ${listing.minSeats} travelers are in.`
            : `Your place confirms when ${listing.minSeats} travelers are in.`}
        </Notice>
      </Section>
    </Page>
  );
}
