import type { Metadata } from "next";
import type { ReactNode } from "react";

// Own title/description (the audit tool flagged these pages sharing the
// homepage's) and out of the index — a login form isn't search content.
export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Crazydou workspace.",
  robots: { index: false, follow: false },
};

export default function LoginLayout({ children }: { children: ReactNode }) {
  return children;
}
