"use client";

import { X } from "lucide-react";
import * as React from "react";
import { createPortal } from "react-dom";
import { CommandPalette } from "./command-palette";
import { ShellProvider, useShell } from "./shell-context";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

function MobileSidebar() {
  const { mobileOpen, setMobileOpen } = useShell();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  if (!mounted || !mobileOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
        onClick={() => setMobileOpen(false)}
        aria-hidden
      />
      <div className="fixed inset-y-0 left-0 w-64 motion-safe:animate-[slideInLeft_220ms_ease-out]">
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="absolute -right-10 top-4 rounded-md bg-card p-1.5 text-foreground shadow-sm"
          aria-label="Close menu"
        >
          <X className="size-5" />
        </button>
        <Sidebar mobile />
      </div>
    </div>,
    document.body,
  );
}

function ShellInner({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      <div className="hidden lg:block">
        <Sidebar />
      </div>
      <MobileSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          {children}
        </main>
      </div>
      <CommandPalette />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ShellProvider>
      <ShellInner>{children}</ShellInner>
    </ShellProvider>
  );
}
