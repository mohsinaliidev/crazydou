import type { LucideIcon } from "lucide-react";
import { MessageSquare, Search, Settings, Sparkles } from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    label: "Work",
    items: [
      { label: "Chat", href: "/chat", icon: MessageSquare },
      { label: "SEO Studio", href: "/seo", icon: Search },
      { label: "Social Studio", href: "/social", icon: Sparkles },
    ],
  },
  {
    label: "Manage",
    items: [{ label: "Settings", href: "/settings", icon: Settings }],
  },
];

export const MOBILE_NAV_ITEMS: NavItem[] = [
  { label: "Chat", href: "/chat", icon: MessageSquare },
  { label: "SEO", href: "/seo", icon: Search },
  { label: "Social", href: "/social", icon: Sparkles },
  { label: "Settings", href: "/settings", icon: Settings },
];
