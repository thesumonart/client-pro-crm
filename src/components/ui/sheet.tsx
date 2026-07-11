"use client";

import { X } from "lucide-react";
import * as React from "react";
import { createPortal } from "react-dom";
import { useEscapeKey, useLockBodyScroll } from "@/hooks/use-dom";
import { cn } from "@/lib/utils";

type Side = "left" | "right" | "top" | "bottom";

const sideClasses: Record<Side, string> = {
  right:
    "inset-y-0 right-0 h-full w-full max-w-md border-l motion-safe:animate-[slideInRight_220ms_ease-out]",
  left: "inset-y-0 left-0 h-full w-full max-w-md border-r motion-safe:animate-[slideInLeft_220ms_ease-out]",
  top: "inset-x-0 top-0 w-full border-b motion-safe:animate-[enter_200ms_ease-out]",
  bottom:
    "inset-x-0 bottom-0 w-full border-t rounded-t-xl motion-safe:animate-[enter_200ms_ease-out]",
};

export function Sheet({
  open,
  onOpenChange,
  side = "right",
  title,
  description,
  children,
  className,
  footer,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side?: Side;
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  footer?: React.ReactNode;
}) {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  useLockBodyScroll(open);
  useEscapeKey(() => onOpenChange(false), open);

  if (!mounted || !open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50">
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px] motion-safe:animate-[enter_150ms_ease-out]"
        onClick={() => onOpenChange(false)}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "fixed z-50 flex flex-col bg-card shadow-lg border-border",
          sideClasses[side],
          className,
        )}
      >
        {(title || description) && (
          <div className="flex items-start justify-between gap-4 border-b border-border p-5">
            <div className="space-y-1">
              {title && (
                <h2 className="text-lg font-semibold tracking-tight">
                  {title}
                </h2>
              )}
              {description && (
                <p className="text-sm text-muted-foreground">{description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto scrollbar-thin">{children}</div>
        {footer && <div className="border-t border-border p-5">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
