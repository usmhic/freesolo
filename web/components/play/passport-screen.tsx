"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BadgeCheck, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { api } from "@/lib/browser-api";
import { useI18n } from "@/lib/i18n/client";
import { MILES_ICON, cityGradient, rankProgress, type CitySummary, type CityView } from "@/lib/play";
import { RankBadge, useRankText } from "./rank-badge";
import { PassportStamp } from "./passport-stamp";
import { PlacePhoto } from "./place-photo";
import { usePlayer } from "./use-player";
import { SectionHeading } from "@/components/site/section-heading";

/** The player's passport: travel rank, miles, and a page of stamps for every city they've played. */
export function PassportScreen({ signedIn }: { signedIn: boolean }) {
  const { t, num, fill } = useI18n();
  const rankText = useRankText();
  const player = usePlayer(signedIn);
  const [cities, setCities] = useState<CityView[] | null>(null);

  useEffect(() => {
    let live = true;
    api<CitySummary[]>("/api/play/cities")
      .then((list) => Promise.all(list.map((c) => api<CityView>(`/api/play/cities/${c.id}`))))
      .then((views) => live && setCities(views))
      .catch(() => live && setCities([]));
    return () => { live = false; };
  }, []);

  const rank = player.rank;
  const progress = rankProgress(player.stardust, rank);
  const stamps = player.solved.size;
  const played = (cities ?? []).filter((c) => c.lessons.some((l) => player.solved.has(l.id)));
  const notYet = (cities ?? []).filter((c) => !played.includes(c));
  const postcards = (cities ?? []).flatMap((c) =>
    c.lessons.filter((l) => player.solved.has(l.id)).map((lesson) => ({ lesson, city: c.city })));
  const nextRank = rank ? player.ranks[player.ranks.findIndex((r) => r.key === rank.key) + 1] : undefined;

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div className="min-w-0 space-y-6">
          <SectionHeading
            as="h1"
            eyebrow={t.passport.eyebrow}
            title={rank ? <>{t.passport.youAre} <span className="text-sunset">{rankText(rank.key).name}</span></> : t.passport.yourPassport}
          />

          <div className="card p-6">
            <div className="flex items-center gap-5">
              {rank ? <RankBadge rankKey={rank.key} size={72} /> : <span className="size-[72px] animate-pulse rounded-full bg-fd-muted" />}
              <div className="min-w-0 flex-1">
                <p className="font-display text-3xl font-extrabold">{MILES_ICON} {num(player.stardust)}</p>
                <p className="text-sm text-ink-soft">{fill(stamps === 1 ? t.passport.stampsCollectedOne : t.passport.stampsCollected, { word: t.common.miles, n: stamps })}</p>
              </div>
            </div>
            {rank && (
              <>
                <p className="mt-4 text-sm text-ink-soft">{rankText(rank.key).blurb}</p>
                {rank.nextAt != null ? (
                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-ink-soft">
                      <span>{rankText(rank.key).name}</span>
                      <span>{fill(t.passport.toNext, { n: num(rank.nextAt - player.stardust), rank: rankText(nextRank?.key ?? rank.key).name })}</span>
                    </div>
                    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-fd-muted">
                      <div className="h-full rounded-full bg-sunset transition-all" style={{ width: `${progress * 100}%` }} />
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 text-sm font-semibold text-sunset">{t.passport.top}</p>
                )}
              </>
            )}
            {!signedIn && (
              <p className="mt-5 border-t border-line pt-4 text-xs text-ink-soft">
                {t.passport.browserOnly} <Link href={`/sign-in?next=${encodeURIComponent("/passport")}`} className="font-semibold text-sunset">{t.common.signIn}</Link> {t.passport.keepPassport}
              </p>
            )}
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-ink-soft">{t.passport.ladder}</h2>
            <ol className="mt-3 space-y-1.5">
              {player.ranks.map((r) => {
                const current = rank?.key === r.key;
                const reached = player.stardust >= r.minStardust;
                return (
                  <li
                    key={r.key}
                    className={cn("flex items-center gap-3 rounded-2xl px-3 py-2", current && "bg-sunset-soft ring-1 ring-sunset/30", !reached && "opacity-55")}
                  >
                    <RankBadge rankKey={r.key} size={28} />
                    <span className="flex-1 font-semibold">{rankText(r.key).name}</span>
                    <span className="text-xs text-ink-soft">{MILES_ICON} {num(r.minStardust)}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        <div className="min-w-0">
          <p className="text-sm text-ink-soft">{t.passport.caption}</p>
          {cities === null ? (
            <div className="mt-4 flex h-64 items-center justify-center rounded-[28px] bg-paper text-ink-soft">
              <Loader2 className="size-6 animate-spin" />
            </div>
          ) : (
            <>
              {played.length === 0 && (
                <div className="mt-4 rounded-[28px] border-2 border-dashed border-line p-8 text-center">
                  <p className="text-4xl" aria-hidden>🛂</p>
                  <p className="mt-3 font-display text-xl font-bold">{t.passport.emptyTitle}</p>
                  <p className="mt-1 text-sm text-ink-soft">{t.passport.emptyLead}</p>
                  <Link href="/play" className="btn-primary mt-5">{t.passport.firstStamp} <ArrowRight className="size-4" /></Link>
                </div>
              )}

              <ul className="mt-4 space-y-5" aria-label={t.passport.pagesLabel}>
                {played.map((c) => {
                  const solved = c.lessons.filter((l) => player.solved.has(l.id)).length;
                  const complete = solved === c.lessons.length && c.lessons.length > 0;
                  return (
                    <li key={c.city.id} className="overflow-hidden rounded-[28px] border border-line bg-surface shadow-sm">
                      <div className="flex items-center gap-3 px-5 py-4 text-white" style={{ background: cityGradient(c.city) }}>
                        <span className="text-2xl" aria-hidden>{c.city.emoji}</span>
                        <div className="min-w-0 flex-1">
                          <Link href={`/play/${c.city.id}`} className="font-display text-xl font-extrabold hover:underline">{c.city.name}</Link>
                          <p className="text-xs uppercase tracking-[0.14em] text-white/80">{c.city.country}</p>
                        </div>
                        {complete ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-navy">
                            <BadgeCheck className="size-4 text-sunset" /> {fill(t.passport.local, { city: c.city.name })}
                          </span>
                        ) : (
                          <span className="rounded-full bg-black/25 px-3 py-1 text-xs font-semibold">{fill(t.passport.stampsOf, { solved, total: c.lessons.length })}</span>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-3 p-5 sm:grid-cols-4 xl:grid-cols-5">
                        {c.lessons.map((l, i) => (
                          <PassportStamp key={l.id} lesson={l} city={c.city} n={i + 1} solved={player.solved.has(l.id)} index={i} />
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ul>

              {notYet.length > 0 && played.length > 0 && (
                <section className="mt-8">
                  <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-ink-soft">{t.passport.nextStop}</h2>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {notYet.map((c) => (
                      <li key={c.city.id}>
                        <Link href={`/play/${c.city.id}`} className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm font-semibold hover:border-sunset">
                          <span aria-hidden>{c.city.emoji}</span> {c.city.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}

          {postcards.length > 0 && (
            <section className="mt-10">
              <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-ink-soft">{fill(t.passport.postcards, { n: postcards.length })}</h2>
              <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {postcards.map(({ lesson, city }, i) => (
                  <li key={lesson.id}>
                    <Link
                      href={`/play/lessons/${lesson.id}`}
                      className="group block overflow-hidden rounded-2xl bg-surface p-1.5 shadow-sm ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-md"
                      style={{ rotate: `${[-1.5, 1, -0.5, 1.5][i % 4]}deg` }}
                    >
                      <PlacePhoto photo={lesson.photo} width={330} alt={lesson.place} colors={city.colors} emoji={city.emoji} className="aspect-[4/3] rounded-xl" />
                      <p className="truncate px-1 pt-1.5 text-xs font-semibold text-ink">{lesson.title}</p>
                      <p className="truncate px-1 pb-0.5 text-[11px] text-ink-soft">{city.emoji} {city.name} · {lesson.era}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
