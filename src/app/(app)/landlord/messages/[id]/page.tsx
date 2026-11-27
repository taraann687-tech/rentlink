import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { MessagesView } from "@/components/messages/messages-view";

export const metadata: Metadata = { title: "Conversation" };

export default async function LandlordConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();

  return (
    <MessagesView
      user={user}
      role="LANDLORD"
      conversationId={id}
      basePath="/landlord/messages"
    />
  );
}
