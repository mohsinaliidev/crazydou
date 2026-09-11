import { createElement } from "react";
import {
  AudioLines,
  BarChart3,
  Blocks,
  Bot,
  BookImage,
  Brain,
  ClipboardCheck,
  Clock,
  Cpu,
  Database,
  Filter,
  FileSearch,
  FileText,
  FlaskConical,
  Gauge,
  GitBranch,
  GitPullRequest,
  Globe,
  HardDrive,
  Hourglass,
  Image,
  Languages,
  ListTree,
  Mail,
  Megaphone,
  MessageCircle,
  MessageSquare,
  MousePointerClick,
  OctagonX,
  Puzzle,
  Repeat,
  RotateCcw,
  Search,
  Share2,
  ShieldAlert,
  Shuffle,
  ShoppingBag,
  Sparkles,
  Split,
  Table,
  Target,
  TrendingUp,
  UserCheck,
  Video,
  Wallet,
  Webhook,
  Wrench,
  type LucideIcon,
} from "lucide-react";

/**
 * Interface icons resolve through Lucide (this map). Brand logos (GitHub,
 * Facebook, Instagram, LinkedIn, X, YouTube — removed from this Lucide
 * version entirely) fall back to a neutral generic icon until Simple
 * Icons/local SVG brand assets are added — see skills/ui-design-system/SKILL.md.
 */
export const ICON_REGISTRY: Record<string, LucideIcon> = {
  MousePointerClick,
  Webhook,
  GitBranch,
  Split,
  Clock,
  Globe,
  Bot,
  Sparkles,
  ListTree,
  FileText,
  Image,
  Video,
  AudioLines,
  Search,
  ClipboardCheck,
  FileSearch,
  TrendingUp,
  Megaphone,
  Target,
  Share2,
  Languages,
  MessageCircle,
  BookImage,
  FlaskConical,
  GitPullRequest,
  Shuffle,
  Table,
  UserCheck,
  Mail,
  MessageSquare,
  HardDrive,
  ShoppingBag,
  Cpu,
  Database,
  Gauge,
  BarChart3,
  Wallet,
  Brain,
  Filter,
  Hourglass,
  OctagonX,
  Puzzle,
  Repeat,
  RotateCcw,
  ShieldAlert,
  Wrench,
  // Brand fallbacks (Phase 2: replace with Simple Icons / local SVG assets)
  Github: GitBranch,
  Facebook: Share2,
  Instagram: Share2,
  Linkedin: Share2,
  Twitter: Share2,
  Youtube: Video,
};

export function resolveIcon(name: string): LucideIcon {
  return ICON_REGISTRY[name] ?? Blocks;
}

/**
 * Renders a registry icon via createElement rather than a JSX tag bound to
 * a variable — the icon name is only known at runtime, and the
 * react-hooks/static-components rule (React Compiler) disallows using a
 * dynamically-resolved value as a JSX component tag, even when memoized.
 */
export function renderIcon(
  name: string,
  props?: { className?: string; "aria-hidden"?: boolean | "true" | "false" },
) {
  return createElement(resolveIcon(name), props);
}
