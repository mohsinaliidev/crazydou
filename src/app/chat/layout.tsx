import type { Metadata } from "next";
import type { ReactNode } from "react";

// Deliberately its own layout, not the (app) shell — no Sidebar/Topbar/
// CommandPalette/AiDrawer from the rest of the product. The chat module
// is a standalone experience, the same way chatgpt.com isn't nested
// inside some other app's chrome.
export const metadata: Metadata = {
  title: "Chat",
  robots: { index: false, follow: false },
};

export default function ChatLayout({ children }: { children: ReactNode }) {
  return children;
}
