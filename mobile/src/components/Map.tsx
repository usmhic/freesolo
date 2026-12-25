import React from "react";
import { View } from "react-native";
import { useUi } from "../theme";
import { Message } from "./ui";

/**
 * Expo Go-safe wrapper around react-native-maps.
 *
 * react-native-maps is a native module that Expo Go does not bundle, so a
 * plain `import ... from "react-native-maps"` throws while the module graph is
 * still loading. Both map screens are imported eagerly by AppNavigator, which
 * means that throw happens during startup and closes the app before anything
 * renders. Resolving it defensively keeps Expo Go usable — the maps themselves
 * still need a development build.
 */
let Maps: any = null;
try {
  Maps = require("react-native-maps");
} catch {
  Maps = null;
}

const NativeMapView = Maps?.default ?? null;

export const MapsAvailable: boolean = !!NativeMapView;

export const MapView = React.forwardRef<any, any>(function MapView({ style, ...props }, ref) {
  const { colors, isDark } = useUi();
  if (!NativeMapView)
    return (
      <View style={[{ backgroundColor: colors.raised }, style]}>
        <Message icon="map" title="Map unavailable here" body="Maps need a development build; Expo Go doesn't include them." />
      </View>
    );
  return <NativeMapView ref={ref} userInterfaceStyle={isDark ? "dark" : "light"} style={style} {...props} />;
});

const Noop = () => null;

export const Marker = Maps?.Marker ?? Noop;
export const Polyline = Maps?.Polyline ?? Noop;

export default MapView;
