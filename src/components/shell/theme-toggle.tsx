"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dropdown,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
} from "@/components/ui/dropdown";
import { cn } from "@/lib/utils";

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const Icon = !mounted ? Sun : resolvedTheme === "dark" ? Moon : Sun;

  const options: { value: string; label: string; icon: React.ReactNode }[] = [
    { value: "light", label: "Light", icon: <Sun /> },
    { value: "dark", label: "Dark", icon: <Moon /> },
    { value: "system", label: "System", icon: <Monitor /> },
  ];

  return (
    <Dropdown
      align="end"
      trigger={
        <Button variant="ghost" size="icon" aria-label="Toggle theme">
          <Icon className="size-[18px]" />
        </Button>
      }
    >
      <DropdownLabel>Theme</DropdownLabel>
      <DropdownSeparator />
      {options.map((o) => (
        <DropdownItem
          key={o.value}
          icon={o.icon}
          onSelect={() => setTheme(o.value)}
          className={cn(
            mounted && theme === o.value && "bg-accent font-medium",
          )}
        >
          {o.label}
        </DropdownItem>
      ))}
    </Dropdown>
  );
}
