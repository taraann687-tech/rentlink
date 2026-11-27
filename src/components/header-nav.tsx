"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  Compass,
  Heart,
  Info,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Phone,
  Search,
  ShieldCheck,
  User as UserIcon,
  X,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { SessionUser } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/server/actions/auth";

const navLinks = [
  { label: "Find a house", href: "/properties", icon: <Search className="size-4" /> },
  { label: "How it works", href: "/#how-it-works", icon: <Compass className="size-4" /> },
  { label: "For landlords", href: "/about#landlords", icon: <Building2 className="size-4" /> },
  { label: "About", href: "/about", icon: <Info className="size-4" /> },
  { label: "Contact", href: "/contact", icon: <Phone className="size-4" /> },
];

function dashboardPath(user: SessionUser) {
  if (user.role === "ADMIN") return "/admin";
  if (user.role === "LANDLORD") return "/landlord";
  return "/dashboard";
}

export function HeaderNav({
  user,
  unreadCount,
  localeToggle,
}: {
  user: SessionUser | null;
  unreadCount: number;
  localeToggle?: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => setMobileOpen(false), [pathname]);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-transparent transition-all duration-300",
        scrolled
          ? "border-line bg-white/90 shadow-[0_2px_20px_-12px_rgba(23,36,58,0.25)] backdrop-blur-lg"
          : "bg-canvas/80 backdrop-blur-sm",
      )}
    >
      <div className="container-page flex h-16 items-center justify-between gap-4 lg:h-[72px]">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {navLinks.map((link) => {
            const active =
              link.href === "/properties"
                ? pathname.startsWith("/properties")
                : pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors",
                  active ? "text-brand" : "text-slate-600 hover:bg-white hover:text-ink",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden md:inline-flex">
                <Link href={dashboardPath(user)}>
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </Link>
              </Button>
              <Link
                href="/dashboard/messages"
                className="relative hidden size-9 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-ink md:grid"
                aria-label="Messages"
              >
                <Mail className="size-[18px]" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 grid min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-[#3A260B]">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </Link>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-1.5 rounded-full p-0.5 transition hover:ring-2 hover:ring-brand/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
                    <Avatar name={user.name} src={user.avatarUrl} size="md" />
                    <ChevronDown className="mr-1 size-4 text-slate-400" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60">
                  <DropdownMenuLabel>
                    <span className="block truncate text-sm font-semibold normal-case tracking-normal text-ink">
                      {user.name}
                    </span>
                    <span className="mt-0.5 block truncate text-xs font-normal normal-case tracking-normal text-slate-400">
                      {user.email}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href={dashboardPath(user)}>
                      <LayoutDashboard /> Dashboard
                    </Link>
                  </DropdownMenuItem>
                  {user.role === "TENANT" && (
                    <>
                      <DropdownMenuItem asChild>
                        <Link href="/dashboard/favorites">
                          <Heart /> Saved properties
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/dashboard/viewings">
                          <CalendarClock /> My viewings
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  {user.role === "LANDLORD" && (
                    <>
                      <DropdownMenuItem asChild>
                        <Link href="/landlord/listings">
                          <Building2 /> My listings
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/landlord/viewings">
                          <CalendarClock /> Viewing requests
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  {user.role === "ADMIN" && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin">
                        <ShieldCheck /> Admin console
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem asChild>
                    <Link href="/account">
                      <UserIcon /> Account settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <form action={logoutAction} className="w-full">
                      <button type="submit" className="flex w-full items-center gap-2.5 text-left">
                        <LogOut /> Sign out
                      </button>
                    </form>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild size="sm" className="hidden sm:inline-flex">
                <Link href="/register?role=LANDLORD">List your property</Link>
              </Button>
              <Button asChild variant="ghost" size="icon" className="sm:hidden">
                <Link href="/login" aria-label="Log in">
                  <UserIcon />
                </Link>
              </Button>
            </div>
          )}

          <div className="flex items-center gap-2">
            {localeToggle}
            <button
              onClick={() => setMobileOpen(true)}
              className="grid size-10 place-items-center rounded-lg text-ink transition hover:bg-white lg:hidden"
              aria-label="Open menu"
              aria-expanded={mobileOpen}
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 animate-fade-in bg-ink/40 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 right-0 flex w-[86%] max-w-sm animate-in slide-in-from-right flex-col bg-white shadow-lift duration-300">
            {/* Header */}
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
              <Logo />
              <button
                onClick={() => setMobileOpen(false)}
                className="grid size-9 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100"
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              {user && (
                <div className="mb-5 flex items-center gap-3 rounded-2xl border border-line bg-canvas/60 p-3.5">
                  <Avatar name={user.name} src={user.avatarUrl} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>
                </div>
              )}

              <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Explore
              </p>
              <nav className="space-y-0.5">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-medium text-slate-700 transition hover:bg-brand-50 hover:text-brand"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-canvas text-slate-500">
                      {link.icon}
                    </span>
                    {link.label}
                    <ChevronRight className="ml-auto size-4 text-slate-300" />
                  </Link>
                ))}
              </nav>

              <div className="my-5 h-px bg-line" />

              {user ? (
                <>
                  <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Your account
                  </p>
                  <div className="space-y-0.5">
                    <Link
                      href={dashboardPath(user)}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-medium text-slate-700 transition hover:bg-brand-50 hover:text-brand"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand">
                        <LayoutDashboard className="size-4" />
                      </span>
                      Dashboard
                    </Link>
                    <Link
                      href="/dashboard/messages"
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-medium text-slate-700 transition hover:bg-brand-50 hover:text-brand"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-canvas text-slate-500">
                        <Mail className="size-4" />
                      </span>
                      Messages
                      {unreadCount > 0 && (
                        <span className="ml-auto rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-[#3A260B]">
                          {unreadCount > 9 ? "9+" : unreadCount}
                        </span>
                      )}
                    </Link>
                    <Link
                      href="/account"
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-medium text-slate-700 transition hover:bg-brand-50 hover:text-brand"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-canvas text-slate-500">
                        <UserIcon className="size-4" />
                      </span>
                      Account settings
                    </Link>
                    <form action={logoutAction}>
                      <button className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[15px] font-medium text-red-600 transition hover:bg-red-50">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-red-50 text-red-600">
                          <LogOut className="size-4" />
                        </span>
                        Sign out
                      </button>
                    </form>
                  </div>
                </>
              ) : (
                <div className="space-y-2.5">
                  <Button asChild className="w-full" size="lg">
                    <Link href="/register">Create free account</Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full" size="lg">
                    <Link href="/login">Log in</Link>
                  </Button>
                </div>
              )}
            </div>

            <div className="shrink-0 space-y-3 border-t border-line p-4">
              <Button asChild variant="gold" className="w-full" size="lg">
                <Link href="/register?role=LANDLORD">List your property</Link>
              </Button>
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Language
                </span>
                {localeToggle}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
