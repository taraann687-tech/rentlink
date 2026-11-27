import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  Ban,
  CheckCircle2,
  Search,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/ui/avatar";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { Pagination } from "@/components/pagination";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { requireRole } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { adminUserAction } from "@/server/actions/admin";

export const metadata: Metadata = { title: "Manage users" };

const PAGE_SIZE = 15;

const TABS = [
  { key: "ALL", label: "All users" },
  { key: "TENANT", label: "Tenants" },
  { key: "LANDLORD", label: "Landlords" },
  { key: "ADMIN", label: "Admins" },
  { key: "SUSPENDED", label: "Suspended" },
] as const;

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; role?: string; page?: string; filter?: string }>;
}) {
  await requireRole("ADMIN");
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const roleParam = params.role ?? params.filter ?? "ALL";
  const role = TABS.some((tab) => tab.key === roleParam) ? roleParam : "ALL";
  const page = Math.max(1, Number(params.page ?? 1) || 1);

  const where = {
    ...(role === "SUSPENDED"
      ? { status: "SUSPENDED" }
      : role !== "ALL"
        ? { role }
        : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q } },
            { email: { contains: q } },
            { phone: { contains: q } },
          ],
        }
      : {}),
  };

  const [total, users, counts] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        landlordProfile: { select: { verified: true, businessName: true } },
        _count: { select: { properties: true, viewingsAsTenant: true, messages: true } },
      },
    }),
    prisma.user.groupBy({ by: ["role"], _count: { _all: true } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const countFor = (key: string) =>
    key === "ALL"
      ? counts.reduce((sum, row) => sum + row._count._all, 0)
      : key === "SUSPENDED"
        ? undefined
        : counts.find((row) => row.role === key)?._count._all ?? 0;

  const buildHref = (nextPage: number) => {
    const query = new URLSearchParams();
    if (q) query.set("q", q);
    if (role !== "ALL") query.set("role", role);
    query.set("page", String(nextPage));
    return `/admin/users?${query.toString()}`;
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="People"
        title="Users"
        description="Search accounts, verify landlords and suspend anyone abusing the platform."
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total accounts", value: countFor("ALL") },
          { label: "Tenants", value: countFor("TENANT") },
          { label: "Landlords", value: countFor("LANDLORD") },
          { label: "Admins", value: countFor("ADMIN") },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-line bg-white p-3.5 shadow-card">
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              {stat.label}
            </p>
            <p className="mt-1 font-display text-xl font-bold text-ink">{stat.value ?? 0}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-3.5 shadow-card lg:flex-row lg:items-center">
        <form method="get" className="flex flex-1 items-center gap-2">
          {role !== "ALL" && <input type="hidden" name="role" value={role} />}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              name="q"
              defaultValue={q}
              placeholder="Search name, email or phone…"
              className="pl-10"
              aria-label="Search users"
            />
          </div>
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>

        <div className="no-scrollbar flex gap-1 overflow-x-auto">
          {TABS.map((tab) => (
            <Link
              key={tab.key}
              href={`/admin/users?${new URLSearchParams({
                ...(q ? { q } : {}),
                ...(tab.key !== "ALL" ? { role: tab.key } : {}),
              }).toString()}`}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-[12.5px] font-medium transition ${
                role === tab.key
                  ? "bg-brand text-white"
                  : "text-slate-600 hover:bg-canvas hover:text-ink"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>
      </div>

      {users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users match this view"
          description="Try a different search term or role filter."
        />
      ) : (
        <div className="space-y-3">
          {users.map((user) => {
            const verified = Boolean(user.landlordProfile?.verified);
            return (
              <article key={user.id} className="rounded-2xl border border-line bg-white p-4 shadow-card">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <Avatar name={user.name} src={user.avatarUrl} size="md" />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-[13.5px] font-semibold text-ink">{user.name}</p>
                      <Badge
                        tone={
                          user.role === "ADMIN" ? "dark" : user.role === "LANDLORD" ? "brand" : "slate"
                        }
                      >
                        {user.role.toLowerCase()}
                      </Badge>
                      {user.status === "SUSPENDED" && <Badge tone="red">Suspended</Badge>}
                      {verified && (
                        <Badge tone="green">
                          <BadgeCheck className="size-3" /> Verified
                        </Badge>
                      )}
                    </div>

                    <p className="mt-0.5 text-[12px] text-slate-500">
                      {user.email}
                      {user.phone ? ` · ${user.phone}` : ""}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-slate-400">
                      Joined {formatDate(user.createdAt)}
                      {user.role === "LANDLORD"
                        ? ` · ${user._count.properties} listing${user._count.properties === 1 ? "" : "s"}`
                        : ` · ${user._count.viewingsAsTenant} viewing${user._count.viewingsAsTenant === 1 ? "" : "s"}`}
                      {user.landlordProfile?.businessName
                        ? ` · ${user.landlordProfile.businessName}`
                        : ""}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {user.role === "LANDLORD" && (
                        <ConfirmSubmit
                          action={adminUserAction}
                          fields={{
                            userId: user.id,
                            action: verified ? "unverify_landlord" : "verify_landlord",
                          }}
                          confirmText={
                            verified
                              ? "Remove verification from this landlord?"
                              : "Mark this landlord as verified?"
                          }
                          variant={verified ? "outline" : "default"}
                        >
                          <ShieldCheck className="size-3.5" />
                          {verified ? "Remove verification" : "Verify landlord"}
                        </ConfirmSubmit>
                      )}

                      {user.status === "SUSPENDED" ? (
                        <ConfirmSubmit
                          action={adminUserAction}
                          fields={{ userId: user.id, action: "activate" }}
                          confirmText="Reactivate this account?"
                          variant="outline"
                        >
                          <CheckCircle2 className="size-3.5" /> Reactivate
                        </ConfirmSubmit>
                      ) : (
                        user.role !== "ADMIN" && (
                          <ConfirmSubmit
                            action={adminUserAction}
                            fields={{ userId: user.id, action: "suspend" }}
                            confirmText="Suspend this account? They will be signed out immediately."
                            variant="ghost"
                          >
                            <Ban className="size-3.5 text-red-500" /> Suspend
                          </ConfirmSubmit>
                        )
                      )}

                      {user.role === "LANDLORD" && (
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/landlords/${user.id}`} target="_blank">
                            <UserRound className="size-3.5" /> Public profile
                          </Link>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </div>
  );
}
