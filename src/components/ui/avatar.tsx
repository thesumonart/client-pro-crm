import type * as React from "react";
import { AVATAR_COLORS } from "@/lib/constants";
import { cn, initials } from "@/lib/utils";

const sizeMap = {
  xs: "size-6 text-[10px]",
  sm: "size-8 text-xs",
  md: "size-9 text-sm",
  lg: "size-12 text-base",
  xl: "size-16 text-xl",
} as const;

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  name: string;
  colorIndex?: number;
  size?: keyof typeof sizeMap;
  ring?: boolean;
}

export function Avatar({
  name,
  colorIndex = 0,
  size = "md",
  ring,
  className,
  ...props
}: AvatarProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold uppercase",
        sizeMap[size],
        AVATAR_COLORS[colorIndex % AVATAR_COLORS.length],
        ring && "ring-2 ring-background",
        className,
      )}
      title={name}
      {...props}
    >
      {initials(name)}
    </span>
  );
}

export function AvatarGroup({
  people,
  max = 3,
  size = "sm",
}: {
  people: { name: string; colorIndex?: number }[];
  max?: number;
  size?: keyof typeof sizeMap;
}) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <div className="flex -space-x-2">
      {shown.map((p, i) => (
        <Avatar
          key={`${p.name}-${i}`}
          name={p.name}
          colorIndex={p.colorIndex ?? i}
          size={size}
          ring
        />
      ))}
      {rest > 0 && (
        <span
          className={cn(
            "inline-flex items-center justify-center rounded-full bg-muted font-medium text-muted-foreground ring-2 ring-background",
            sizeMap[size],
          )}
        >
          +{rest}
        </span>
      )}
    </div>
  );
}
