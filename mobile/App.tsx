import { useFonts } from "expo-font";
import { PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold } from "@expo-google-fonts/plus-jakarta-sans";
import { DarkTheme, DefaultTheme, NavigationContainer } from "@react-navigation/native";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useMemo } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AlertsProvider } from "./src/context/AlertsContext";
import { AuthProvider, useAuth } from "./src/context/AuthContext";
import AppNavigator from "./src/navigation/AppNavigator";
import { useTabIcons } from "./src/navigation/tab-icons";
import { useUi } from "./src/theme";

// The system splash stays up until the first screen can be drawn, and not a moment longer.
void SplashScreen.preventAutoHideAsync();

function Root() {
  const { loading } = useAuth();
  const { colors, isDark } = useUi();
  const [fontsLoaded, fontsFailed] = useFonts({ PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold });
  const icons = useTabIcons();
  const ready = !loading && (fontsLoaded || !!fontsFailed) && icons !== null;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  const theme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.accent,
        background: colors.bg,
        card: colors.surface,
        text: colors.ink,
        border: colors.line,
        notification: colors.danger,
      },
    };
  }, [colors, isDark]);

  if (!ready) return null;
  return (
    <NavigationContainer theme={theme}>
      <AppNavigator tabIcons={icons} />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <AuthProvider>
        <AlertsProvider>
          <Root />
        </AlertsProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
