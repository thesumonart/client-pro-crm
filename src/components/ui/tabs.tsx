"use client";

import type * as React from "react";
import { cn } from "@/lib/utils";

interface TabItem {
  value: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  count?: number;
}

export function Tabs({
  tabs,
  value,
  onValueChange,
  className,
  variant = "underline",
}: {
  tabs: TabItem[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
  variant?: "underline" | "pill";
}) {
  if (variant === "pill") {
    return (
      <div
        role="tablist"
        className={cn(
          "inline-flex items-center gap-1 rounded-lg bg-muted p-1",
          className,
        )}
      >
        {tabs.map((t) => (
          <button
            type="button"
            key={t.value}
            role="tab"
            aria-selected={value === t.value}
            onClick={() => onValueChange(t.value)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4",
              value === t.value
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t.icon}
            {t.label}
            {typeof t.count === "number" && (
              <span className="ml-0.5 rounded-full bg-muted-foreground/15 px-1.5 text-xs">
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      className={cn(
        "flex items-center gap-1 border-b border-border overflow-x-auto no-scrollbar",
        className,
      )}
    >
      {tabs.map((t) => (
        <button
          type="button"
          key={t.value}
          role="tab"
          aria-selected={value === t.value}
          onClick={() => onValueChange(t.value)}
          className={cn(
            "relative inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4",
            value === t.value
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {t.icon}
          {t.label}
          {typeof t.count === "number" && (
            <span className="rounded-full bg-muted px-1.5 text-xs text-muted-foreground">
              {t.count}
            </span>
          )}
          {value === t.value && (
            <span className="absolute inset-x-1 -bottom-px h-0.5 rounded-full bg-primary" />
          )}
        </button>
      ))}
    </div>
  );
}
