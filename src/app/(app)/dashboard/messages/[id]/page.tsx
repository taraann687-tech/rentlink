import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { MessagesView } from "@/components/messages/messages-view";

export const metadata: Metadata = { title: "Conversation" };

export default async function TenantConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();

  return (
    <div className="space-y-4">
      <MessagesView
        user={user}
        role={user.role === "LANDLORD" ? "LANDLORD" : "TENANT"}
        conversationId={id}
        basePath="/dashboard/messages"
      />
    </div>
  );
}
