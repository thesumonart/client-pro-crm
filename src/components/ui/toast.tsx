"use client";

import { CheckCircle2, Info, TriangleAlert, XCircle } from "lucide-react";
import { Toaster as SonnerToaster, toast as sonnerToast } from "sonner";

/** App-wide toast container. Mounted once in the root layout. */
export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-right"
      gap={10}
      toastOptions={{
        classNames: {
          toast:
            "!bg-card !text-card-foreground !border !border-border !rounded-lg !shadow-lg !text-sm",
          description: "!text-muted-foreground",
          actionButton: "!bg-primary !text-primary-foreground",
          cancelButton: "!bg-muted !text-muted-foreground",
        },
      }}
    />
  );
}

/** Thin wrapper so all toasts share consistent icons + copy. */
export const toast = {
  success: (message: string, description?: string) =>
    sonnerToast.success(message, {
      description,
      icon: <CheckCircle2 className="size-4 text-emerald-500" />,
    }),
  error: (message: string, description?: string) =>
    sonnerToast.error(message, {
      description,
      icon: <XCircle className="size-4 text-rose-500" />,
    }),
  warning: (message: string, description?: string) =>
    sonnerToast.warning(message, {
      description,
      icon: <TriangleAlert className="size-4 text-amber-500" />,
    }),
  info: (message: string, description?: string) =>
    sonnerToast.message(message, {
      description,
      icon: <Info className="size-4 text-sky-500" />,
    }),
  message: sonnerToast,
};
