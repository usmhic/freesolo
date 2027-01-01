import { createNativeBottomTabNavigator } from "@react-navigation/bottom-tabs/unstable";
import { useNavigation } from "@react-navigation/native";
import { createNativeStackNavigator, type NativeStackNavigationOptions } from "@react-navigation/native-stack";
import * as Notifications from "expo-notifications";
import React, { type ComponentType, useEffect, useRef } from "react";
import { Platform } from "react-native";
import { IconButton } from "../components/ui";
import { useAlerts } from "../context/AlertsContext";
import { useAuth } from "../context/AuthContext";
import AppliedScreen from "../screens/auth/AppliedScreen";
import ApplyScreen from "../screens/auth/ApplyScreen";
import MissionScreen from "../screens/play/MissionScreen";
import PassportScreen from "../screens/play/PassportScreen";
import PlayCityScreen from "../screens/play/PlayCityScreen";
import PlayScreen from "../screens/play/PlayScreen";
import SignInScreen from "../screens/auth/SignInScreen";
import WelcomeScreen from "../screens/auth/WelcomeScreen";
import VenueDashboardScreen from "../screens/business/VenueDashboardScreen";
import VenueFormScreen from "../screens/business/VenueFormScreen";
import CreateListingScreen from "../screens/host/CreateListingScreen";
import HostScreen from "../screens/host/HostScreen";
import HostRequestsScreen from "../screens/host/HostRequestsScreen";
import AlertsScreen from "../screens/traveler/AlertsScreen";
import BookingScreen from "../screens/traveler/BookingScreen";
import CityScreen from "../screens/traveler/CityScreen";
import ConfirmedScreen from "../screens/traveler/ConfirmedScreen";
import FeedScreen from "../screens/traveler/FeedScreen";
import GroupChatScreen from "../screens/traveler/GroupChatScreen";
import ListingScreen from "../screens/traveler/ListingScreen";
import MapScreen from "../screens/traveler/MapScreen";
import ProfileScreen from "../screens/traveler/ProfileScreen";
import RateScreen from "../screens/traveler/RateScreen";
import UserProfileScreen from "../screens/traveler/UserProfileScreen";
import { Brand, Fonts, useUi } from "../theme";
import type { TabIcons } from "./tab-icons";
import type { RootParams, TabParams } from "./types";

const Stack = createNativeStackNavigator<RootParams>();
const Tab = createNativeBottomTabNavigator<TabParams>();

/** Native headers in the brand's colours. The system draws the back button, titles and search. */
function useHeaderOptions(): NativeStackNavigationOptions {
  const { colors } = useUi();
  return {
    headerStyle: { backgroundColor: colors.bg },
    headerLargeStyle: { backgroundColor: colors.bg },
    headerTintColor: colors.accent,
    headerShadowVisible: false,
    headerLargeTitleShadowVisible: false,
    headerTitleStyle: { color: colors.ink },
    headerLargeTitleStyle: { color: colors.ink, fontFamily: Fonts.title },
    headerBackButtonDisplayMode: "minimal",
    contentStyle: { backgroundColor: colors.bg },
  };
}

// ── Tabs ──────────────────────────────────────────────────────────────────────
/** One tab: a single screen under a native header with a large title. */
function tab(name: string, Screen: ComponentType<any>, options: NativeStackNavigationOptions) {
  const TabStack = createNativeStackNavigator();
  return function TabScreen() {
    return (
      <TabStack.Navigator screenOptions={useHeaderOptions()}>
        <TabStack.Screen name={name} component={Screen} options={{ headerLargeTitle: true, ...options }} />
      </TabStack.Navigator>
    );
  };
}

const PlayTab = tab("PlayHome", PlayScreen, { title: "Play" });
const ExploreTab = tab("Feed", FeedScreen, { title: "Explore" });
const HostTab = tab("Hosting", HostScreen, { title: "Host" });
const AlertsTab = tab("AlertList", AlertsScreen, { title: "Alerts" });
const ProfileTab = tab("Me", ProfileScreen, { title: "Profile" });

/** Tapping a push notification opens the listing it is about. */
function useOpenedNotification() {
  const navigation = useNavigation();
  const response = Notifications.useLastNotificationResponse();
  const handled = useRef<string | null>(null);

  useEffect(() => {
    if (!response || response.notification.request.identifier === handled.current) return;
    handled.current = response.notification.request.identifier;
    const { experienceId } = response.notification.request.content.data ?? {};
    if (typeof experienceId === "string") navigation.navigate("Listing", { experienceId });
    else navigation.navigate("Main", { screen: "Alerts" });
  }, [response, navigation]);
}

function Tabs({ icons }: { icons: TabIcons }) {
  const { colors } = useUi();
  const { unread } = useAlerts();
  useOpenedNotification();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarActiveIndicatorColor: colors.accentSoft,
        tabBarLabelVisibilityMode: "labeled",
        // iOS 26 gives the bar its own glass; a colour of ours would hide it.
        tabBarStyle: Platform.OS === "android" ? { backgroundColor: colors.surface } : undefined,
        tabBarMinimizeBehavior: "onScrollDown",
      }}
    >
      <Tab.Screen name="Play" component={PlayTab} options={{ tabBarIcon: icons.Play }} />
      <Tab.Screen name="Explore" component={ExploreTab} options={{ tabBarIcon: icons.Explore }} />
      <Tab.Screen name="Host" component={HostTab} options={{ tabBarIcon: icons.Host }} />
      <Tab.Screen
        name="Alerts"
        component={AlertsTab}
        options={{
          tabBarIcon: icons.Alerts,
          tabBarBadge: unread > 0 ? (unread > 9 ? "9+" : unread) : undefined,
          tabBarBadgeStyle: { backgroundColor: Brand.sunset, color: Brand.onSunset },
        }}
      />
      <Tab.Screen name="Profile" component={ProfileTab} options={{ tabBarIcon: icons.Profile }} />
    </Tab.Navigator>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
/** Forms slide up as native sheets, with a close button that says they can be left. */
const sheet = ({ navigation }: { navigation: { goBack: () => void } }): NativeStackNavigationOptions => ({
  presentation: "modal",
  headerLeft: () => <IconButton icon="close" label="Close" onPress={() => navigation.goBack()} />,
});

export default function AppNavigator({ tabIcons }: { tabIcons: TabIcons }) {
  const { isAuthenticated } = useAuth();
  const headerOptions = useHeaderOptions();

  // Signing in or out swaps the screens, so nothing private stays behind to go back to.
  return (
    <Stack.Navigator screenOptions={headerOptions}>
      {isAuthenticated ? (
        <>
          <Stack.Screen name="Main" options={{ headerShown: false }}>
            {() => <Tabs icons={tabIcons} />}
          </Stack.Screen>
          <Stack.Screen name="Listing" component={ListingScreen} options={{ title: "" }} />
          <Stack.Screen name="ExploreMap" component={MapScreen} options={{ title: "Map" }} />
          <Stack.Screen name="PlayCity" component={PlayCityScreen} options={{ title: "" }} />
          <Stack.Screen name="Mission" component={MissionScreen} options={{ title: "" }} />
          <Stack.Screen name="Passport" component={PassportScreen} options={{ title: "Passport" }} />
          <Stack.Screen name="UserProfile" component={UserProfileScreen} options={{ title: "" }} />
          <Stack.Screen name="GroupChat" component={GroupChatScreen} options={{ title: "Group chat" }} />
          <Stack.Screen name="HostRequests" component={HostRequestsScreen} options={{ title: "Your group" }} />
          <Stack.Screen name="VenueDashboard" component={VenueDashboardScreen} options={{ title: "Your venue" }} />
          <Stack.Screen
            name="City"
            component={CityScreen}
            options={{
              title: "Where to?",
              presentation: "formSheet",
              sheetAllowedDetents: [0.6, 1],
              sheetGrabberVisible: true,
            }}
          />
          <Stack.Screen name="Booking" component={BookingScreen} options={sheet} />
          <Stack.Screen name="CreateListing" component={CreateListingScreen} options={sheet} />
          <Stack.Screen name="Rate" component={RateScreen} options={sheet} />
          <Stack.Screen name="VenueForm" component={VenueFormScreen} options={sheet} />
          <Stack.Screen
            name="Confirmed"
            component={ConfirmedScreen}
            options={{ presentation: "fullScreenModal", headerShown: false, gestureEnabled: false }}
          />
        </>
      ) : (
        <>
          <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
          <Stack.Screen name="SignIn" component={SignInScreen} options={{ title: "Sign in" }} />
          <Stack.Screen name="Apply" component={ApplyScreen} options={{ title: "Apply to join" }} />
          <Stack.Screen name="Applied" component={AppliedScreen} options={{ headerShown: false, gestureEnabled: false }} />
        </>
      )}
    </Stack.Navigator>
  );
}
