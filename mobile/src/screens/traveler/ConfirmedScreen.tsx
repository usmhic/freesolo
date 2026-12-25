import React from "react";
import Celebration from "../../components/Celebration";
import { ListingRow } from "../../components/ListingCard";
import type { ScreenProps } from "../../navigation/types";

export default function ConfirmedScreen({ navigation, route }: ScreenProps<"Confirmed">) {
  const { listing, seats, status } = route.params;
  const requested = status === "requested";
  return (
    <Celebration
      icon={requested ? "hand" : "done"}
      title={requested ? "Request sent" : seats > 1 ? `${seats} seats are yours` : "You're in"}
      body={
        requested
          ? "The host will read your intro. You'll get an alert the moment they decide."
          : status === "confirmed"
            ? "The group is complete enough. It's happening."
            : "We'll tell you as soon as the group is big enough to confirm."
      }
      actions={[
        { title: "See my trips", onPress: () => navigation.popTo("Main", { screen: "Profile" }) },
        { title: "Keep exploring", onPress: () => navigation.popTo("Main", { screen: "Explore" }) },
      ]}
    >
      <ListingRow listing={listing} />
    </Celebration>
  );
}
