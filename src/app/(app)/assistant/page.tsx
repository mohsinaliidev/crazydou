import type { Metadata } from "next";
import { AssistantChat } from "@/features/assistant/components/assistant-chat";

export const metadata: Metadata = { title: "Crazydou AI Assistant" };

export default function AssistantPage() {
  return <AssistantChat />;
}
