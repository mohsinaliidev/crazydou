import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ChatApp } from "@/features/chat/components/chat-app";

export default async function ChatPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <ChatApp
      userName={session.user.name ?? session.user.email ?? "You"}
      initialConversationId={null}
    />
  );
}
