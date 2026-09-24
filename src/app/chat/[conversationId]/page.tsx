import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ChatApp } from "@/features/chat/components/chat-app";

export default async function ChatConversationPage({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { conversationId } = await params;

  return (
    <ChatApp
      userName={session.user.name ?? session.user.email ?? "You"}
      initialConversationId={conversationId}
    />
  );
}
