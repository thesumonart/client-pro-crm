"use client";

import { ChevronDown, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import * as React from "react";
import { Tooltip } from "@/components/ui/popover";
import { useCollection } from "@/hooks/use-storage";
import { KEYS } from "@/lib/storage";
import type { ChatMessage, Task } from "@/lib/types";
import { cn } from "@/lib/utils";
import { NAV_SECTIONS, type NavItem } from "./nav-config";
import { useShell } from "./shell-context";

/* ─────────────────────────────────────────────
   Theme-aware logo
───────────────────────────────────────────── */
function SidebarLogo({ isCollapsed }: { isCollapsed: boolean }) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  if (isCollapsed) {
    return (
      <Image
        src="/client-pro-logo-mark.png"
        alt="ClientPro"
        width={1254}
        height={1254}
        className="size-12 shrink-0 object-contain"
        priority
      />
    );
  }

  // While not mounted (SSR / hydration), render a neutral placeholder so
  // layout doesn't shift. Once mounted, show the theme-correct variant.
  const logoSrc =
    mounted && resolvedTheme === "dark"
      ? "/client-pro-white.png"
      : "/client-pro-black.png";

  return (
    <Image
      src={logoSrc}
      alt="ClientPro"
      width={1774}
      height={887}
      className="h-20 w-auto object-contain"
      priority
    />
  );
}

/* ─────────────────────────────────────────────
   Sidebar root
───────────────────────────────────────────── */
export function Sidebar({ mobile = false }: { mobile?: boolean }) {
  const { collapsed, toggleCollapsed, setMobileOpen } = useShell();
  const isCollapsed = collapsed && !mobile;

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200 ease-out",
        isCollapsed ? "w-16" : "w-64",
      )}
    >
      {/* Logo */}
      <div
        className={cn(
          "flex h-16 shrink-0 items-center gap-2 px-4",
          isCollapsed && "justify-center px-0",
        )}
      >
        <Link
          href="/dashboard"
          onClick={() => setMobileOpen(false)}
          className="flex items-center"
        >
          <SidebarLogo isCollapsed={isCollapsed} />
        </Link>
      </div>

      {/* Nav */}
      <nav
        className={cn(
          "flex-1 space-y-4 overflow-y-auto py-2 scrollbar-thin",
          isCollapsed ? "px-2" : "px-3",
        )}
      >
        {NAV_SECTIONS.map((section, i) => (
          <div key={section.title ?? `sec-${i}`} className="space-y-1">
            {section.title && !isCollapsed && (
              <p className="px-2 pb-1 pt-2 text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
                {section.title}
              </p>
            )}
            {section.items.map((item) => (
              <React.Suspense key={item.href} fallback={null}>
                <SidebarLink item={item} collapsed={isCollapsed} />
              </React.Suspense>
            ))}
          </div>
        ))}
      </nav>

      {/* Collapse toggle (desktop only) */}
      {!mobile && (
        <div className="shrink-0 border-t border-sidebar-border p-3">
          <button
            type="button"
            onClick={toggleCollapsed}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="size-4" />
            ) : (
              <PanelLeftClose className="size-4" />
            )}
            {!isCollapsed && <span>Collapse</span>}
          </button>
        </div>
      )}
    </aside>
  );
}

/* ─────────────────────────────────────────────
   Individual nav link (with optional children)
───────────────────────────────────────────── */
function SidebarLink({
  item,
  collapsed,
}: {
  item: NavItem;
  collapsed: boolean;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { setMobileOpen } = useShell();

  const hasChildren = Boolean(item.children && item.children.length > 0);

  // Active when pathname matches this item exactly or starts with its path.
  const isParentActive =
    pathname === item.href || pathname.startsWith(`${item.href}/`);

  // For query-param child routes (e.g. /settings?tab=…) find the matching child.
  const activeChildHref = React.useMemo<string | null>(() => {
    if (!hasChildren) return null;
    const currentTab = searchParams.get("tab");
    for (const child of item.children ?? []) {
      try {
        const childUrl = new URL(child.href, "http://localhost");
        const childTab = childUrl.searchParams.get("tab");
        if (
          pathname === childUrl.pathname &&
          (childTab === null || childTab === currentTab)
        ) {
          return child.href;
        }
      } catch {
        // ignore malformed hrefs
      }
    }
    return null;
  }, [item.children, hasChildren, pathname, searchParams]);

  const active = isParentActive;

  // Start expanded whenever the parent route is active.
  const [expanded, setExpanded] = React.useState(
    () => isParentActive && hasChildren,
  );

  // Stay expanded when navigating to/from a parent route.
  React.useEffect(() => {
    if (isParentActive && hasChildren) {
      setExpanded(true);
    }
  }, [isParentActive, hasChildren]);

  const { data: tasks } = useCollection<Task>(KEYS.tasks);
  const { data: messages } = useCollection<ChatMessage>(KEYS.messages);

  let badge = 0;
  if (item.badgeKey === "tasks")
    badge = tasks.filter((t) => t.status !== "done" && !t.archived).length;
  if (item.badgeKey === "messages")
    badge = messages.filter((m) => !m.read && m.senderId !== "me").length;

  const Icon = item.icon;

  const linkInner = (
    <>
      <Icon className={cn("size-4.5 shrink-0", active ? "text-primary" : "")} />
      {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
      {!collapsed && badge > 0 && (
        <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-medium text-primary-foreground">
          {badge}
        </span>
      )}
    </>
  );

  const linkClass = cn(
    "group relative flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors",
    collapsed && "justify-center px-0",
    active
      ? "bg-sidebar-accent text-foreground"
      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-foreground",
  );

  // For parent items with children: navigate to the first child and expand the submenu.
  // For leaf items: navigate and close the mobile sidebar.
  const handleClick = () => {
    if (hasChildren && !collapsed) {
      // Always expand — navigation is handled by linkHref pointing to first child.
      setExpanded(true);
    } else {
      setMobileOpen(false);
    }
  };

  // In expanded mode, clicking a parent navigates to its first child's href
  // (e.g. Settings → /settings?tab=general) instead of the bare parent href.
  const linkHref =
    hasChildren && !collapsed ? (item.children![0].href ?? item.href) : item.href;

  const linkEl = (
    <div className={cn("relative flex w-full items-center", !collapsed && hasChildren && "gap-0")}>
      <Link href={linkHref} onClick={handleClick} className={cn(linkClass, !collapsed && hasChildren && "flex-1 pr-1")}>
        {active && (
          <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r-full bg-primary" />
        )}
        {linkInner}
      </Link>
      {/* Chevron toggle — independently collapses/expands the sub-items */}
      {!collapsed && hasChildren && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setExpanded((v) => !v);
          }}
          aria-label={expanded ? "Collapse sub-menu" : "Expand sub-menu"}
          className={cn(
            "flex shrink-0 items-center justify-center rounded-md p-2 text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground",
            active && "text-foreground",
          )}
        >
          <ChevronDown
            className={cn(
              "size-4 transition-transform duration-200",
              expanded && "rotate-180",
            )}
          />
        </button>
      )}
    </div>
  );

  // ── Expanded children ──
  const expandedChildren = hasChildren && expanded && !collapsed && (
    <div className="ml-4 mt-1 space-y-0.5 border-l border-sidebar-border pl-3">
      {item.children?.map((child) => {
        const ChildIcon = child.icon;
        const isChildActive = child.href === activeChildHref;
        return (
          <Link
            key={child.href}
            href={child.href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm transition-colors",
              isChildActive
                ? "bg-sidebar-accent font-medium text-foreground"
                : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
            )}
          >
            {ChildIcon && (
              <ChildIcon
                className={cn(
                  "size-3.5 shrink-0",
                  isChildActive ? "text-primary" : "text-muted-foreground",
                )}
              />
            )}
            <span className="truncate">{child.label}</span>
          </Link>
        );
      })}
    </div>
  );

  return (
    <div>
      {collapsed ? (
        <Tooltip content={item.label} side="right" strategy="fixed">
          {linkEl}
        </Tooltip>
      ) : (
        linkEl
      )}
      {/* Only show expanded children in expanded mode; collapsed sidebar shows no submenu */}
      {expandedChildren}
    </div>
  );
}
