import Link from "next/link";
import { cn } from "@/lib/cn";
import type { CitySummary, LessonCard } from "@/lib/play";

/**
 * One mission's stamp in the passport. Solved missions show an inked stamp
 * in the city's colour with the mission's year; the rest wait as dashed
 * outlines with their number, so every empty slot is an invitation.
 */
export function PassportStamp({ lesson, city, n, solved, index }: {
  lesson: LessonCard; city: CitySummary; n: number; solved: boolean; index: number;
}) {
  const ink = city.colors?.[0] ?? "#1C3040";
  const tilt = [-6, 4, -2, 7, -4, 3, -7][index % 7];
  return (
    <Link
      href={`/play/lessons/${lesson.id}`}
      title={lesson.title}
      className={cn(
        "group flex aspect-square flex-col items-center justify-center overflow-hidden rounded-full p-2.5 text-center transition hover:scale-105 focus-visible:scale-105",
        solved ? "border-[3px] border-double dark:brightness-150" : "border-2 border-dashed border-line text-ink-soft/70",
      )}
      style={solved ? { borderColor: ink, color: ink, rotate: `${tilt}deg` } : undefined}
    >
      {solved ? (
        <>
          <span aria-hidden className="text-lg leading-none sm:text-2xl">{city.emoji}</span>
          <span className="mt-1 line-clamp-2 font-display text-[11px] font-extrabold leading-tight sm:text-sm">{lesson.era}</span>
          <span className="mt-0.5 hidden max-w-full text-[9px] sm:line-clamp-2 font-semibold uppercase leading-tight tracking-wide">{lesson.place}</span>
        </>
      ) : (
        <span className="font-display text-lg font-bold">{n}</span>
      )}
      <span className="sr-only">{lesson.title}</span>
    </Link>
  );
}
