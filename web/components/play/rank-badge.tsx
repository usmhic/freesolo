"use client";

import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n/client";
import type { Dict } from "@/lib/i18n/dictionaries/en";
import { MILES_ICON, RANK_STYLE } from "@/lib/play";

/** A round travel badge for a rank: its colour and icon. */
export function RankBadge({ rankKey, size = 40, className }: { rankKey: string; size?: number; className?: string }) {
  const style = RANK_STYLE[rankKey] ?? RANK_STYLE["day-tripper"];
  return (
    <span
      aria-hidden
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full ring-2 ring-white/70", className)}
      style={{ width: size, height: size, background: style.bg, boxShadow: `0 0 ${size / 3}px ${style.glow}55`, fontSize: size * 0.5 }}
    >
      <span className="leading-none drop-shadow-sm">{style.icon}</span>
    </span>
  );
}

type RankKey = keyof Dict["ranks"];

/** A rank's name and blurb in the visitor's language. */
export function useRankText() {
  const { t } = useI18n();
  return (key: string) => t.ranks[key as RankKey] ?? t.ranks["day-tripper"];
}

/** Compact rank chip: badge, rank name and miles. */
export function RankChip({ rankKey, miles }: { rankKey: string; miles: number }) {
  const { num } = useI18n();
  const name = useRankText()(rankKey).name;
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full border border-line bg-surface py-1 ps-1 pe-3.5 text-sm">
      <RankBadge rankKey={rankKey} size={28} />
      <span className="font-semibold text-ink">{name}</span>
      <span className="text-ink-soft">{MILES_ICON} {num(miles)}</span>
    </span>
  );
}
