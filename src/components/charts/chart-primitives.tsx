"use client";

import * as React from "react";
import { formatCompactCurrency, formatNumber } from "@/lib/utils";

/** Shared tooltip surface used across all charts (themed, elevated). */
export function ChartTooltip({
  active,
  payload,
  label,
  valueFormat = "number",
}: {
  active?: boolean;
  payload?: { name: string; value: number; color: string; dataKey: string }[];
  label?: string;
  valueFormat?: "number" | "currency";
}) {
  if (!active || !payload?.length) return null;
  const fmt = valueFormat === "currency" ? formatCompactCurrency : formatNumber;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-lg">
      {label && <p className="mb-1 font-medium text-foreground">{label}</p>}
      <div className="space-y-1">
        {payload.map((p) => (
          <div key={p.dataKey} className="flex items-center gap-2">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: p.color }}
            />
            <span className="text-muted-foreground">{p.name}</span>
            <span className="ml-auto font-medium tabular-nums text-foreground">
              {fmt(p.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Legend rendered as text-token chips (identity by dot, never text-in-series-color). */
export function ChartLegend({
  items,
}: {
  items: { label: string; color: string }[];
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 pt-1">
      {items.map((it) => (
        <span
          key={it.label}
          className="flex items-center gap-1.5 text-xs text-muted-foreground"
        >
          <span
            className="size-2.5 rounded-full"
            style={{ backgroundColor: it.color }}
          />
          {it.label}
        </span>
      ))}
    </div>
  );
}

export const AXIS_STYLE = {
  fontSize: 11,
  fill: "var(--color-muted-foreground)",
} as const;

/** Returns true once the element has entered the viewport. */
export function useInView(options?: IntersectionObserverInit) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [inView, setInView] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setInView(true); obs.disconnect(); } },
      { threshold: 0.15, ...options },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, inView };
}

export function useChartColors() {
  return React.useMemo(
    () => [
      "var(--color-chart-1)",
      "var(--color-chart-2)",
      "var(--color-chart-3)",
      "var(--color-chart-4)",
      "var(--color-chart-5)",
    ],
    [],
  );
}
