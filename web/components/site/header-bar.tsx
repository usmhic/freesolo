"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, LogOut, Map, Menu, Route, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { FreeSoloLogo } from "@/components/logo";
import { useI18n } from "@/lib/i18n/client";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeToggle } from "./theme-toggle";

const NAV = [
  { href: "/play", key: "play" },
  { href: "/passport", key: "passport" },
  { href: "/ranking", key: "ranking" },
  { href: "/trips", key: "trips" },
  { href: "/planner", key: "planner" },
  { href: "/docs", key: "help" },
] as const;

type HeaderUser = { name: string; email: string; role: string } | null;

export function HeaderBar({ user }: { user: HeaderUser }) {
  const { t } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  // The menu belongs to the page it was opened on, so navigating closes it.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const open = menuPath === pathname;
  const setOpen = (fn: (v: boolean) => boolean) => setMenuPath(fn(open) ? pathname : null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuPath(null);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function signOut() {
    await fetch("/api/auth/signout", { method: "POST" }).catch(() => {});
    router.push("/");
    router.refresh();
  }

  const active = (href: string) => !href.includes("#") && (pathname === href || pathname.startsWith(href + "/"));

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-colors",
        // No backdrop blur while the menu is open: it would make the header the containing block of the fixed menu panel.
        open ? "border-line bg-paper" : scrolled ? "border-line bg-paper/90 backdrop-blur-md" : "border-transparent bg-paper/0"
      )}
    >
      <div className="container-page flex h-16 items-center gap-4">
        <Link href="/" aria-label={t.nav.home} className="shrink-0">
          <FreeSoloLogo />
        </Link>

        <nav aria-label={t.nav.main} className="ms-4 hidden items-center gap-0.5 xl:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active(item.href) ? "page" : undefined}
              className={cn(
                "whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition 2xl:px-3.5",
                active(item.href) ? "bg-fd-muted text-ink" : "text-ink-soft hover:text-ink"
              )}
            >
              {t.nav[item.key]}
            </Link>
          ))}
        </nav>

        <div className="ms-auto hidden items-center gap-2 xl:flex">
          <LanguageSwitcher />
          <ThemeToggle />
          {user ? (
            <>
              <Link href="/planner" className="btn-ghost btn-sm whitespace-nowrap" aria-label={t.nav.myPlans} title={t.nav.myPlans}>
                <Route className="size-4" /> <span className="hidden 2xl:inline">{t.nav.myPlans}</span>
              </Link>
              {(user.role === "admin" || user.role === "business") && (
                <Link href="/admin" className="btn-ghost btn-sm whitespace-nowrap">{t.nav.dashboard}</Link>
              )}
              <span
                title={user.email}
                className="inline-flex size-9 items-center justify-center rounded-full bg-navy font-display text-sm font-bold text-white dark:bg-sunset"
              >
                {user.name[0]?.toUpperCase()}
              </span>
              <button type="button" onClick={signOut} className="btn-ghost btn-sm" aria-label={t.nav.signOut}>
                <LogOut className="size-4" />
              </button>
            </>
          ) : (
            <>
              <Link href="/sign-in" className="btn-ghost btn-sm whitespace-nowrap">{t.common.signIn}</Link>
              <Link href="/apply" className="btn-primary btn-sm whitespace-nowrap">
                {t.nav.join} <ArrowRight className="size-4" />
              </Link>
            </>
          )}
        </div>

        <div className="ms-auto flex items-center gap-1 xl:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            className="inline-flex size-10 items-center justify-center rounded-full text-ink hover:bg-fd-muted"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Phone menu */}
      <div
        id="mobile-nav"
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto overscroll-contain bg-paper xl:hidden"
      >
        <nav aria-label={t.nav.main} className="container-page flex flex-col gap-1 py-6">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active(item.href) ? "page" : undefined}
              className={cn(
                "flex items-center justify-between rounded-2xl px-4 py-4 font-display text-xl font-bold text-ink hover:bg-fd-muted",
                active(item.href) && "bg-fd-muted text-sunset"
              )}
            >
              {t.nav[item.key]}
              <ArrowRight className="size-5 text-ink-soft" />
            </Link>
          ))}
          <div className="mt-6 grid gap-3 border-t border-line pt-6">
            <LanguageSwitcher className="justify-self-start" />
            {user ? (
              <>
                <p className="px-4 text-sm text-ink-soft">{t.nav.signedInAs.replace("{email}", user.email)}</p>
                <Link href="/planner" className="btn-outline w-full"><Map className="size-4" /> {t.nav.myPlans}</Link>
                {(user.role === "admin" || user.role === "business") && (
                  <Link href="/admin" className="btn-outline w-full">{t.nav.dashboard}</Link>
                )}
                <button type="button" onClick={signOut} className="btn-ghost w-full">
                  <LogOut className="size-4" /> {t.nav.signOut}
                </button>
              </>
            ) : (
              <>
                <Link href="/apply" className="btn-primary w-full py-3">{t.nav.join} <ArrowRight className="size-4" /></Link>
                <Link href="/sign-in" className="btn-outline w-full py-3">{t.common.signIn}</Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
