"use client";

import {
  CalendarPlus,
  CheckCircle2,
  FileEdit,
  Mail,
  Phone,
  Sparkles,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import { useTeamMap } from "@/hooks/use-crm";
import type { Activity, ActivityType } from "@/lib/types";
import { timeAgo } from "@/lib/utils";

const ICONS: Record<
  ActivityType,
  { icon: React.ReactNode; tone: "muted" | "primary" | "success" | "danger" }
> = {
  "customer.created": { icon: <UserPlus />, tone: "primary" },
  "customer.updated": { icon: <FileEdit />, tone: "muted" },
  "customer.note": { icon: <FileEdit />, tone: "muted" },
  "deal.created": { icon: <TrendingUp />, tone: "primary" },
  "deal.won": { icon: <CheckCircle2 />, tone: "success" },
  "deal.stage": { icon: <TrendingUp />, tone: "muted" },
  "lead.created": { icon: <Sparkles />, tone: "primary" },
  "lead.converted": { icon: <UserPlus />, tone: "success" },
  "task.created": { icon: <FileEdit />, tone: "muted" },
  "task.completed": { icon: <CheckCircle2 />, tone: "success" },
  "email.sent": { icon: <Mail />, tone: "muted" },
  "call.logged": { icon: <Phone />, tone: "muted" },
  "meeting.scheduled": { icon: <CalendarPlus />, tone: "primary" },
};

export function ActivityFeed({
  activities,
  limit,
}: {
  activities: Activity[];
  limit?: number;
}) {
  const teamMap = useTeamMap();
  const items = limit ? activities.slice(0, limit) : activities;

  return (
    <Timeline>
      {items.map((a, i) => {
        const cfg = ICONS[a.type];
        const actor = a.actorId ? teamMap.get(a.actorId) : null;
        const entityHref =
          a.entity?.type === "customer"
            ? `/customers/${a.entity.id}`
            : undefined;
        return (
          <TimelineItem
            key={a.id}
            icon={cfg.icon}
            tone={cfg.tone}
            time={timeAgo(a.createdAt)}
            last={i === items.length - 1}
            title={
              <span className="text-foreground">
                <span className="font-medium">{actor?.name ?? "Someone"}</span>{" "}
                {entityHref && a.entity ? (
                  <>
                    {a.title.split(a.entity.name)[0]}
                    <Link
                      href={entityHref}
                      className="font-medium text-primary hover:underline"
                    >
                      {a.entity.name}
                    </Link>
                  </>
                ) : (
                  a.title
                )}
              </span>
            }
          />
        );
      })}
    </Timeline>
  );
}
