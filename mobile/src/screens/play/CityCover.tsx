import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import React, { type ReactNode } from "react";
import { type StyleProp, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { type CitySummary, photoUrl } from "../../lib/play";

/** A city's real photo, darkened at the bottom so white words sit on it; its colours while it loads. */
export function CityCover({ city, style, children }: { city: CitySummary; style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  const uri = photoUrl(city.photo);
  return (
    <View style={[{ overflow: "hidden" }, style]}>
      <LinearGradient colors={city.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill}>
        {!uri ? (
          <View style={styles.emoji}>
            <Text allowFontScaling={false} style={{ fontSize: 56 }}>{city.emoji}</Text>
          </View>
        ) : null}
      </LinearGradient>
      {uri ? (
        <Image
          source={uri}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={250}
          accessibilityLabel={city.photo ? `${city.name}. Photo: ${city.photo.author}, ${city.photo.license}` : undefined}
        />
      ) : null}
      <LinearGradient colors={["rgba(0,0,0,0)", "rgba(10,18,26,0.78)"]} locations={[0.35, 1]} style={StyleSheet.absoluteFill} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  emoji: { flex: 1, alignItems: "center", justifyContent: "center" },
});
