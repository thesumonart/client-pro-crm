"use client";

import * as React from "react";
import { useClickOutside, useEscapeKey } from "@/hooks/use-dom";
import { cn } from "@/lib/utils";

export function Popover({
  trigger,
  children,
  align = "start",
  side = "bottom",
  className,
  open: controlledOpen,
  onOpenChange,
}: {
  trigger: React.ReactNode;
  children: React.ReactNode | ((close: () => void) => React.ReactNode);
  align?: "start" | "end" | "center";
  side?: "top" | "bottom";
  className?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [uncontrolled, setUncontrolled] = React.useState(false);
  const open = controlledOpen ?? uncontrolled;
  const setOpen = (v: boolean) => {
    setUncontrolled(v);
    onOpenChange?.(v);
  };
  const ref = React.useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setOpen(false), open);
  useEscapeKey(() => setOpen(false), open);

  const alignClass =
    align === "end"
      ? "right-0"
      : align === "center"
        ? "left-1/2 -translate-x-1/2"
        : "left-0";

  const sideClass = side === "top" ? "bottom-full mb-1.5" : "mt-1.5";

  return (
    <div ref={ref} className="relative inline-block">
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events */}
      <div onClick={() => setOpen(!open)} className="inline-flex">
        {trigger}
      </div>
      {open && (
        <div
          className={cn(
            "absolute z-40 rounded-lg border border-border bg-popover p-3 text-popover-foreground shadow-lg",
            "motion-safe:animate-[enter_150ms_ease-out]",
            sideClass,
            alignClass,
            className,
          )}
        >
          {typeof children === "function"
            ? children(() => setOpen(false))
            : children}
        </div>
      )}
    </div>
  );
}

/** CSS-only tooltip — accessible via title fallback and hover/focus. */
export function Tooltip({
  content,
  children,
  side = "top",
  className,
  wrapperClassName,
  strategy = "absolute",
}: {
  content: React.ReactNode;
  children: React.ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  className?: string;
  wrapperClassName?: string;
  /**
   * "absolute" (default) — CSS-only, no JS. Use when no overflow ancestor clips it.
   * "fixed" — JS-driven fixed positioning, escapes overflow:hidden/auto ancestors.
   */
  strategy?: "absolute" | "fixed";
}) {
  // ── Fixed strategy state ──
  const wrapperRef = React.useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = React.useState(false);
  // Park off-screen so the always-mounted tooltip never flashes at 0,0
  const [style, setStyle] = React.useState<React.CSSProperties>({
    top: -9999,
    left: -9999,
  });

  const showFixed = () => {
    if (!wrapperRef.current) return;
    const r = wrapperRef.current.getBoundingClientRect();
    const GAP = 8;
    let top = 0;
    let left = 0;
    let transform = "";
    if (side === "right") {
      top = r.top + r.height / 2;
      left = r.right + GAP;
      transform = "translateY(-50%)";
    } else if (side === "left") {
      top = r.top + r.height / 2;
      left = r.left - GAP;
      transform = "translate(-100%, -50%)";
    } else if (side === "top") {
      top = r.top - GAP;
      left = r.left + r.width / 2;
      transform = "translate(-50%, -100%)";
    } else {
      top = r.bottom + GAP;
      left = r.left + r.width / 2;
      transform = "translateX(-50%)";
    }
    setStyle({ top, left, transform });
    setVisible(true);
  };

  if (strategy === "fixed") {
    return (
      <span
        ref={wrapperRef}
        className={cn("relative flex w-full", wrapperClassName)}
        onMouseEnter={showFixed}
        onMouseLeave={() => setVisible(false)}
      >
        {children}
        {/* Always mounted so CSS transition works — parked off-screen when invisible.
            Opacity-only transition avoids conflicting with the positioning transform. */}
        <span
          role="tooltip"
          style={style}
          className={cn(
            "pointer-events-none fixed z-[200] whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background shadow-md",
            "transition-opacity duration-150",
            visible ? "opacity-100" : "opacity-0",
            className,
          )}
        >
          {content}
        </span>
      </span>
    );
  }


  // ── Absolute (CSS-only) strategy ──
  const pos = {
    top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
    left: "right-full top-1/2 -translate-y-1/2 mr-2",
    right: "left-full top-1/2 -translate-y-1/2 ml-2",
  }[side];
  return (
    <span
      className={cn(
        "group/tooltip relative flex w-full",
        wrapperClassName,
      )}
    >
      {children}
      <span
        role="tooltip"
        className={cn(
          "pointer-events-none absolute z-[100] whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background opacity-0 shadow-md transition-opacity duration-150",
          "group-hover/tooltip:opacity-100",
          pos,
          className,
        )}
      >
        {content}
      </span>
    </span>
  );
}
