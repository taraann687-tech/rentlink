import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { MessagesView } from "@/components/messages/messages-view";

export const metadata: Metadata = { title: "Messages" };

export default async function TenantMessagesPage() {
  const user = await requireUser();

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Inbox"
        title="Messages"
        description="All your conversations with landlords in one secure place."
      />
      <MessagesView
        user={user}
        role={user.role === "LANDLORD" ? "LANDLORD" : "TENANT"}
        basePath="/dashboard/messages"
      />
    </div>
  );
}
