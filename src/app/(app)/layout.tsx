import { requireUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { DashboardShell } from "@/components/dashboard-shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  const [unreadCount, pendingViewings] = await Promise.all([
    prisma.message.count({
      where: {
        readAt: null,
        senderId: { not: user.id },
        conversation: { OR: [{ tenantId: user.id }, { landlordId: user.id }] },
      },
    }),
    user.role === "LANDLORD"
      ? prisma.viewing.count({ where: { landlordId: user.id, status: "PENDING" } })
      : Promise.resolve(0),
  ]);

  return (
    <DashboardShell
      user={user}
      unreadCount={unreadCount}
      pendingViewings={pendingViewings}
    >
      {children}
    </DashboardShell>
  );
}
