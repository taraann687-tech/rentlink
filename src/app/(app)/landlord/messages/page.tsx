import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { MessagesView } from "@/components/messages/messages-view";

export const metadata: Metadata = { title: "Tenant inquiries" };

export default async function LandlordMessagesPage() {
  const user = await requireUser();

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Inbox"
        title="Tenant inquiries"
        description="Reply quickly — listings with fast responses get significantly more viewings."
      />
      <MessagesView user={user} role="LANDLORD" basePath="/landlord/messages" />
    </div>
  );
}
