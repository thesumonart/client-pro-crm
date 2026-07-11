"use client";

import {
  Bell,
  CircleHelp,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dropdown,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
} from "@/components/ui/dropdown";
import { Kbd } from "@/components/ui/kbd";
import { toast } from "@/components/ui/toast";
import { useCollection, useLocalValue } from "@/hooks/use-storage";
import { KEYS } from "@/lib/storage";
import type { AppNotification, UserProfile } from "@/lib/types";
import { timeAgo } from "@/lib/utils";
import { useShell } from "./shell-context";
import { ThemeToggle } from "./theme-toggle";

export function Topbar() {
  const { setMobileOpen, setCommandOpen } = useShell();
  const router = useRouter();
  const { data: notifications } = useCollection<AppNotification>(
    KEYS.notifications,
  );
  const [profile] = useLocalValue<UserProfile | null>(KEYS.profile, null);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-border bg-background/80 px-4 backdrop-blur">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={() => setMobileOpen(true)}
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </Button>

      {/* Search trigger */}
      <button
        type="button"
        onClick={() => setCommandOpen(true)}
        className="flex h-9 w-full max-w-md items-center gap-2 rounded-md border border-input bg-card px-3 text-sm text-muted-foreground transition-colors hover:bg-accent"
      >
        <Search className="size-4" />
        <span className="hidden sm:inline">
          Search customers, deals, tasks…
        </span>
        <span className="sm:hidden">Search…</span>
        <span className="ml-auto hidden items-center gap-1 sm:flex">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>

      <div className="ml-auto flex items-center gap-0.5">
        {/* Notifications */}
        <Dropdown
          align="end"
          contentClassName="w-80 p-0"
          trigger={
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              className="relative"
            >
              <Bell className="size-[18px]" />
              {unread > 0 && (
                <span className="absolute right-1.5 top-1.5 flex size-2 rounded-full bg-primary ring-2 ring-background" />
              )}
            </Button>
          }
        >
          <div className="flex items-center justify-between px-3 py-2.5">
            <p className="text-sm font-semibold">Notifications</p>
            {unread > 0 && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                {unread} new
              </span>
            )}
          </div>
          <DropdownSeparator />
          <div className="max-h-80 overflow-y-auto scrollbar-thin">
            {notifications.slice(0, 6).map((n) => (
              <Link
                key={n.id}
                href="/notifications"
                className="flex gap-2.5 px-3 py-2.5 transition-colors hover:bg-accent"
              >
                <span
                  className={`mt-1.5 size-2 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-primary"}`}
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium leading-snug">
                    {n.title}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {n.body}
                  </span>
                  <span className="text-xs text-muted-foreground/70">
                    {timeAgo(n.createdAt)}
                  </span>
                </span>
              </Link>
            ))}
          </div>
          <DropdownSeparator />
          <Link
            href="/notifications"
            className="block px-3 py-2.5 text-center text-sm font-medium text-primary hover:bg-accent"
          >
            View all notifications
          </Link>
        </Dropdown>

        {/* Help */}
        <Dropdown
          align="end"
          trigger={
            <Button
              variant="ghost"
              size="icon"
              aria-label="Help"
              className="hidden sm:inline-flex"
            >
              <CircleHelp className="size-[18px]" />
            </Button>
          }
        >
          <DropdownLabel>Help & resources</DropdownLabel>
          <DropdownSeparator />
          <DropdownItem
            onSelect={() =>
              toast.info("Documentation", "Opening the help center…")
            }
          >
            Documentation
          </DropdownItem>
          <DropdownItem
            onSelect={() =>
              toast.info("Keyboard shortcuts", "Press ⌘K to search anywhere.")
            }
          >
            Keyboard shortcuts
          </DropdownItem>
          <DropdownItem
            onSelect={() =>
              toast.info(
                "Support",
                "Our team typically replies within an hour.",
              )
            }
          >
            Contact support
          </DropdownItem>
        </Dropdown>

        <ThemeToggle />

        {/* Profile */}
        <Dropdown
          align="end"
          contentClassName="w-56"
          trigger={
            <button
              type="button"
              className="ml-1 flex items-center gap-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Account menu"
            >
              <Avatar
                name={profile?.name ?? "User"}
                colorIndex={profile?.avatarColor ?? 0}
                size="sm"
              />
            </button>
          }
        >
          <div className="px-2.5 py-2">
            <p className="text-sm font-medium">{profile?.name ?? "User"}</p>
            <p className="truncate text-xs text-muted-foreground">
              {profile?.email}
            </p>
          </div>
          <DropdownSeparator />
          <DropdownItem
            icon={<User />}
            onSelect={() => router.push("/profile")}
          >
            My profile
          </DropdownItem>
          <DropdownItem
            icon={<Settings />}
            onSelect={() => router.push("/settings")}
          >
            Settings
          </DropdownItem>
          <DropdownSeparator />
          <DropdownItem
            icon={<LogOut />}
            destructive
            onSelect={() =>
              toast.info("Signed out", "This is a demo — you stay logged in.")
            }
          >
            Log out
          </DropdownItem>
        </Dropdown>
      </div>
    </header>
  );
}
