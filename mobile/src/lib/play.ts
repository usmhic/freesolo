import { SITE_URL, fetchData } from "./api";

// The same shapes as web/lib/play.ts; the API is /api/play. The API still calls
// miles "stardust" in its field names, so old clients keep working.

export interface Source { label: string; url: string }
export interface Photo { url: string; page: string; author: string; license: string }
export interface Fact { value: string; label: string }
export interface Rank { key: string; name: string; minStardust: number; nextAt: number | null; nextName: string | null }
export interface CitySummary {
  id: string; name: string; country: string; emoji: string; tagline: string; intro: string;
  colors: [string, string]; center: [number, number]; photo: Photo | null;
  lessons: number; freeLessons: number; points: number; unlocked: boolean; solved: number;
}
export interface LessonCard {
  id: string; title: string; place: string; lat: number; lng: number; era: string; minutes: number;
  points: number; free: boolean; locked: boolean; solved: boolean; hook: string; photo: Photo | null;
}
export interface CityView { city: CitySummary; lessons: LessonCard[] }
/** The story, sources and facts only come once the player has solved the mission. */
export interface LessonView {
  card: LessonCard; cityId: string; cityName: string; challenge: string; hints: string[]; aiJudge: boolean;
  story: string | null; sources: Source[] | null; facts: Fact[] | null;
}
export interface PlayerView { stardust: number; rank: Rank; solvedLessonIds: string[]; unlockedCityIds: string[] }
export interface AttemptResult {
  correct: boolean; feedback: string; judgedBy: "ai" | "match"; story: string | null; sources: Source[] | null;
  facts: Fact[] | null; stardustEarned: number; alreadySolved: boolean; player: PlayerView | null;
}

/** The icon shown next to miles, the game's points. Same as the website. */
export const MILES = "✈️";

/** Each travel rank's icon and colours, as on the website (web/lib/play.ts RANK_STYLE). */
export const RANKS: Record<string, { icon: string; colors: [string, string] }> = {
  "day-tripper": { icon: "🎟️", colors: ["#9FD8C8", "#3E9C86"] },
  wanderer: { icon: "🥾", colors: ["#FFE08A", "#E9A21A"] },
  backpacker: { icon: "🎒", colors: ["#FFC3A0", "#E86A33"] },
  pathfinder: { icon: "🧭", colors: ["#A9D4FF", "#2F7FD1"] },
  trailblazer: { icon: "⛰️", colors: ["#FF9F8A", "#C4352B"] },
  globetrotter: { icon: "🌍", colors: ["#B7A8FF", "#5B3FD1"] },
  cartographer: { icon: "🗺️", colors: ["#FFD36B", "#FF6D1D"] },
};
export const rankStyle = (key: string) => RANKS[key] ?? RANKS["day-tripper"];

/** The app is in English for now, so it asks the game for English too. */
const LANG = "lang=en";
export const playPath = (path: string) => `/api/play${path}${path.includes("?") ? "&" : "?"}${LANG}`;
export const loadPlay = <T,>(path: string) => fetchData<T>(playPath(path));

/** City and mission photos live on the website, next to their credits. */
export const photoUrl = (photo: Photo | null | undefined) =>
  photo ? (photo.url.startsWith("http") ? photo.url : `${SITE_URL}${photo.url}`) : null;
