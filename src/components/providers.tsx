"use client";

import { ThemeProvider } from "next-themes";
import * as React from "react";
import { Toaster } from "@/components/ui/toast";
import { ensureSeeded } from "@/lib/db";

export function Providers({ children }: { children: React.ReactNode }) {
  // Seed the local "database" once, as early as possible on the client.
  React.useEffect(() => {
    ensureSeeded();
  }, []);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
      <Toaster />
    </ThemeProvider>
  );
}
