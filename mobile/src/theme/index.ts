import { useColorScheme } from "react-native";

// Brand tokens, shared with the web app (web/app/global.css): slate navy for
// structure and text, sunset orange for the primary action, on warm paper.
const light = {
  bg: "#F8F6F2",
  /** Cards and fields, on top of `bg`. */
  surface: "#FFFFFF",
  /** Quiet fills: unselected chips, secondary buttons. */
  raised: "#ECE7DE",
  line: "#E2DCD1",
  ink: "#16232E",
  muted: "#55626C",
  /** The brand colour as text and icons. */
  accent: "#B8430A",
  accentSoft: "#FFEADD",
  success: "#256B3B",
  successSoft: "#E3F1E6",
  warning: "#8A4B00",
  warningSoft: "#FFF1D6",
  danger: "#B42318",
  dangerSoft: "#FDECEA",
};

export type Colors = typeof light;

/** The same brand at night: deep navy ground, colours lifted so text stays readable. */
const dark: Colors = {
  bg: "#0E1720",
  surface: "#18242F",
  raised: "#263542",
  line: "#2C3B48",
  ink: "#F4F1EB",
  muted: "#A9B4BD",
  accent: "#FF9A5F",
  accentSoft: "#3B2418",
  success: "#8FD6A3",
  successSoft: "#17301F",
  warning: "#F5C06A",
  warningSoft: "#38290F",
  danger: "#FFB4A9",
  dangerSoft: "#45201C",
};

/** Colours that stay the same in light and dark mode. */
export const Brand = {
  navy: "#233846",
  navyDeep: "#16242F",
  /** Fill of the primary action, always under `onSunset`. */
  sunset: "#FF6D1D",
  onSunset: "#16232E",
  white: "#FFFFFF",
} as const;

/** Titles use the brand's typeface; everything else uses the phone's own. */
export const Fonts = {
  title: "PlusJakartaSans_800ExtraBold",
  heading: "PlusJakartaSans_700Bold",
} as const;

export const Spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const Radius = { sm: 10, md: 14, lg: 20, full: 999 } as const;

const themes = {
  light: { colors: light, isDark: false },
  dark: { colors: dark, isDark: true },
};

/** Colours that follow the phone's light or dark setting. */
export function useUi() {
  return themes[useColorScheme() === "dark" ? "dark" : "light"];
}
