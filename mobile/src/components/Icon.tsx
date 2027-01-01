import { type SymbolViewProps, SymbolView } from "expo-symbols";
import React from "react";
import type { ColorValue } from "react-native";
import { useUi } from "../theme";

/** SF Symbols on iOS, Material Symbols on Android: the icons each phone uses everywhere else. */
export const ICONS = {
  add: { ios: "plus", android: "add", web: "add" },
  addPhoto: { ios: "photo.badge.plus", android: "add_photo_alternate", web: "add_photo_alternate" },
  alert: { ios: "exclamationmark.triangle", android: "warning", web: "warning" },
  art: { ios: "paintpalette", android: "palette", web: "palette" },
  bell: { ios: "bell", android: "notifications", web: "notifications" },
  calendar: { ios: "calendar", android: "calendar_month", web: "calendar_month" },
  camera: { ios: "camera", android: "photo_camera", web: "photo_camera" },
  chat: { ios: "bubble.left.and.bubble.right", android: "forum", web: "forum" },
  check: { ios: "checkmark", android: "check", web: "check" },
  clock: { ios: "clock", android: "schedule", web: "schedule" },
  close: { ios: "xmark", android: "close", web: "close" },
  done: { ios: "checkmark.circle.fill", android: "check_circle", web: "check_circle" },
  empty: { ios: "tray", android: "inbox", web: "inbox" },
  flag: { ios: "flag.checkered", android: "sports_score", web: "sports_score" },
  food: { ios: "fork.knife", android: "restaurant", web: "restaurant" },
  group: { ios: "person.2", android: "group", web: "group" },
  hand: { ios: "hand.raised", android: "waving_hand", web: "waving_hand" },
  hint: { ios: "lightbulb", android: "lightbulb", web: "lightbulb" },
  history: { ios: "building.columns", android: "account_balance", web: "account_balance" },
  home: { ios: "house", android: "home", web: "home" },
  host: { ios: "plus.circle", android: "add_circle", web: "add_circle" },
  info: { ios: "info.circle", android: "info", web: "info" },
  learn: { ios: "book", android: "menu_book", web: "menu_book" },
  locate: { ios: "location", android: "my_location", web: "my_location" },
  lock: { ios: "lock", android: "lock", web: "lock" },
  map: { ios: "map", android: "map", web: "map" },
  megaphone: { ios: "megaphone", android: "campaign", web: "campaign" },
  minus: { ios: "minus", android: "remove", web: "remove" },
  money: { ios: "creditcard", android: "payments", web: "payments" },
  music: { ios: "music.note", android: "music_note", web: "music_note" },
  next: { ios: "chevron.right", android: "chevron_right", web: "chevron_right" },
  offline: { ios: "wifi.slash", android: "wifi_off", web: "wifi_off" },
  outdoor: { ios: "figure.hiking", android: "hiking", web: "hiking" },
  passport: { ios: "book.closed", android: "book", web: "book" },
  person: { ios: "person.crop.circle", android: "account_circle", web: "account_circle" },
  pin: { ios: "mappin.and.ellipse", android: "location_on", web: "location_on" },
  play: { ios: "flag.checkered", android: "sports_score", web: "sports_score" },
  search: { ios: "magnifyingglass", android: "search", web: "search" },
  send: { ios: "arrow.up", android: "arrow_upward", web: "arrow_upward" },
  share: { ios: "square.and.arrow.up", android: "share", web: "share" },
  signOut: { ios: "rectangle.portrait.and.arrow.right", android: "logout", web: "logout" },
  star: { ios: "star", android: "star", web: "star" },
  starFull: { ios: "star.fill", android: "star", web: "star" },
  trash: { ios: "trash", android: "delete", web: "delete" },
  trip: { ios: "safari", android: "explore", web: "explore" },
  venue: { ios: "building.2", android: "storefront", web: "storefront" },
  verified: { ios: "checkmark.seal.fill", android: "verified", web: "verified" },
  wellness: { ios: "leaf", android: "spa", web: "spa" },
} as const satisfies Record<string, SymbolViewProps["name"]>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 20, color }: { name: IconName; size?: number; color?: ColorValue }) {
  const { colors } = useUi();
  return <SymbolView name={ICONS[name]} size={size} tintColor={color ?? colors.ink} />;
}
