import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ChatApp } from "@/features/chat/components/chat-app";

// One optional catch-all route serves /chat and /chat/<id> so switching
// conversations never remounts the chat (which would drop an in-flight reply).
export default async function ChatPage({ params }: { params: Promise<{ conversationId?: string[] }> }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { conversationId } = await params;

  return (
    <ChatApp
      userName={session.user.name ?? session.user.email ?? "You"}
      userEmail={session.user.email ?? ""}
      initialConversationId={conversationId?.[0] ?? null}
    />
  );
}
