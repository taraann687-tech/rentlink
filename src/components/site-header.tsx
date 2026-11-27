import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { HeaderNav } from "@/components/header-nav";
import { LocaleToggle } from "@/components/locale-toggle";

export async function SiteHeader() {
  const user = await getCurrentUser();

  let unreadCount = 0;
  if (user) {
    unreadCount = await prisma.message.count({
      where: {
        readAt: null,
        senderId: { not: user.id },
        conversation: {
          OR: [{ tenantId: user.id }, { landlordId: user.id }],
        },
      },
    });
  }

  return <HeaderNav user={user} unreadCount={unreadCount} localeToggle={<LocaleToggle />} />;
}
