"use client";

import * as React from "react";
import { useClickOutside, useEscapeKey } from "@/hooks/use-dom";
import { cn } from "@/lib/utils";

type Align = "start" | "end" | "center";

interface DropdownProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: Align;
  className?: string;
  contentClassName?: string;
  /** Render trigger inline instead of as a block. */
  fullWidth?: boolean;
}

const DropdownCtx = React.createContext<{ close: () => void }>({
  close: () => {},
});

/**
 * Lightweight dropdown menu. Positions the panel relative to the trigger via
 * absolute positioning; closes on outside click, Escape, or item selection.
 */
export function Dropdown({
  trigger,
  children,
  align = "end",
  contentClassName,
  fullWidth,
}: DropdownProps) {
  const [open, setOpen] = React.useState(false);
  const wrapperRef = React.useRef<HTMLDivElement>(null);

  useClickOutside(wrapperRef, () => setOpen(false), open);
  useEscapeKey(() => setOpen(false), open);

  const alignClass =
    align === "end"
      ? "right-0"
      : align === "center"
        ? "left-1/2 -translate-x-1/2"
        : "left-0";

  return (
    <div
      ref={wrapperRef}
      className={cn("relative", fullWidth ? "w-full" : "inline-block")}
    >
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events */}
      <div
        onClick={() => setOpen((o) => !o)}
        className={fullWidth ? "w-full" : "inline-flex"}
      >
        {trigger}
      </div>
      {open && (
        <DropdownCtx.Provider value={{ close: () => setOpen(false) }}>
          <div
            role="menu"
            className={cn(
              "absolute z-40 mt-1.5 min-w-48 origin-top overflow-hidden rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg",
              "motion-safe:animate-[enter_150ms_ease-out]",
              alignClass,
              contentClassName,
            )}
          >
            {children}
          </div>
        </DropdownCtx.Provider>
      )}
    </div>
  );
}

export function DropdownItem({
  className,
  children,
  onSelect,
  disabled,
  destructive,
  icon,
  closeOnSelect = true,
}: {
  className?: string;
  children: React.ReactNode;
  onSelect?: () => void;
  disabled?: boolean;
  destructive?: boolean;
  icon?: React.ReactNode;
  closeOnSelect?: boolean;
}) {
  const { close } = React.useContext(DropdownCtx);
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={() => {
        onSelect?.();
        if (closeOnSelect) close();
      }}
      className={cn(
        "flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-sm transition-colors outline-none",
        "hover:bg-accent focus-visible:bg-accent",
        "disabled:pointer-events-none disabled:opacity-50",
        "[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground",
        destructive &&
          "text-destructive hover:bg-destructive/10 [&_svg]:text-destructive focus-visible:bg-destructive/10",
        className,
      )}
    >
      {icon}
      <span className="flex-1 truncate">{children}</span>
    </button>
  );
}

export function DropdownLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
      {children}
    </div>
  );
}

export function DropdownSeparator() {
  return <div className="my-1 h-px bg-border" role="separator" />;
}
