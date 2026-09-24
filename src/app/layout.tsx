import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { QueryProvider } from "@/lib/query/provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Crazydou — AI Work Operating System",
    template: "%s — Crazydou",
  },
  description:
    "Automate. Build. Operate. With AI. Crazydou combines visual workflow automation, AI agents, models, and connectors into one work operating system.",
  metadataBase: new URL("https://crazydou.com"),
  openGraph: {
    title: "Crazydou — AI Work Operating System",
    description: "Automate. Build. Operate. With AI.",
    siteName: "Crazydou",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Crazydou — AI Work Operating System",
    description: "Automate. Build. Operate. With AI.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col bg-background text-foreground"
        suppressHydrationWarning
      >
        <ThemeProvider attribute="class" defaultTheme="light" forcedTheme="light" disableTransitionOnChange>
          <QueryProvider>
            {children}
            <Toaster position="bottom-right" richColors closeButton />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
