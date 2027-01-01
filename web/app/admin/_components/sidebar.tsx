"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  FileText,
  Building2,
  Compass,
  CalendarCheck,
  Users,
  Star,
  Code2,
  Megaphone,
  Image as ImageIcon,
  LogOut,
  Menu,
  X,
  ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { FreeSoloLogo } from "@/components/logo";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/applications", label: "Applications", icon: FileText },
  { href: "/admin/businesses", label: "Businesses", icon: Building2 },
  { href: "/admin/experiences", label: "Experiences", icon: Compass },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/marketing", label: "Marketing", icon: Megaphone },
  { href: "/admin/media", label: "Media", icon: ImageIcon },
  { href: "/admin/api-docs", label: "API Docs", icon: Code2 },
];

// Business owners only see their own slice — no applications, user
// management, the businesses directory, or API docs.
const BUSINESS_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/experiences", label: "Experiences", icon: Compass },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
];

export function AdminSidebar({
  user,
  scope,
}: {
  user: { name: string | null; email: string; image: string | null };
  scope: "admin" | "business";
}) {
  const pathname = usePathname();
  const router = useRouter();
  const NAV = scope === "business" ? BUSINESS_NAV : ADMIN_NAV;

  async function handleSignOut() {
    await fetch("/api/auth/signout", { method: "POST" });
    router.push("/admin/sign-in");
    router.refresh();
  }

  // On phones and tablets the navigation lives in a drawer behind a top bar.
  // It belongs to the page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const label = scope === "business" ? "Business" : "Admin";

  const panel = (
    <>
      <nav aria-label={`${label} navigation`} className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors lg:py-2",
                active
                  ? "bg-fd-primary text-fd-primary-foreground"
                  : "text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground"
              )}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          );
        })}
        <Link
          href="/"
          className="mt-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground lg:py-2"
        >
          <ArrowLeft className="size-4" />
          Back to the site
        </Link>
      </nav>

      <div className="border-t border-fd-border p-3">
        <div className="flex items-center gap-3 rounded-lg px-3 py-2">
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.image} alt="" className="size-8 rounded-full object-cover" />
          ) : (
            <div className="flex size-8 items-center justify-center rounded-full bg-fd-secondary text-xs font-semibold text-fd-secondary-foreground">
              {(user.name ?? user.email).slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium leading-none">{user.name ?? "Admin"}</p>
            <p className="truncate text-xs text-fd-muted-foreground">{user.email}</p>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground lg:py-2"
        >
          <LogOut className="size-4" />
          Sign out
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Phones and tablets: a top bar with a menu button. */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-fd-border bg-fd-background/95 px-4 backdrop-blur lg:hidden">
        <Link href="/admin" className="flex items-center gap-2">
          <FreeSoloLogo />
          <span className="rounded-full bg-fd-muted px-2 py-0.5 text-xs text-fd-muted-foreground">{label}</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpenOn(open ? null : pathname)}
          aria-expanded={open}
          aria-controls="admin-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          className="inline-flex size-10 items-center justify-center rounded-full hover:bg-fd-accent"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 top-14 z-30 lg:hidden">
          <button type="button" aria-label="Close menu" onClick={() => setOpenOn(null)} className="absolute inset-0 bg-black/30" />
          <aside id="admin-nav" className="relative flex h-full w-72 max-w-[85vw] flex-col border-e border-fd-border bg-fd-background shadow-xl">
            {panel}
          </aside>
        </div>
      )}

      {/* Desktop: a fixed sidebar. */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-e border-fd-border bg-fd-card/40 lg:flex">
        <div className="flex items-center gap-2 border-b border-fd-border px-5 py-4">
          <div>
            <FreeSoloLogo />
            <p className="mt-0.5 text-xs text-fd-muted-foreground">{label}</p>
          </div>
        </div>
        {panel}
      </aside>
    </>
  );
}
