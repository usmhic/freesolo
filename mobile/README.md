# FreeSolo mobile app

**Expo SDK 57 · native tabs, headers and pickers · light and dark · TypeScript**

The mobile client for the FreeSolo platform. Hits the Spring Boot REST API directly using a `Bearer` JWT token stored securely on-device.

## Quick start

```bash
pnpm install
pnpm start
```

Scan the QR code with **Expo Go** (iOS/Android). The map needs a development build
(`pnpm exec expo run:ios` or `run:android`); in Expo Go it shows a note instead.

## Environment

Set mobile build values in your shell or CI environment; the repository does not keep a second environment file.

| Variable | Description |
|---|---|
| `EXPO_PUBLIC_API_URL` | Spring Boot API URL. Leave blank on simulator (auto-detected). Set to your machine's LAN IP (e.g. `http://192.168.1.x:8080`) on a physical device, or your production URL in releases. |
| `EXPO_PUBLIC_SITE_URL` | Website a shared trip opens on. Defaults to the live site. |

> **Physical device tip:** set `EXPO_PUBLIC_API_URL` to your machine's local IP, not `localhost`.

## Setup checklist

- [ ] Spring Boot API running (see `api/README.md`)
- [ ] `EXPO_PUBLIC_API_URL` set if on a physical device

## Native first

Whatever the phone already does well, the app leaves to the phone. Reach for the platform's component
before drawing one; the shared pieces in `src/components/ui.tsx` cover the rest.

| What | How |
|---|---|
| Tab bar | `createNativeBottomTabNavigator`: UITabBar on iOS, Material 3 navigation on Android |
| Headers, back gestures, sheets, search | `@react-navigation/native-stack` (large titles, `headerSearchBarOptions`, `formSheet`) |
| Segments, date and time | `@expo/ui`: SwiftUI on iOS, Jetpack Compose on Android |
| Icons | `expo-symbols`: SF Symbols on iOS, Material Symbols on Android, named once in `components/Icon.tsx` |
| Maps | `react-native-maps` |
| Questions and errors | `Alert`, never a custom dialog |
| Photos | `expo-image-picker`, which needs no permission, then `POST /api/upload` |
| Touch | Ripple on Android, fade on iOS (`Touch`), haptics from `lib/haptics.ts` |
| Push | `expo-notifications` |
| Session | JWT in `expo-secure-store` |

Colours come from `useUi()`, which follows the phone's light or dark setting. Body text uses the system
font so that it follows the reader's text size; Plus Jakarta Sans is for titles only.

## Authentication

The app signs users in with an emailed code (`POST /api/auth/otp/send`, then `POST /api/auth/otp/verify`), or with Google or Apple: it opens the API's authorize URL in a browser tab, and the API's callback sends the user back to the app's deep link (`freesolo://auth`, or `exp://…/--/auth` in Expo Go) with the token. The JWT is saved with `expo-secure-store`, and every later API request sends `Authorization: Bearer <token>`.

Against a local API without an email key, the sign-in code is in the API log: `docker compose logs api | grep "sign-in code"`.

## Screens

| Where | Screens |
|---|---|
| Signed out | `WelcomeScreen` (four cards), `ApplyScreen`, `AppliedScreen`, `SignInScreen` (code, Google, Apple) |
| Play tab | `PlayScreen` (your rank and the cities), then `PlayCityScreen` (the mission trail), `MissionScreen` and `PassportScreen` |
| Explore tab | `FeedScreen`, with `CityScreen` as a sheet and `MapScreen` behind the map button |
| Host tab | `HostScreen`, then `HostRequestsScreen`, `CreateListingScreen`, `VenueDashboardScreen`, `VenueFormScreen` |
| Alerts tab | `AlertsScreen`; the unread count is the tab's badge |
| Profile tab | `ProfileScreen`, then `UserProfileScreen`, `RateScreen` |
| A listing | `ListingScreen`, `BookingScreen` (sheet), `ConfirmedScreen`, `GroupChatScreen` |

## Project structure

```
mobile/
├── App.tsx                 Splash, fonts, providers, navigation theme
└── src/
    ├── theme/              Colours (light and dark), fonts, spacing
    ├── components/         ui.tsx (buttons, fields, rows…), Icon, ListingCard, Map, DateField
    ├── context/            useAuth() for the session, useAlerts() for notifications
    ├── lib/                API client, types, dates, haptics, photos, loading
    ├── navigation/         Routes (types.ts), tabs and stacks (AppNavigator.tsx)
    └── screens/            auth, traveler, host, business
```

## Booking flow

1. The traveler taps "Reserve my seat" or "Ask to join": `POST /api/experiences/{id}/book`
2. The app shows `ConfirmedScreen`; the booking is **requested** until the host says yes when the host picks the group, and
   **pending** otherwise
3. Once the experience reaches its minimum group size, the API confirms every pending booking
   at once and sends a push notification

FreeSolo does not take payment. Travelers settle with the venue directly, on the day.

## Push notifications

Tokens are registered automatically after sign-in. Test locally:

```bash
curl -X POST https://exp.host/--/api/v2/push/send \
  -H "Content-Type: application/json" \
  -d '{"to":"ExponentPushToken[...]","title":"Test","body":"Hello FreeSolo!"}'
```
