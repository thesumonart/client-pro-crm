import {
  Bell,
  Building2,
  Calendar,
  CreditCard,
  FileText,
  Folder,
  Globe,
  Handshake,
  Languages,
  LayoutDashboard,
  type LucideIcon,
  MessageSquare,
  Palette,
  Settings,
  Shield,
  Target,
  TrendingUp,
  User,
  Users,
  UsersRound,
} from "lucide-react";

export interface NavChild {
  label: string;
  href: string;
  icon?: LucideIcon;
}

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badgeKey?: "tasks" | "messages" | "notifications";
  children?: NavChild[];
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Workspace",
    items: [
      { label: "Customers", href: "/customers", icon: Users },
      { label: "Leads", href: "/leads", icon: Target },
      { label: "Deals", href: "/deals", icon: Handshake },
      { label: "Calendar", href: "/calendar", icon: Calendar },
      { label: "Tasks", href: "/tasks", icon: FileText, badgeKey: "tasks" },
    ],
  },
  {
    title: "Organization",
    items: [
      { label: "Team", href: "/team", icon: UsersRound },
      { label: "Reports", href: "/reports", icon: TrendingUp },
      { label: "Documents", href: "/documents", icon: Folder },
      {
        label: "Messages",
        href: "/messages",
        icon: MessageSquare,
        badgeKey: "messages",
      },
    ],
  },
  {
    items: [
      {
        label: "Settings",
        href: "/settings",
        icon: Settings,
        children: [
          { label: "General", href: "/settings?tab=general", icon: Globe },
          { label: "Profile", href: "/settings?tab=profile", icon: User },
          { label: "Security", href: "/settings?tab=security", icon: Shield },
          {
            label: "Appearance",
            href: "/settings?tab=appearance",
            icon: Palette,
          },
          {
            label: "Notifications",
            href: "/settings?tab=notifications",
            icon: Bell,
          },
          {
            label: "Language",
            href: "/settings?tab=language",
            icon: Languages,
          },
          { label: "Billing", href: "/settings?tab=billing", icon: CreditCard },
          {
            label: "Organization",
            href: "/settings?tab=organization",
            icon: Building2,
          },
        ],
      },
    ],
  },
];
