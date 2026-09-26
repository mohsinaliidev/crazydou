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
    default: "Crazydou — SEO & Social Media Automation",
    template: "%s — Crazydou",
  },
  description:
    "Self-hosted SEO and social media automation: real site crawls, keyword research, and AI-generated content — plus a ChatGPT-style assistant, all on models you host yourself.",
  metadataBase: new URL("https://crazydou.com"),
  openGraph: {
    title: "Crazydou — SEO & Social Media Automation",
    description: "Self-hosted SEO and social automation, with a chat assistant built in.",
    siteName: "Crazydou",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Crazydou — SEO & Social Media Automation",
    description: "Self-hosted SEO and social automation, with a chat assistant built in.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col bg-background text-foreground"
        suppressHydrationWarning
      >
        <ThemeProvider attribute="class" defaultTheme="dark" forcedTheme="dark" disableTransitionOnChange>
          <QueryProvider>
            {children}
            <Toaster position="bottom-right" theme="dark" richColors closeButton />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
