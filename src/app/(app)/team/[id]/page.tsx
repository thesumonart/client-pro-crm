"use client";

import {
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  Target,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import * as React from "react";
import { ActivityFeed } from "@/components/features/activity-feed";
import {
  PriorityBadge,
  RoleBadge,
  StageBadge,
  TaskStatusBadge,
} from "@/components/features/badges";
import { PageContainer } from "@/components/shell/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Progress, Skeleton } from "@/components/ui/skeleton";
import { Tabs } from "@/components/ui/tabs";
import { useCollection } from "@/hooks/use-storage";
import { KEYS } from "@/lib/storage";
import type { Activity, Deal, Task, TeamMember } from "@/lib/types";
import { formatCompactCurrency, formatCurrency, formatDate } from "@/lib/utils";

export default function TeamMemberPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const { data: team, hydrated } = useCollection<TeamMember>(KEYS.team);
  const { data: deals } = useCollection<Deal>(KEYS.deals);
  const { data: tasks } = useCollection<Task>(KEYS.tasks);
  const { data: activities } = useCollection<Activity>(KEYS.activities);
  const [tab, setTab] = React.useState("overview");

  const member = team.find((m) => m.id === id);
  const memberDeals = deals.filter((d) => d.assignedTo === id);
  const memberTasks = tasks.filter((t) => t.assignedTo === id);
  const memberActivity = activities.filter((a) => a.actorId === id);

  if (!hydrated) {
    return (
      <PageContainer>
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </PageContainer>
    );
  }
  if (!member) {
    return (
      <PageContainer>
        <EmptyState
          icon={UsersRound}
          title="Member not found"
          action={
            <Button onClick={() => router.push("/team")}>
              <ArrowLeft /> Back to team
            </Button>
          }
        />
      </PageContainer>
    );
  }

  const attainment = Math.round((member.revenue / member.quota) * 100);
  const tabs = [
    { value: "overview", label: "Overview" },
    { value: "deals", label: "Deals", count: memberDeals.length },
    { value: "tasks", label: "Tasks", count: memberTasks.length },
    { value: "activity", label: "Activity", count: memberActivity.length },
  ];

  return (
    <PageContainer>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link
          href="/team"
          className="inline-flex items-center gap-1 hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Team
        </Link>
        <span>/</span>
        <span className="font-medium text-foreground">{member.name}</span>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <Avatar
              name={member.name}
              colorIndex={member.avatarColor}
              size="xl"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight">
                  {member.name}
                </h1>
                <RoleBadge role={member.role} />
                <Badge
                  tone={member.status === "active" ? "success" : "warning"}
                >
                  {member.status}
                </Badge>
              </div>
              <p className="text-muted-foreground">
                {member.jobTitle} · {member.department}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Mail className="size-3.5" /> {member.email}
                </span>
                {member.phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone className="size-3.5" /> {member.phone}
                  </span>
                )}
              </div>
            </div>
          </div>
          <Button variant="outline" onClick={() => router.push("/team")}>
            <Mail /> Message
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MiniStat
          label="Revenue"
          value={formatCompactCurrency(member.revenue)}
        />
        <MiniStat label="Quota" value={formatCompactCurrency(member.quota)} />
        <MiniStat label="Deals closed" value={String(member.dealsClosed)} />
        <MiniStat
          label="Member since"
          value={formatDate(member.joinedAt, {
            month: "short",
            year: "numeric",
          })}
        />
      </div>

      <Tabs tabs={tabs} value={tab} onValueChange={setTab} />

      {tab === "overview" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Performance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    Quota attainment
                  </span>
                  <span className="font-medium">{attainment}%</span>
                </div>
                <Progress value={attainment} />
                <p className="text-xs text-muted-foreground">
                  {formatCompactCurrency(member.revenue)} of{" "}
                  {formatCompactCurrency(member.quota)} target
                </p>
              </div>
              <div className="grid grid-cols-3 gap-4 border-t border-border pt-4">
                <PerfStat
                  icon={<TrendingUp />}
                  label="Win rate"
                  value={`${Math.min(95, 40 + (attainment % 50))}%`}
                />
                <PerfStat
                  icon={<Target />}
                  label="Open deals"
                  value={String(
                    memberDeals.filter(
                      (d) => d.stage !== "won" && d.stage !== "lost",
                    ).length,
                  )}
                />
                <PerfStat
                  icon={<Building2 />}
                  label="Pipeline"
                  value={formatCompactCurrency(
                    memberDeals.reduce((s, d) => s + d.value, 0),
                  )}
                />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Recent activity</CardTitle>
            </CardHeader>
            <CardContent>
              {memberActivity.length ? (
                <ActivityFeed activities={memberActivity} limit={5} />
              ) : (
                <EmptyState compact title="No activity" />
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "deals" && (
        <Card>
          <CardContent className="space-y-2 p-4">
            {memberDeals.length ? (
              memberDeals.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center gap-3 rounded-lg border border-border p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{d.title}</p>
                    <p className="text-xs text-muted-foreground">
                      Closing {formatDate(d.closingDate)}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums">
                    {formatCurrency(d.value)}
                  </span>
                  <StageBadge stage={d.stage} />
                </div>
              ))
            ) : (
              <EmptyState title="No deals assigned" />
            )}
          </CardContent>
        </Card>
      )}

      {tab === "tasks" && (
        <Card>
          <CardContent className="space-y-2 p-4">
            {memberTasks.length ? (
              memberTasks.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center gap-3 rounded-lg border border-border p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{t.title}</p>
                  </div>
                  <PriorityBadge priority={t.priority} />
                  <TaskStatusBadge status={t.status} />
                </div>
              ))
            ) : (
              <EmptyState title="No tasks assigned" />
            )}
          </CardContent>
        </Card>
      )}

      {tab === "activity" && (
        <Card>
          <CardContent className="p-6">
            {memberActivity.length ? (
              <ActivityFeed activities={memberActivity} />
            ) : (
              <EmptyState title="No activity" />
            )}
          </CardContent>
        </Card>
      )}
    </PageContainer>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums">{value}</p>
    </Card>
  );
}
function PerfStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex size-9 items-center justify-center rounded-md bg-muted text-muted-foreground [&_svg]:size-4">
        {icon}
      </span>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-semibold tabular-nums">{value}</p>
      </div>
    </div>
  );
}
