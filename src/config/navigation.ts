import type { LucideIcon } from "lucide-react";
import {
  Blocks,
  Bot,
  Boxes,
  Brain,
  Building2,
  Calendar,
  Cpu,
  Film,
  GraduationCap,
  Home,
  LayoutGrid,
  Library,
  LineChart,
  Megaphone,
  MessageSquare,
  Mic2,
  Plug,
  Play,
  Search,
  Settings,
  Sparkles,
  Target,
  Users,
  Wrench,
} from "lucide-react";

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
    label: "Home",
    items: [{ label: "Overview", href: "/dashboard", icon: Home }],
  },
  {
    label: "Build",
    items: [
      { label: "Automations", href: "/automations", icon: Boxes },
      { label: "Agents", href: "/agents", icon: Bot },
      { label: "Projects", href: "/projects", icon: LayoutGrid },
    ],
  },
  {
    label: "AI",
    items: [
      { label: "Assistant", href: "/assistant", icon: Sparkles },
      { label: "Models", href: "/models", icon: Cpu },
      { label: "Knowledge", href: "/knowledge", icon: Brain },
      { label: "Tools", href: "/tools", icon: Wrench },
    ],
  },
  {
    label: "Studios",
    items: [
      { label: "SEO", href: "/seo", icon: Search },
      { label: "Marketing", href: "/marketing", icon: Megaphone },
      { label: "Social", href: "/social", icon: Calendar },
      { label: "China", href: "/china", icon: Building2 },
      { label: "Media", href: "/media", icon: Film },
      { label: "Developer", href: "/developer", icon: Blocks },
    ],
  },
  {
    label: "Marketing",
    items: [
      { label: "Content Creator", href: "/social/create", icon: Sparkles },
      { label: "Competitors", href: "/competitors", icon: Target },
      { label: "Ads Manager", href: "/ads", icon: Megaphone },
      { label: "Content Calendar", href: "/content-calendar", icon: Calendar },
      { label: "Brand Center", href: "/brand", icon: Sparkles },
      { label: "Caption Engine", href: "/caption-generator", icon: MessageSquare },
      { label: "Voice Generator", href: "/voice", icon: Mic2 },
      { label: "Strategy Planner", href: "/strategy", icon: LineChart },
      { label: "Marketing AI", href: "/marketing-ai", icon: Sparkles },
    ],
  },
  {
    label: "Platform",
    items: [
      { label: "Apps", href: "/apps", icon: Plug },
      { label: "Connections", href: "/connections", icon: Plug },
      { label: "Runs", href: "/runs", icon: Play },
      { label: "Templates", href: "/templates", icon: Library },
    ],
  },
  {
    label: "Collaborate",
    items: [
      { label: "Team", href: "/team", icon: Users },
      { label: "Community", href: "/community", icon: GraduationCap },
      { label: "Experts", href: "/experts", icon: Sparkles },
    ],
  },
  {
    label: "Manage",
    items: [
      { label: "Usage", href: "/usage", icon: LineChart },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

export const MOBILE_NAV_ITEMS: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Home", href: "/dashboard", icon: Home },
  { label: "Build", href: "/automations", icon: Boxes },
  { label: "Runs", href: "/runs", icon: Play },
  { label: "AI", href: "/dashboard#ai", icon: Sparkles },
];
