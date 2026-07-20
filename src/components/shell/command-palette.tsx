"use client";

import {
  Calendar,
  CornerDownLeft,
  FileText,
  Folder,
  Handshake,
  LayoutDashboard,
  Plus,
  Search,
  Target,
  Users,
  UsersRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";
import { createPortal } from "react-dom";
import { Avatar } from "@/components/ui/avatar";
import { Kbd } from "@/components/ui/kbd";
import { useEscapeKey, useLockBodyScroll } from "@/hooks/use-dom";
import { useCollection, useLocalValue } from "@/hooks/use-storage";
import { KEYS, setParsedItem } from "@/lib/storage";
import type {
  CrmDocument,
  Customer,
  Deal,
  Lead,
  Task,
  TeamMember,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { useShell } from "./shell-context";

interface Result {
  id: string;
  label: string;
  sub?: string;
  icon: React.ReactNode;
  href: string;
  group: string;
}

const QUICK_LINKS: Result[] = [
  {
    id: "nav-dash",
    label: "Dashboard",
    icon: <LayoutDashboard />,
    href: "/dashboard",
    group: "Navigation",
  },
  {
    id: "nav-cust",
    label: "Customers",
    icon: <Users />,
    href: "/customers",
    group: "Navigation",
  },
  {
    id: "nav-leads",
    label: "Leads",
    icon: <Target />,
    href: "/leads",
    group: "Navigation",
  },
  {
    id: "nav-deals",
    label: "Deals",
    icon: <Handshake />,
    href: "/deals",
    group: "Navigation",
  },
  {
    id: "nav-cal",
    label: "Calendar",
    icon: <Calendar />,
    href: "/calendar",
    group: "Navigation",
  },
  {
    id: "nav-tasks",
    label: "Tasks",
    icon: <FileText />,
    href: "/tasks",
    group: "Navigation",
  },
  {
    id: "nav-team",
    label: "Team",
    icon: <UsersRound />,
    href: "/team",
    group: "Navigation",
  },
  {
    id: "nav-docs",
    label: "Documents",
    icon: <Folder />,
    href: "/documents",
    group: "Navigation",
  },
];

const QUICK_ACTIONS: Result[] = [
  {
    id: "act-cust",
    label: "Add new customer",
    icon: <Plus />,
    href: "/customers?new=1",
    group: "Actions",
  },
  {
    id: "act-lead",
    label: "Create new lead",
    icon: <Plus />,
    href: "/leads?new=1",
    group: "Actions",
  },
  {
    id: "act-deal",
    label: "Create new deal",
    icon: <Plus />,
    href: "/deals?new=1",
    group: "Actions",
  },
  {
    id: "act-task",
    label: "Create new task",
    icon: <Plus />,
    href: "/tasks?new=1",
    group: "Actions",
  },
];

export function CommandPalette() {
  const { commandOpen, setCommandOpen } = useShell();
  const router = useRouter();
  const [mounted, setMounted] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [debouncedQuery, setDebouncedQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const listRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => setMounted(true), []);
  useLockBodyScroll(commandOpen);
  useEscapeKey(() => setCommandOpen(false), commandOpen);

  const { data: customers } = useCollection<Customer>(KEYS.customers);
  const { data: leads } = useCollection<Lead>(KEYS.leads);
  const { data: deals } = useCollection<Deal>(KEYS.deals);
  const { data: tasks } = useCollection<Task>(KEYS.tasks);
  const { data: documents } = useCollection<CrmDocument>(KEYS.documents);
  const { data: team } = useCollection<TeamMember>(KEYS.team);
  const [recent, setRecent] = useLocalValue<string[]>(KEYS.recentSearches, []);

  React.useEffect(() => {
    if (commandOpen) {
      setQuery("");
      setDebouncedQuery("");
      setActive(0);
    }
  }, [commandOpen]);

  React.useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 150);
    return () => clearTimeout(t);
  }, [query]);

  const results = React.useMemo<Result[]>(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return [...QUICK_ACTIONS, ...QUICK_LINKS];
    const out: Result[] = [];
    const push = (arr: Result[]) => out.push(...arr);

    push(
      customers
        .filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.company.toLowerCase().includes(q),
        )
        .slice(0, 5)
        .map((c) => ({
          id: c.id,
          label: c.name,
          sub: c.company,
          icon: <Avatar name={c.name} colorIndex={c.avatarColor} size="xs" />,
          href: `/customers/${c.id}`,
          group: "Customers",
        })),
    );
    push(
      leads
        .filter(
          (l) =>
            l.name.toLowerCase().includes(q) ||
            l.company.toLowerCase().includes(q),
        )
        .slice(0, 4)
        .map((l) => ({
          id: l.id,
          label: l.name,
          sub: l.company,
          icon: <Target />,
          href: "/leads",
          group: "Leads",
        })),
    );
    push(
      deals
        .filter((d) => d.title.toLowerCase().includes(q))
        .slice(0, 4)
        .map((d) => ({
          id: d.id,
          label: d.title,
          sub: d.company,
          icon: <Handshake />,
          href: "/deals",
          group: "Deals",
        })),
    );
    push(
      tasks
        .filter((t) => t.title.toLowerCase().includes(q))
        .slice(0, 4)
        .map((t) => ({
          id: t.id,
          label: t.title,
          icon: <FileText />,
          href: "/tasks",
          group: "Tasks",
        })),
    );
    push(
      documents
        .filter((d) => d.name.toLowerCase().includes(q))
        .slice(0, 3)
        .map((d) => ({
          id: d.id,
          label: d.name,
          icon: <Folder />,
          href: "/documents",
          group: "Documents",
        })),
    );
    push(
      team
        .filter((m) => m.name.toLowerCase().includes(q))
        .slice(0, 3)
        .map((m) => ({
          id: m.id,
          label: m.name,
          sub: m.jobTitle,
          icon: <Avatar name={m.name} colorIndex={m.avatarColor} size="xs" />,
          href: `/team/${m.id}`,
          group: "Team",
        })),
    );
    push(QUICK_LINKS.filter((l) => l.label.toLowerCase().includes(q)));
    return out;
  }, [debouncedQuery, customers, leads, deals, tasks, documents, team]);

  const grouped = React.useMemo(() => {
    const map = new Map<string, Result[]>();
    for (const r of results) {
      const group = map.get(r.group) ?? [];
      group.push(r);
      map.set(r.group, group);
    }
    return [...map.entries()];
  }, [results]);

  const select = (r: Result) => {
    if (query.trim()) {
      const next = [
        query.trim(),
        ...recent.filter((x) => x !== query.trim()),
      ].slice(0, 6);
      setParsedItem(KEYS.recentSearches, next);
      setRecent(next);
    }
    setCommandOpen(false);
    router.push(r.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      select(results[active]);
    }
  };

  React.useEffect(() => {
    const el = listRef.current?.querySelector(`[data-index="${active}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!mounted || !commandOpen) return null;

  let runningIndex = -1;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[12vh]">
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
        onClick={() => setCommandOpen(false)}
        aria-hidden
      />
      <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-xl border border-border bg-popover shadow-lg motion-safe:animate-[enter_150ms_ease-out]">
        <div className="flex items-center gap-2 border-b border-border px-4">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Search customers, deals, tasks, or jump to…"
            className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <Kbd>Esc</Kbd>
        </div>

        <div
          ref={listRef}
          className="max-h-[52vh] overflow-y-auto scrollbar-thin p-2"
        >
          {!query && recent.length > 0 && (
            <div className="mb-1">
              <p className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                Recent searches
              </p>
              <div className="flex flex-wrap gap-1.5 px-2 pb-2">
                {recent.map((r) => (
                  <button
                    type="button"
                    key={r}
                    onClick={() => setQuery(r)}
                    className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-10 text-center">
              <Search className="size-6 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                No results for “{debouncedQuery}”
              </p>
            </div>
          )}

          {grouped.map(([group, items]) => (
            <div key={group} className="mb-1">
              <p className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                {group}
              </p>
              {items.map((r) => {
                runningIndex++;
                const idx = runningIndex;
                return (
                  <button
                    type="button"
                    key={r.id}
                    data-index={idx}
                    onMouseEnter={() => setActive(idx)}
                    onClick={() => select(r)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left text-sm transition-colors [&_svg]:size-4 [&_svg]:text-muted-foreground",
                      active === idx ? "bg-accent" : "hover:bg-accent/60",
                    )}
                  >
                    <span className="flex size-6 shrink-0 items-center justify-center">
                      {r.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">
                        {r.label}
                      </span>
                      {r.sub && (
                        <span className="block truncate text-xs text-muted-foreground">
                          {r.sub}
                        </span>
                      )}
                    </span>
                    {active === idx && (
                      <CornerDownLeft className="size-3.5 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3 border-t border-border px-4 py-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd> navigate
          </span>
          <span className="flex items-center gap-1">
            <Kbd>↵</Kbd> select
          </span>
          <span className="ml-auto flex items-center gap-1">
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd> toggle
          </span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
