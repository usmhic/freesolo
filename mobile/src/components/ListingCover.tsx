import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import React, { type ReactNode } from "react";
import { type StyleProp, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { Brand } from "../theme";
import { Icon } from "./Icon";

// Same palette as web/lib/listings.ts `COVERS`, so a listing without a
// photo gets the same cover on the site and in the app.
const COVERS: [string, string][] = [
  ["#233846", "#2F6F8F"],
  ["#233846", "#FF6D1D"],
  ["#1F3A33", "#3F7A5A"],
  ["#3A2418", "#F08A4B"],
  ["#1E2D44", "#5B7FBF"],
  ["#2B2F3A", "#C98B5A"],
];

function coverColors(id: string): [string, string] {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return COVERS[h % COVERS.length];
}

/** The host's photo when there is one; otherwise a gradient with the listing's emoji. */
export function ListingCover({
  listing,
  style,
  size = 44,
  children,
}: {
  listing: { id: string; emoji?: string | null; coverImage?: string | null };
  style?: StyleProp<ViewStyle>;
  /** Size of the emoji shown when there is no photo. */
  size?: number;
  children?: ReactNode;
}) {
  return (
    <View style={[{ overflow: "hidden" }, style]}>
      {listing.coverImage ? (
        <Image source={listing.coverImage} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
      ) : (
        <LinearGradient
          colors={coverColors(listing.id)}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, { alignItems: "center", justifyContent: "center" }]}
        >
          {listing.emoji ? (
            <Text allowFontScaling={false} accessible={false} style={{ fontSize: size }}>{listing.emoji}</Text>
          ) : (
            <Icon name="trip" size={size} color={Brand.white} />
          )}
        </LinearGradient>
      )}
      {children}
    </View>
  );
}
