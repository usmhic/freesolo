import type { NativeBottomTabIcon } from "@react-navigation/bottom-tabs/unstable";
import { unstable_getMaterialSymbolSourceAsync } from "expo-symbols";
import { useEffect, useState } from "react";
import { Platform } from "react-native";
import { ICONS } from "../components/Icon";

const TABS = { Play: "trip", Explore: "search", Host: "host", Alerts: "bell", Profile: "person" } as const;

type Tab = keyof typeof TABS;
export type TabIcons = Partial<Record<Tab, NativeBottomTabIcon>>;

const names = Object.keys(TABS) as Tab[];

/**
 * Icons for the system tab bar. iOS takes the name of an SF Symbol; Android's
 * bar needs an image, so its Material Symbols are drawn once at start. `null`
 * until they are ready; a tab whose icon can't be drawn keeps its label.
 */
export function useTabIcons(): TabIcons | null {
  const [icons, setIcons] = useState<TabIcons | null>(() => {
    if (Platform.OS === "android") return null;
    if (Platform.OS !== "ios") return {};
    return Object.fromEntries(names.map((tab) => [tab, { type: "sfSymbol", name: ICONS[TABS[tab]].ios }]));
  });

  useEffect(() => {
    if (Platform.OS !== "android") return;
    Promise.all(
      names.map(async (tab) => {
        const source = await unstable_getMaterialSymbolSourceAsync(ICONS[TABS[tab]].android, 24, "#000000");
        return source ? [tab, { type: "image", source }] : null;
      }),
    )
      .then((drawn) => setIcons(Object.fromEntries(drawn.filter((entry) => entry !== null))))
      .catch(() => setIcons({}));
  }, []);

  return icons;
}
