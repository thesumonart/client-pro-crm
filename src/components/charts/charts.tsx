"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCompactCurrency } from "@/lib/utils";
import { AXIS_STYLE, ChartLegend, ChartTooltip, useInView } from "./chart-primitives";

const GRID = "var(--color-chart-grid)";

/** Revenue vs target — two series, same unit, one axis. */
export function RevenueAreaChart({
  data,
}: {
  data: { month: string; revenue: number; target: number }[];
}) {
  const { ref, inView } = useInView();
  return (
    <div ref={ref}>
      {inView && <ResponsiveContainer width="100%" height={260}>
        <AreaChart
          data={data}
          margin={{ top: 8, right: 8, left: 4, bottom: 0 }}
        >
          <defs>
            <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor="var(--color-chart-1)"
                stopOpacity={0.25}
              />
              <stop
                offset="100%"
                stopColor="var(--color-chart-1)"
                stopOpacity={0.02}
              />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis
            dataKey="month"
            tickLine={false}
            axisLine={false}
            tick={AXIS_STYLE}
            dy={6}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={AXIS_STYLE}
            width={44}
            tickFormatter={(v) => formatCompactCurrency(v)}
          />
          <Tooltip
            content={<ChartTooltip valueFormat="currency" />}
            cursor={{ stroke: GRID }}
          />
          <Area
            type="monotone"
            dataKey="target"
            name="Target"
            stroke="var(--color-chart-3)"
            strokeWidth={2}
            strokeDasharray="4 4"
            fill="none"
          />
          <Area
            type="monotone"
            dataKey="revenue"
            name="Revenue"
            stroke="var(--color-chart-1)"
            strokeWidth={2}
            fill="url(#revFill)"
          />
        </AreaChart>
      </ResponsiveContainer>}
      <ChartLegend
        items={[
          { label: "Revenue", color: "var(--color-chart-1)" },
          { label: "Target", color: "var(--color-chart-3)" },
        ]}
      />
    </div>
  );
}

/** Monthly sales — single series of deal counts (no dual axis). */
export function MonthlySalesChart({
  data,
}: {
  data: { month: string; deals: number }[];
}) {
  const { ref, inView } = useInView();
  return (
    <div ref={ref}>
    {inView && <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={GRID} />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          tick={AXIS_STYLE}
          dy={6}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={AXIS_STYLE}
          width={28}
          allowDecimals={false}
        />
        <Tooltip
          content={<ChartTooltip />}
          cursor={{ fill: "var(--color-muted)", opacity: 0.4 }}
        />
        <Bar
          dataKey="deals"
          name="Deals won"
          fill="var(--color-chart-1)"
          radius={[4, 4, 0, 0]}
          maxBarSize={36}
        />
      </BarChart>
    </ResponsiveContainer>}
    </div>
  );
}

/** Customer growth — single cumulative line. */
export function CustomerGrowthChart({
  data,
}: {
  data: { month: string; customers: number }[];
}) {
  const { ref, inView } = useInView();
  return (
    <div ref={ref}>
    {inView && <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={GRID} />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          tick={AXIS_STYLE}
          dy={6}
        />
        <YAxis tickLine={false} axisLine={false} tick={AXIS_STYLE} width={28} />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: GRID }} />
        <Line
          type="monotone"
          dataKey="customers"
          name="Customers"
          stroke="var(--color-chart-2)"
          strokeWidth={2}
          dot={false}
          activeDot={{
            r: 4,
            strokeWidth: 2,
            stroke: "var(--color-chart-surface)",
          }}
        />
      </LineChart>
    </ResponsiveContainer>}
    </div>
  );
}

const DONUT_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];

/** Lead sources — categorical identity, fixed-order colors, legend + labels. */
export function LeadSourcesChart({
  data,
}: {
  data: { name: string; value: number }[];
}) {
  const top = data.slice(0, 5);
  const total = top.reduce((s, d) => s + d.value, 0);
  const { ref, inView } = useInView();
  return (
    <div ref={ref} className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="relative">
        {inView && <ResponsiveContainer width={180} height={180}>
          <PieChart>
            <Pie
              data={top}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={54}
              outerRadius={80}
              paddingAngle={2}
              strokeWidth={2}
              stroke="var(--color-chart-surface)"
            >
              {top.map((_, i) => (
                <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tabular-nums">{total}</span>
          <span className="text-xs text-muted-foreground">Total leads</span>
        </div>
      </div>
      <ul className="w-full flex-1 space-y-2">
        {top.map((d, i) => (
          <li key={d.name} className="flex items-center gap-2 text-sm">
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length] }}
            />
            <span className="text-muted-foreground">{d.name}</span>
            <span className="ml-auto font-medium tabular-nums">{d.value}</span>
            <span className="w-10 text-right text-xs text-muted-foreground">
              {total ? Math.round((d.value / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Team performance — horizontal bars of revenue (single series). */
export function TeamPerformanceChart({
  data,
}: {
  data: { name: string; revenue: number }[];
}) {
  const { ref, inView } = useInView();
  return (
    <div ref={ref}>
    {inView && <ResponsiveContainer width="100%" height={Math.max(200, data.length * 40)}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
      >
        <CartesianGrid horizontal={false} stroke={GRID} />
        <XAxis
          type="number"
          tickLine={false}
          axisLine={false}
          tick={AXIS_STYLE}
          tickFormatter={(v) => formatCompactCurrency(v)}
        />
        <YAxis
          type="category"
          dataKey="name"
          tickLine={false}
          axisLine={false}
          tick={AXIS_STYLE}
          width={60}
        />
        <Tooltip
          content={<ChartTooltip valueFormat="currency" />}
          cursor={{ fill: "var(--color-muted)", opacity: 0.4 }}
        />
        <Bar
          dataKey="revenue"
          name="Revenue"
          fill="var(--color-chart-1)"
          radius={[0, 4, 4, 0]}
          maxBarSize={22}
        />
      </BarChart>
    </ResponsiveContainer>}
    </div>
  );
}

/** Compact pipeline funnel by stage (horizontal bars, currency). */
export function PipelineChart({
  data,
}: {
  data: { stage: string; value: number }[];
}) {
  const { ref, inView } = useInView();
  return (
    <div ref={ref}>
    {inView && <ResponsiveContainer width="100%" height={Math.max(180, data.length * 38)}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
      >
        <CartesianGrid horizontal={false} stroke={GRID} />
        <XAxis
          type="number"
          tickLine={false}
          axisLine={false}
          tick={AXIS_STYLE}
          tickFormatter={(v) => formatCompactCurrency(v)}
        />
        <YAxis
          type="category"
          dataKey="stage"
          tickLine={false}
          axisLine={false}
          tick={AXIS_STYLE}
          width={80}
        />
        <Tooltip
          content={<ChartTooltip valueFormat="currency" />}
          cursor={{ fill: "var(--color-muted)", opacity: 0.4 }}
        />
        <Bar
          dataKey="value"
          name="Pipeline value"
          fill="var(--color-chart-4)"
          radius={[0, 4, 4, 0]}
          maxBarSize={22}
        />
      </BarChart>
    </ResponsiveContainer>}
    </div>
  );
}
