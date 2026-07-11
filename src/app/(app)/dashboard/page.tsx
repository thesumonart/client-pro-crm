"use client";

import {
  CalendarClock,
  DollarSign,
  Handshake,
  ListTodo,
  MapPin,
  Plus,
  Target,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import {
  CustomerGrowthChart,
  LeadSourcesChart,
  MonthlySalesChart,
  RevenueAreaChart,
  TeamPerformanceChart,
} from "@/components/charts/charts";
import { ActivityFeed } from "@/components/features/activity-feed";
import {
  CustomerStatusBadge,
  EventTypeBadge,
  StageBadge,
} from "@/components/features/badges";
import { PageContainer, PageHeader } from "@/components/shell/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Progress, Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/ui/stat-card";
import { useTeamMap } from "@/hooks/use-crm";
import { useCollection } from "@/hooks/use-storage";
import {
  customerGrowth,
  dashboardKpis,
  leadSources,
  monthlySales,
  revenueSeries,
  teamPerformance,
} from "@/lib/analytics";
import { KEYS } from "@/lib/storage";
import type {
  Activity,
  CalendarEvent,
  Customer,
  Deal,
  Lead,
  Task,
  TeamMember,
} from "@/lib/types";
import {
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  formatPercent,
} from "@/lib/utils";

export default function DashboardPage() {
  const router = useRouter();
  const { data: customers, hydrated } = useCollection<Customer>(KEYS.customers);
  const { data: deals } = useCollection<Deal>(KEYS.deals);
  const { data: leads } = useCollection<Lead>(KEYS.leads);
  const { data: tasks } = useCollection<Task>(KEYS.tasks);
  const { data: events } = useCollection<CalendarEvent>(KEYS.events);
  const { data: activities } = useCollection<Activity>(KEYS.activities);
  const { data: team } = useCollection<TeamMember>(KEYS.team);
  const teamMap = useTeamMap();

  const pendingTasks = tasks.filter(
    (t) => t.status !== "done" && !t.archived,
  ).length;
  const kpis = dashboardKpis(customers, deals, leads, pendingTasks);

  const upcomingMeetings = React.useMemo(
    () =>
      events
        .filter((e) => new Date(e.start).getTime() >= Date.now() - 3600000)
        .sort((a, b) => +new Date(a.start) - +new Date(b.start))
        .slice(0, 4),
    [events],
  );
  const recentCustomers = React.useMemo(
    () =>
      [...customers]
        .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
        .slice(0, 5),
    [customers],
  );
  const recentDeals = React.useMemo(
    () =>
      [...deals]
        .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))
        .slice(0, 5),
    [deals],
  );
  const recentTasks = React.useMemo(
    () => tasks.filter((t) => t.status !== "done").slice(0, 5),
    [tasks],
  );
  const topMembers = React.useMemo(
    () => teamPerformance(team).slice(0, 5),
    [team],
  );

  return (
    <PageContainer>
      <PageHeader
        title="Dashboard"
        description="Welcome back — here's what's happening across your business today."
        breadcrumbs={[
          { label: "Home", href: "/dashboard" },
          { label: "Dashboard" },
        ]}
        actions={
          <>
            <Button variant="outline" onClick={() => router.push("/reports")}>
              <TrendingUp /> View reports
            </Button>
            <Button onClick={() => router.push("/customers?new=1")}>
              <Plus /> Add customer
            </Button>
          </>
        }
      />

      {/* KPI row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          loading={!hydrated}
          label="Total Customers"
          value={String(kpis.totalCustomers)}
          icon={Users}
          change={12.5}
          accent="primary"
        />
        <StatCard
          loading={!hydrated}
          label="Active Deals"
          value={String(kpis.activeDeals)}
          icon={Handshake}
          change={8.2}
          accent="purple"
        />
        <StatCard
          loading={!hydrated}
          label="Revenue (won)"
          value={formatCompactCurrency(kpis.revenue)}
          icon={DollarSign}
          change={15.3}
          accent="success"
        />
        <StatCard
          loading={!hydrated}
          label="New Leads (30d)"
          value={String(kpis.newLeads)}
          icon={Target}
          change={-3.1}
          accent="warning"
        />
        <StatCard
          loading={!hydrated}
          label="Conversion Rate"
          value={formatPercent(kpis.conversionRate)}
          icon={TrendingUp}
          change={4.7}
          accent="primary"
        />
        <StatCard
          loading={!hydrated}
          label="Pending Tasks"
          value={String(kpis.pendingTasks)}
          icon={ListTodo}
          change={-6.4}
          accent="danger"
        />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Revenue overview</CardTitle>
              <p className="text-sm text-muted-foreground">
                Monthly revenue against target
              </p>
            </div>
            <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
              Last 12 months
            </span>
          </CardHeader>
          <CardContent>
            {hydrated ? (
              <RevenueAreaChart data={revenueSeries(deals)} />
            ) : (
              <Skeleton className="h-[290px] w-full" />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Lead sources</CardTitle>
            <p className="text-sm text-muted-foreground">
              Where your leads come from
            </p>
          </CardHeader>
          <CardContent>
            {hydrated ? (
              <LeadSourcesChart data={leadSources(leads)} />
            ) : (
              <Skeleton className="h-[180px] w-full" />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly sales</CardTitle>
            <p className="text-sm text-muted-foreground">Deals won per month</p>
          </CardHeader>
          <CardContent>
            {hydrated ? (
              <MonthlySalesChart data={monthlySales(deals)} />
            ) : (
              <Skeleton className="h-[240px] w-full" />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Customer growth</CardTitle>
            <p className="text-sm text-muted-foreground">
              Cumulative customers over time
            </p>
          </CardHeader>
          <CardContent>
            {hydrated ? (
              <CustomerGrowthChart data={customerGrowth(customers)} />
            ) : (
              <Skeleton className="h-[240px] w-full" />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Activity + meetings + quick actions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Recent activity</CardTitle>
            <Link
              href="/reports"
              className="text-sm font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {!hydrated ? (
              <ActivitySkeleton />
            ) : activities.length ? (
              <ActivityFeed activities={activities} limit={7} />
            ) : (
              <EmptyState
                compact
                title="No activity yet"
                description="Activity will appear here as you work."
              />
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Upcoming meetings</CardTitle>
              <Link
                href="/calendar"
                className="text-sm font-medium text-primary hover:underline"
              >
                Calendar
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {!hydrated ? (
                <>
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                </>
              ) : upcomingMeetings.length ? (
                upcomingMeetings.map((e) => (
                  <div
                    key={e.id}
                    className="flex items-start gap-3 rounded-lg border border-border p-3"
                  >
                    <div className="flex flex-col items-center rounded-md bg-muted px-2 py-1 text-center">
                      <span className="text-[10px] font-medium uppercase text-muted-foreground">
                        {formatDate(e.start, { month: "short" }).split(" ")[0]}
                      </span>
                      <span className="text-base font-semibold leading-none">
                        {new Date(e.start).getDate()}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{e.title}</p>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <CalendarClock className="size-3" />
                        {new Date(e.start).toLocaleTimeString("en-US", {
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                        {e.location && (
                          <>
                            <span className="mx-0.5">·</span>
                            <MapPin className="size-3" /> {e.location}
                          </>
                        )}
                      </p>
                    </div>
                    <EventTypeBadge type={e.type} />
                  </div>
                ))
              ) : (
                <EmptyState compact title="No upcoming meetings" />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick actions</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2">
              <QuickAction
                icon={<UserPlus />}
                label="New customer"
                onClick={() => router.push("/customers?new=1")}
              />
              <QuickAction
                icon={<Target />}
                label="New lead"
                onClick={() => router.push("/leads?new=1")}
              />
              <QuickAction
                icon={<Handshake />}
                label="New deal"
                onClick={() => router.push("/deals?new=1")}
              />
              <QuickAction
                icon={<ListTodo />}
                label="New task"
                onClick={() => router.push("/tasks?new=1")}
              />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent lists */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Recent customers</CardTitle>
            <Link
              href="/customers"
              className="text-sm font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-1">
            {recentCustomers.map((c) => (
              <Link
                key={c.id}
                href={`/customers/${c.id}`}
                className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-accent"
              >
                <Avatar name={c.name} colorIndex={c.avatarColor} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{c.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {c.company}
                  </p>
                </div>
                <CustomerStatusBadge status={c.status} />
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Recent deals</CardTitle>
            <Link
              href="/deals"
              className="text-sm font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-1">
            {recentDeals.map((d) => (
              <div
                key={d.id}
                className="flex items-center gap-3 rounded-lg px-2 py-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{d.title}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {d.company}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold tabular-nums">
                    {formatCurrency(d.value)}
                  </p>
                  <StageBadge stage={d.stage} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Top sales + recent tasks */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Top sales members</CardTitle>
            <Link
              href="/team"
              className="text-sm font-medium text-primary hover:underline"
            >
              View team
            </Link>
          </CardHeader>
          <CardContent>
            {hydrated ? (
              <TeamPerformanceChart data={topMembers} />
            ) : (
              <Skeleton className="h-[200px] w-full" />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>My tasks</CardTitle>
            <Link
              href="/tasks"
              className="text-sm font-medium text-primary hover:underline"
            >
              All tasks
            </Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentTasks.length ? (
              recentTasks.map((t) => {
                const assignee = t.assignedTo
                  ? teamMap.get(t.assignedTo)
                  : null;
                return (
                  <div
                    key={t.id}
                    className="flex items-center gap-2 rounded-lg border border-border p-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{t.title}</p>
                      {t.dueDate && (
                        <p className="text-xs text-muted-foreground">
                          Due {formatDate(t.dueDate)}
                        </p>
                      )}
                    </div>
                    {assignee && (
                      <Avatar
                        name={assignee.name}
                        colorIndex={assignee.avatarColor}
                        size="xs"
                      />
                    )}
                  </div>
                );
              })
            ) : (
              <EmptyState compact title="You're all caught up" />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Progress footer */}
      <Card>
        <CardContent className="grid grid-cols-1 gap-6 p-5 sm:grid-cols-3">
          <GoalMeter
            label="Monthly revenue goal"
            value={kpis.revenue}
            target={1200000}
          />
          <GoalMeter
            label="New customers goal"
            value={kpis.totalCustomers}
            target={60}
            money={false}
          />
          <GoalMeter
            label="Deals closing this month"
            value={kpis.activeDeals}
            target={40}
            money={false}
          />
        </CardContent>
      </Card>
    </PageContainer>
  );
}

function QuickAction({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-start gap-2 rounded-lg border border-border p-3 text-left transition-colors hover:border-primary/40 hover:bg-accent [&_svg]:size-4 [&_svg]:text-primary"
    >
      <span className="flex size-8 items-center justify-center rounded-md bg-primary/10">
        {icon}
      </span>
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}

function GoalMeter({
  label,
  value,
  target,
  money = true,
}: {
  label: string;
  value: number;
  target: number;
  money?: boolean;
}) {
  const pct = Math.min(100, Math.round((value / target) * 100));
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums">{pct}%</span>
      </div>
      <Progress value={pct} />
      <p className="text-xs text-muted-foreground">
        {money ? formatCompactCurrency(value) : value} of{" "}
        {money ? formatCompactCurrency(target) : target}
      </p>
    </div>
  );
}

function ActivitySkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex gap-3">
          <Skeleton className="size-8 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-3/4" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
      ))}
    </div>
  );
}
