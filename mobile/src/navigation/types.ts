import type { NavigatorScreenParams } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { Booking, BookingStatus, Listing } from "../lib/types";

/** Each tab has its own native header, so each holds a small stack of its own. */
export type TabParams = {
  Play: undefined;
  Explore: NavigatorScreenParams<{ Feed: { city?: string } | undefined }> | undefined;
  Host: undefined;
  Alerts: undefined;
  Profile: undefined;
};

export type RootParams = {
  // Signed out
  Welcome: undefined;
  SignIn: undefined;
  Apply: undefined;
  Applied: { name: string; email: string };
  // Signed in
  Main: NavigatorScreenParams<TabParams> | undefined;
  City: { city?: string } | undefined;
  Listing: { experienceId: string };
  ExploreMap: undefined;
  // The city game
  PlayCity: { cityId: string; name?: string };
  Mission: { lessonId: string; title?: string };
  Passport: undefined;
  Booking: { listing: Listing };
  Confirmed: { listing: Listing; seats: number; status: BookingStatus };
  CreateListing: { kind: Listing["kind"] };
  HostRequests: { experienceId: string; title?: string };
  GroupChat: { experienceId: string; title?: string };
  UserProfile: { userId: string };
  Rate: { booking: Booking };
  VenueForm: undefined;
  VenueDashboard: undefined;
};

export type ScreenProps<Name extends keyof RootParams> = NativeStackScreenProps<RootParams, Name>;

// Lets `useNavigation()` know every screen, from inside any tab.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace ReactNavigation {
    interface RootParamList extends RootParams {}
  }
}
