"use client";

import {
  CalendarDays,
  Handshake,
  ListTodo,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Settings,
} from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";
import { ActivityFeed } from "@/components/features/activity-feed";
import {
  PriorityBadge,
  StageBadge,
  TaskStatusBadge,
} from "@/components/features/badges";
import { PageContainer } from "@/components/shell/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import { useCollection, useLocalValue } from "@/hooks/use-storage";
import { KEYS } from "@/lib/storage";
import type { Activity, Deal, Task, UserProfile } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function ProfilePage() {
  const router = useRouter();
  const [profile, , { hydrated }] = useLocalValue<UserProfile | null>(
    KEYS.profile,
    null,
  );
  const { data: deals } = useCollection<Deal>(KEYS.deals);
  const { data: tasks } = useCollection<Task>(KEYS.tasks);
  const { data: activities } = useCollection<Activity>(KEYS.activities);
  const [tab, setTab] = React.useState("overview");

  if (!hydrated || !profile) {
    return (
      <PageContainer>
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </PageContainer>
    );
  }

  const myDeals = deals.filter((d) => d.assignedTo === profile.id);
  const myTasks = tasks.filter((t) => t.assignedTo === profile.id);
  const myActivity = activities.filter((a) => a.actorId === profile.id);

  const tabs = [
    { value: "overview", label: "Overview" },
    { value: "activity", label: "Activity", count: myActivity.length },
    { value: "deals", label: "Deals", count: myDeals.length },
    { value: "tasks", label: "Tasks", count: myTasks.length },
  ];

  return (
    <PageContainer>
      <Card className="overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-primary/15 via-primary/10 to-transparent" />
        <CardContent className="flex flex-col gap-4 p-6 pt-0 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-end gap-4">
            <Avatar
              name={profile.name}
              colorIndex={profile.avatarColor}
              size="xl"
              className="-mt-8 size-20 ring-4 ring-card"
            />
            <div className="space-y-0.5 pb-1">
              <h1 className="text-2xl font-semibold tracking-tight">
                {profile.name}
              </h1>
              <p className="text-muted-foreground">{profile.jobTitle}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => router.push("/settings?tab=profile")}
            >
              <Pencil /> Edit profile
            </Button>
            <Button variant="outline" onClick={() => router.push("/settings")}>
              <Settings /> Settings
            </Button>
            <Button
              variant="outline"
              className="text-destructive"
              onClick={() =>
                toast.info("Signed out", "This is a demo — you stay logged in.")
              }
            >
              <LogOut /> Log out
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>About</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-muted-foreground">{profile.bio}</p>
            <div className="space-y-2 border-t border-border pt-3">
              <InfoRow icon={<Mail />} value={profile.email} />
              <InfoRow icon={<Phone />} value={profile.phone} />
              <InfoRow icon={<MapPin />} value={profile.location} />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <div className="grid grid-cols-3 gap-4">
            <MiniStat
              icon={<Handshake />}
              label="Deals"
              value={String(myDeals.length)}
            />
            <MiniStat
              icon={<ListTodo />}
              label="Tasks"
              value={String(myTasks.length)}
            />
            <MiniStat
              icon={<CalendarDays />}
              label="Activity"
              value={String(myActivity.length)}
            />
          </div>

          <Tabs tabs={tabs} value={tab} onValueChange={setTab} />

          {tab === "overview" && (
            <Card>
              <CardHeader>
                <CardTitle>Recent activity</CardTitle>
              </CardHeader>
              <CardContent>
                {myActivity.length ? (
                  <ActivityFeed activities={myActivity} limit={6} />
                ) : (
                  <EmptyState compact title="No activity yet" />
                )}
              </CardContent>
            </Card>
          )}
          {tab === "activity" && (
            <Card>
              <CardContent className="p-6">
                {myActivity.length ? (
                  <ActivityFeed activities={myActivity} />
                ) : (
                  <EmptyState title="No activity" />
                )}
              </CardContent>
            </Card>
          )}
          {tab === "deals" && (
            <Card>
              <CardContent className="space-y-2 p-4">
                {myDeals.length ? (
                  myDeals.map((d) => (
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
                {myTasks.length ? (
                  myTasks.map((t) => (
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
        </div>
      </div>
    </PageContainer>
  );
}

function InfoRow({ icon, value }: { icon: React.ReactNode; value: string }) {
  return (
    <div className="flex items-center gap-2.5 text-muted-foreground [&_svg]:size-4">
      {icon}
      <span className="truncate text-foreground">{value}</span>
    </div>
  );
}

function MiniStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 text-muted-foreground [&_svg]:size-4">
        {icon}
        <span className="text-sm">{label}</span>
      </div>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
    </Card>
  );
}
