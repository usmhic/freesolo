import React, { type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { groupStatus, isTrip, needsApproval, tripDays, whenLabel } from "../lib/listing";
import type { Listing } from "../lib/types";
import { Radius, Spacing, useUi } from "../theme";
import { ListingCover } from "./ListingCover";
import { Avatar, Fact, Seats, T, Touch } from "./ui";

export function kindLabel(l: Pick<Listing, "kind" | "date" | "endDate">) {
  if (!isTrip(l)) return "Experience";
  const days = tripDays(l);
  return days ? `${days}-day trip` : "Trip";
}

/** A listing in the feed: photo, what, when, who and how full. */
export function ListingCard({ listing, onPress }: { listing: Listing; onPress: () => void }) {
  const { colors } = useUi();
  const status = groupStatus(listing);
  return (
    <Touch onPress={onPress} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
      <ListingCover listing={listing} style={styles.cover} size={56}>
        <View style={styles.pills}>
          <Text style={[styles.pill, styles.dark]}>{kindLabel(listing)}</Text>
          <Text style={[styles.pill, styles.light]}>€{listing.price}</Text>
        </View>
      </ListingCover>
      <View style={{ padding: Spacing.md, gap: 10 }}>
        <T kind="heading" numberOfLines={2}>{listing.title}</T>
        <View style={styles.facts}>
          <Fact icon="calendar">{whenLabel(listing)}</Fact>
          <Fact icon="pin">{listing.city}</Fact>
        </View>
        <Seats filled={listing.filledSeats} total={listing.maxSeats} low={status.low} />
        <View style={styles.foot}>
          <Avatar name={listing.host?.name} image={listing.host?.image} size={24} />
          <T kind="small" tone="muted" numberOfLines={1} style={{ flex: 1 }}>
            {listing.host?.name ?? "Local host"}{needsApproval(listing) ? " picks the group" : ""}
          </T>
          <T kind="small" tone={status.low ? "danger" : "muted"} style={{ fontWeight: "600" }}>{status.label}</T>
        </View>
      </View>
    </Touch>
  );
}

/** The same listing on one line: bookings, hosted listings, the map's preview. */
export function ListingRow({
  listing,
  trailing,
  children,
  onPress,
}: {
  listing: Pick<Listing, "id" | "kind" | "title" | "date" | "endDate" | "time" | "city" | "coverImage"> & { emoji?: string | null };
  trailing?: ReactNode;
  children?: ReactNode;
  onPress?: () => void;
}) {
  const { colors } = useUi();
  const content = (
    <>
      <View style={styles.row}>
        <ListingCover listing={listing} style={styles.thumb} size={26} />
        <View style={{ flex: 1, gap: 2 }}>
          <T kind="strong" numberOfLines={2}>{listing.title}</T>
          <T kind="small" tone="muted">{whenLabel(listing)} · {listing.city}</T>
        </View>
        {trailing}
      </View>
      {children}
    </>
  );
  const style = [styles.card, styles.compact, { backgroundColor: colors.surface, borderColor: colors.line }];
  return onPress ? <Touch onPress={onPress} style={style}>{content}</Touch> : <View style={style}>{content}</View>;
}

const styles = StyleSheet.create({
  card: { borderRadius: Radius.lg, borderCurve: "continuous", borderWidth: StyleSheet.hairlineWidth, overflow: "hidden" },
  compact: { padding: 12, gap: 12 },
  cover: { height: 190 },
  pills: { flexDirection: "row", justifyContent: "space-between", padding: 12 },
  pill: { fontSize: 14, fontWeight: "600", borderRadius: 13, paddingHorizontal: 11, paddingVertical: 4, overflow: "hidden" },
  dark: { color: "#FFFFFF", backgroundColor: "rgba(14,23,32,0.72)" },
  light: { color: "#16232E", backgroundColor: "rgba(255,255,255,0.94)" },
  facts: { flexDirection: "row", flexWrap: "wrap", columnGap: 16, rowGap: 4 },
  foot: { flexDirection: "row", alignItems: "center", gap: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  thumb: { width: 60, height: 60, borderRadius: Radius.md, borderCurve: "continuous" },
});
