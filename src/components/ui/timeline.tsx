import type * as React from "react";
import { cn } from "@/lib/utils";

export function Timeline({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <ol className={cn("relative space-y-4", className)}>{children}</ol>;
}

export function TimelineItem({
  icon,
  title,
  time,
  children,
  last,
  tone = "muted",
}: {
  icon?: React.ReactNode;
  title: React.ReactNode;
  time?: string;
  children?: React.ReactNode;
  last?: boolean;
  tone?: "muted" | "primary" | "success" | "danger";
}) {
  const toneMap = {
    muted: "bg-muted text-muted-foreground",
    primary: "bg-primary/10 text-primary",
    success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    danger: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  };
  return (
    <li className="relative flex gap-3">
      <div className="flex flex-col items-center">
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-full [&_svg]:size-4",
            toneMap[tone],
          )}
        >
          {icon}
        </span>
        {!last && <span className="mt-1 w-px flex-1 bg-border" />}
      </div>
      <div className={cn("min-w-0 flex-1", last ? "pb-0" : "pb-4")}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-foreground">{title}</p>
          {time && (
            <time className="text-xs text-muted-foreground">{time}</time>
          )}
        </div>
        {children && (
          <div className="mt-0.5 text-sm text-muted-foreground">{children}</div>
        )}
      </div>
    </li>
  );
}
