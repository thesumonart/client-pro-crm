"use client";

import { type RefObject, useEffect } from "react";

/** Call `handler` when a click/touch lands outside every provided ref. */
export function useClickOutside(
  refs: RefObject<HTMLElement | null> | RefObject<HTMLElement | null>[],
  handler: () => void,
  enabled = true,
) {
  useEffect(() => {
    if (!enabled) return;
    const list = Array.isArray(refs) ? refs : [refs];
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      const inside = list.some((r) => r.current?.contains(target));
      if (!inside) handler();
    };
    // Delay attaching so the opening click doesn't immediately close it.
    const t = setTimeout(
      () => document.addEventListener("pointerdown", onPointer),
      0,
    );
    return () => {
      clearTimeout(t);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [refs, handler, enabled]);
}

/** Invoke `handler` on Escape keypress. */
export function useEscapeKey(handler: () => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handler();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [handler, enabled]);
}

/** Prevent body scroll while `locked` is true (for modals/drawers). */
export function useLockBodyScroll(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const original = document.body.style.overflow;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
    return () => {
      document.body.style.overflow = original;
      document.body.style.paddingRight = "";
    };
  }, [locked]);
}
