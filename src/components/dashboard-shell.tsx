"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgeCheck,
  Bell,
  Building2,
  CalendarClock,
  ChevronRight,
  CreditCard,
  Heart,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Plus,
  ScrollText,
  Search,
  Settings,
  ShieldCheck,
  Star,
  UserRound,
  Wallet,
  X,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { Avatar } from "@/components/ui/avatar";
import type { SessionUser } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/server/actions/auth";

type NavItem = { label: string; href: string; icon: React.ElementType; badge?: number };

function navFor(role: string, unread: number, pendingViewings: number): NavItem[] {
  if (role === "LANDLORD") {
    return [
      { label: "Overview", href: "/landlord", icon: LayoutDashboard },
      { label: "My listings", href: "/landlord/listings", icon: Building2 },
      { label: "Add property", href: "/landlord/properties/new", icon: Plus },
      { label: "Inquiries", href: "/landlord/messages", icon: Mail, badge: unread },
      { label: "Viewing requests", href: "/landlord/viewings", icon: CalendarClock, badge: pendingViewings },
      { label: "Reviews", href: "/landlord/reviews", icon: Star },
      { label: "Billing & plans", href: "/landlord/plans", icon: CreditCard },
    ];
  }
  if (role === "ADMIN") {
    return [
      { label: "Overview", href: "/admin", icon: LayoutDashboard },
      { label: "Listings", href: "/admin/listings", icon: Building2 },
      { label: "Users", href: "/admin/users", icon: UserRound },
      { label: "Reports", href: "/admin/reports", icon: ShieldCheck },
      { label: "Verifications", href: "/admin/verifications", icon: BadgeCheck },
      { label: "Inbox", href: "/admin/inbox", icon: Mail },
      { label: "Revenue", href: "/admin/revenue", icon: Wallet },
      { label: "Categories", href: "/admin/categories", icon: Settings },
      { label: "Audit log", href: "/admin/audit", icon: ScrollText },
    ];
  }
  return [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Saved properties", href: "/dashboard/favorites", icon: Heart },
    { label: "Messages", href: "/dashboard/messages", icon: MessageSquare, badge: unread },
    { label: "Viewings", href: "/dashboard/viewings", icon: CalendarClock },
    { label: "Browse houses", href: "/properties", icon: Search },
    { label: "Notifications", href: "/notifications", icon: Bell },
  ];
}

export function DashboardShell({
  user,
  unreadCount = 0,
  pendingViewings = 0,
  children,
}: {
  user: SessionUser;
  unreadCount?: number;
  pendingViewings?: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const items = navFor(user.role, unreadCount, pendingViewings);

  React.useEffect(() => setOpen(false), [pathname]);
  React.useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const roleLabel =
    user.role === "LANDLORD" ? "Landlord account" : user.role === "ADMIN" ? "Administrator" : "Tenant account";

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-line px-5">
        <Logo />
        <button
          onClick={() => setOpen(false)}
          className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 lg:hidden"
          aria-label="Close menu"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="px-4 pt-5">
        <div className="flex items-center gap-3 rounded-xl bg-canvas p-3">
          <Avatar name={user.name} src={user.avatarUrl} size="md" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
            <p className="flex items-center gap-1 truncate text-[11px] text-slate-500">
              {user.role === "LANDLORD" && user.landlordVerified ? (
                <>
                  <ShieldCheck className="size-3 text-brand" /> Verified · {roleLabel}
                </>
              ) : (
                roleLabel
              )}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {items.map((item) => {
          const active =
            item.href === "/landlord" || item.href === "/dashboard" || item.href === "/admin"
              ? pathname === item.href
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors",
                active
                  ? "bg-brand text-white shadow-sm"
                  : "text-slate-600 hover:bg-canvas hover:text-ink",
              )}
            >
              <item.icon
                className={cn("size-4", active ? "text-white" : "text-slate-400 group-hover:text-brand")}
              />
              <span className="flex-1 truncate">{item.label}</span>
              {item.badge && item.badge > 0 ? (
                <span
                  className={cn(
                    "grid min-w-[20px] place-items-center rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                    active ? "bg-white/20 text-white" : "bg-gold text-[#3A260B]",
                  )}
                >
                  {item.badge > 9 ? "9+" : item.badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-line p-3">
        <Link
          href="/account"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium text-slate-600 transition hover:bg-canvas hover:text-ink"
        >
          <Settings className="size-4 text-slate-400" /> Account settings
        </Link>
        {user.role === "LANDLORD" && (
          <Link
            href={`/landlords/${user.id}`}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium text-slate-600 transition hover:bg-canvas hover:text-ink"
          >
            <UserRound className="size-4 text-slate-400" /> Public profile
          </Link>
        )}
        <form action={logoutAction}>
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13.5px] font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-600">
            <LogOut className="size-4 text-slate-400" /> Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] border-r border-line bg-white lg:block">
        {sidebar}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 animate-fade-in bg-ink/40 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[86%] max-w-[300px] animate-in slide-in-from-left bg-white shadow-lift duration-300">
            {sidebar}
          </div>
        </div>
      )}

      <div className="lg:pl-[260px]">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-line bg-white/85 px-4 backdrop-blur-lg sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen(true)}
              className="grid size-9 place-items-center rounded-lg text-ink hover:bg-canvas lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </button>
            <div className="flex items-center gap-2 text-[13px] text-slate-500">
              <span className="hidden sm:inline">RentLink</span>
              <ChevronRight className="hidden size-3.5 sm:inline" />
              <span className="font-medium text-ink">{roleLabel}</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {user.role !== "ADMIN" && (
              <Link
                href="/properties"
                className="hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium text-slate-600 transition hover:bg-canvas hover:text-brand sm:flex"
              >
                <Search className="size-4" /> Find a house
              </Link>
            )}
            <Link
              href="/notifications"
              className="relative grid size-9 place-items-center rounded-lg text-slate-500 transition hover:bg-canvas hover:text-ink"
              aria-label="Notifications"
            >
              <Bell className="size-[18px]" />
            </Link>
            <Link href="/account" aria-label="Account settings">
              <Avatar name={user.name} src={user.avatarUrl} size="sm" />
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
