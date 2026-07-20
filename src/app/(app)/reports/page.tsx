"use client";

import {
  DollarSign,
  Download,
  FileDown,
  Handshake,
  Printer,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import * as React from "react";
import {
  CustomerGrowthChart,
  LeadSourcesChart,
  MonthlySalesChart,
  PipelineChart,
  RevenueAreaChart,
  TeamPerformanceChart,
} from "@/components/charts/charts";
import { PageContainer, PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/ui/stat-card";
import { toast } from "@/components/ui/toast";
import { useCollection } from "@/hooks/use-storage";
import {
  customerGrowth,
  dashboardKpis,
  leadSources,
  monthlySales,
  pipelineByStage,
  revenueSeries,
  teamPerformance,
} from "@/lib/analytics";
import { downloadText } from "@/lib/export";
import { KEYS } from "@/lib/storage";
import type { Customer, Deal, Lead, TeamMember } from "@/lib/types";
import { formatCompactCurrency, formatPercent } from "@/lib/utils";

export default function ReportsPage() {
  const { data: customers, hydrated } = useCollection<Customer>(KEYS.customers);
  const { data: deals } = useCollection<Deal>(KEYS.deals);
  const { data: leads } = useCollection<Lead>(KEYS.leads);
  const { data: team } = useCollection<TeamMember>(KEYS.team);
  const [range, setRange] = React.useState("12m");

  const kpis = dashboardKpis(customers, deals, leads, 0);

  const exportJson = () => {
    downloadText(
      "crm-report.json",
      JSON.stringify(
        { range, kpis, generatedAt: new Date().toISOString() },
        null,
        2,
      ),
      "application/json",
    );
    toast.success("Report exported", "Downloaded as JSON.");
  };

  return (
    <PageContainer>
      <PageHeader
        title="Reports"
        description="Analytics and insights across your business."
        breadcrumbs={[
          { label: "Home", href: "/dashboard" },
          { label: "Reports" },
        ]}
        actions={
          <>
            <Select
              value={range}
              onValueChange={(v) => setRange(v)}
            >
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
                <SelectItem value="12m">Last 12 months</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => {
                window.print();
              }}
            >
              <Printer /> Print
            </Button>
            <Dropdown
              align="end"
              trigger={
                <Button>
                  <Download /> Export
                </Button>
              }
            >
              <DropdownItem icon={<FileDown />} onSelect={exportJson}>
                Export as JSON
              </DropdownItem>
              <DropdownItem
                icon={<Printer />}
                onSelect={() => {
                  toast.info(
                    "Preparing PDF",
                    "Use your browser's print dialog to save as PDF.",
                  );
                  setTimeout(() => window.print(), 400);
                }}
              >
                Download PDF
              </DropdownItem>
            </Dropdown>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          loading={!hydrated}
          label="Total revenue"
          value={formatCompactCurrency(kpis.revenue)}
          icon={DollarSign}
          change={15.3}
          accent="success"
        />
        <StatCard
          loading={!hydrated}
          label="New customers"
          value={String(kpis.totalCustomers)}
          icon={Users}
          change={12.5}
          accent="primary"
        />
        <StatCard
          loading={!hydrated}
          label="Active deals"
          value={String(kpis.activeDeals)}
          icon={Handshake}
          change={8.2}
          accent="purple"
        />
        <StatCard
          loading={!hydrated}
          label="Conversion rate"
          value={formatPercent(kpis.conversionRate)}
          icon={Target}
          change={4.7}
          accent="warning"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue trend</CardTitle>
            <p className="text-sm text-muted-foreground">
              Revenue against target over time
            </p>
          </CardHeader>
          <CardContent>
            {hydrated ? (
              <RevenueAreaChart data={revenueSeries(deals)} />
            ) : (
              <Skeleton className="h-[290px]" />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Lead sources</CardTitle>
          </CardHeader>
          <CardContent>
            {hydrated ? (
              <LeadSourcesChart data={leadSources(leads)} />
            ) : (
              <Skeleton className="h-[180px]" />
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Sales performance</CardTitle>
            <p className="text-sm text-muted-foreground">Deals won per month</p>
          </CardHeader>
          <CardContent>
            {hydrated ? (
              <MonthlySalesChart data={monthlySales(deals)} />
            ) : (
              <Skeleton className="h-[240px]" />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Customer growth</CardTitle>
            <p className="text-sm text-muted-foreground">
              Cumulative customers
            </p>
          </CardHeader>
          <CardContent>
            {hydrated ? (
              <CustomerGrowthChart data={customerGrowth(customers)} />
            ) : (
              <Skeleton className="h-[240px]" />
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Pipeline by stage</CardTitle>
            <p className="text-sm text-muted-foreground">
              Open deal value across stages
            </p>
          </CardHeader>
          <CardContent>
            {hydrated ? (
              <PipelineChart data={pipelineByStage(deals)} />
            ) : (
              <Skeleton className="h-[200px]" />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Team performance</CardTitle>
              <p className="text-sm text-muted-foreground">
                Revenue by team member
              </p>
            </div>
            <TrendingUp className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {hydrated ? (
              <TeamPerformanceChart data={teamPerformance(team)} />
            ) : (
              <Skeleton className="h-[200px]" />
            )}
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
