"use client";

import { Check, ChevronDown, X } from "lucide-react";
import * as React from "react";
import { useClickOutside, useEscapeKey } from "@/hooks/use-dom";
import { cn } from "@/lib/utils";
import { Badge } from "./badge";

interface Option {
  value: string;
  label: string;
}

export function MultiSelect({
  options,
  value,
  onChange,
  placeholder = "Select…",
  className,
  allowCreate,
}: {
  options: Option[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  className?: string;
  allowCreate?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const ref = React.useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setOpen(false), open);
  useEscapeKey(() => setOpen(false), open);

  const toggle = (v: string) =>
    onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);

  const filtered = options.filter((o) =>
    o.label.toLowerCase().includes(query.toLowerCase()),
  );
  const canCreate =
    allowCreate &&
    query.trim() &&
    !options.some((o) => o.label.toLowerCase() === query.toLowerCase());

  return (
    <div ref={ref} className={cn("relative", className)}>
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events */}
      <div
        onClick={() => setOpen(true)}
        className="flex min-h-9 w-full flex-wrap items-center gap-1 rounded-md border border-input bg-card px-2 py-1 text-sm shadow-xs cursor-text focus-within:ring-2 focus-within:ring-ring"
      >
        {value.length === 0 && (
          <span className="px-1 text-muted-foreground">{placeholder}</span>
        )}
        {value.map((v) => {
          const opt = options.find((o) => o.value === v);
          return (
            <Badge key={v} tone="primary" className="gap-1 pr-1">
              {opt?.label ?? v}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggle(v);
                }}
                className="rounded-full hover:bg-primary/20"
                aria-label={`Remove ${opt?.label ?? v}`}
              >
                <X className="size-3" />
              </button>
            </Badge>
          );
        })}
        <ChevronDown className="ml-auto size-4 shrink-0 text-muted-foreground" />
      </div>
      {open && (
        <div className="absolute z-40 mt-1.5 w-full overflow-hidden rounded-lg border border-border bg-popover p-1 shadow-lg motion-safe:animate-[enter_150ms_ease-out]">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search…"
            className="mb-1 w-full rounded-md bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-muted-foreground"
          />
          <div className="max-h-52 overflow-y-auto scrollbar-thin">
            {filtered.map((o) => (
              <button
                key={o.value}
                type="button"
                onClick={() => toggle(o.value)}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent"
              >
                <span
                  className={cn(
                    "flex size-4 items-center justify-center rounded border",
                    value.includes(o.value)
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input",
                  )}
                >
                  {value.includes(o.value) && (
                    <Check className="size-3" strokeWidth={3} />
                  )}
                </span>
                {o.label}
              </button>
            ))}
            {canCreate && (
              <button
                type="button"
                onClick={() => {
                  onChange([...value, query.trim()]);
                  setQuery("");
                }}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-primary hover:bg-accent"
              >
                Create “{query.trim()}”
              </button>
            )}
            {filtered.length === 0 && !canCreate && (
              <p className="px-2 py-3 text-center text-sm text-muted-foreground">
                No options
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
