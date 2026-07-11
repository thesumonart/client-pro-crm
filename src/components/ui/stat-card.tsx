import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "./card";
import { Skeleton } from "./skeleton";

export function StatCard({
  label,
  value,
  icon: Icon,
  change,
  changeLabel = "vs last month",
  loading,
  accent = "primary",
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  change?: number;
  changeLabel?: string;
  loading?: boolean;
  accent?: "primary" | "success" | "warning" | "danger" | "purple";
}) {
  const accentMap = {
    primary: "bg-primary/10 text-primary",
    success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    danger: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    purple: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  };

  if (loading) {
    return (
      <Card className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-7 w-24" />
            <Skeleton className="h-3 w-28" />
          </div>
          <Skeleton className="size-10 rounded-lg" />
        </div>
      </Card>
    );
  }

  const positive = (change ?? 0) >= 0;

  return (
    <Card className="p-5 transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="truncate text-sm font-medium text-muted-foreground">
            {label}
          </p>
          <p className="text-2xl font-semibold tracking-tight tabular-nums">
            {value}
          </p>
          {typeof change === "number" && (
            <p className="flex items-center gap-1 text-xs">
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 font-medium",
                  positive
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-600 dark:text-rose-400",
                )}
              >
                {positive ? (
                  <ArrowUpRight className="size-3.5" />
                ) : (
                  <ArrowDownRight className="size-3.5" />
                )}
                {Math.abs(change)}%
              </span>
              <span className="text-muted-foreground">{changeLabel}</span>
            </p>
          )}
        </div>
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-lg",
            accentMap[accent],
          )}
        >
          <Icon className="size-5" />
        </div>
      </div>
    </Card>
  );
}
