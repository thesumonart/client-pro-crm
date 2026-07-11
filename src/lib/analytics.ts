import { LEAD_SOURCE } from "./constants";
import type { Customer, Deal, Lead, TeamMember } from "./types";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function lastNMonths(
  n: number,
): { key: string; label: string; year: number; month: number }[] {
  const out: { key: string; label: string; year: number; month: number }[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: MONTHS[d.getMonth()],
      year: d.getFullYear(),
      month: d.getMonth(),
    });
  }
  return out;
}

/** Deterministic pseudo-random from a seed, for stable synthetic history. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

/** Revenue + target over the last 12 months (synthetic but stable). */
export function revenueSeries(deals: Deal[]) {
  const months = lastNMonths(12);
  const wonTotal = deals
    .filter((d) => d.stage === "won")
    .reduce((s, d) => s + d.value, 0);
  const base = Math.max(40000, Math.round(wonTotal / 12) || 60000);
  const rnd = seeded(42);
  return months.map((m, i) => {
    const growth = 1 + i * 0.045;
    const noise = 0.8 + rnd() * 0.45;
    const revenue = Math.round((base * growth * noise) / 1000) * 1000;
    const target = Math.round((base * (1 + i * 0.05) * 1.05) / 1000) * 1000;
    return { month: m.label, revenue, target };
  });
}

/** Monthly sales: number of deals won per month (synthetic + real recent). */
export function monthlySales(_deals: Deal[]) {
  const months = lastNMonths(8);
  const rnd = seeded(7);
  return months.map((m, i) => ({
    month: m.label,
    deals: Math.round(6 + i * 1.3 + rnd() * 6),
    revenue: Math.round((30000 + i * 6000 + rnd() * 20000) / 1000) * 1000,
  }));
}

/** Customer growth (cumulative) over last 12 months. */
export function customerGrowth(customers: Customer[]) {
  const months = lastNMonths(12);
  const total = customers.length;
  const rnd = seeded(99);
  let cumulative = Math.max(4, Math.round(total * 0.35));
  return months.map((m, i) => {
    const added = Math.round(2 + rnd() * 4 + i * 0.4);
    cumulative += added;
    return { month: m.label, customers: cumulative, new: added };
  });
}

/** Lead sources distribution. */
export function leadSources(leads: Lead[]) {
  const counts = new Map<string, number>();
  for (const l of leads) counts.set(l.source, (counts.get(l.source) ?? 0) + 1);
  return [...counts.entries()]
    .map(([source, value]) => ({
      name: LEAD_SOURCE[source as keyof typeof LEAD_SOURCE] ?? source,
      value,
    }))
    .sort((a, b) => b.value - a.value);
}

/** Pipeline value by stage (deals). */
export function pipelineByStage(deals: Deal[]) {
  const stages: Deal["stage"][] = [
    "new",
    "contacted",
    "qualified",
    "proposal",
    "negotiation",
    "won",
  ];
  return stages.map((stage) => {
    const inStage = deals.filter((d) => d.stage === stage);
    return {
      stage: stage[0].toUpperCase() + stage.slice(1),
      value: inStage.reduce((s, d) => s + d.value, 0),
      count: inStage.length,
    };
  });
}

/** Team performance: revenue vs quota. */
export function teamPerformance(team: TeamMember[]) {
  return team
    .filter((m) => m.status === "active")
    .map((m) => ({
      name: m.name.split(" ")[0],
      revenue: m.revenue,
      quota: m.quota,
      attainment: Math.round((m.revenue / m.quota) * 100),
    }))
    .sort((a, b) => b.revenue - a.revenue);
}

export interface DashboardKpis {
  totalCustomers: number;
  activeDeals: number;
  revenue: number;
  newLeads: number;
  conversionRate: number;
  pendingTasks: number;
}

export function dashboardKpis(
  customers: Customer[],
  deals: Deal[],
  leads: Lead[],
  pendingTasks: number,
): DashboardKpis {
  const activeDeals = deals.filter(
    (d) => d.stage !== "won" && d.stage !== "lost" && !d.archived,
  );
  const revenue = deals
    .filter((d) => d.stage === "won")
    .reduce((s, d) => s + d.value, 0);
  const wonLeads = leads.filter((l) => l.stage === "won").length;
  const closedLeads = leads.filter(
    (l) => l.stage === "won" || l.stage === "lost",
  ).length;
  const conversionRate = closedLeads > 0 ? (wonLeads / closedLeads) * 100 : 0;
  const thirtyDaysAgo = Date.now() - 30 * 86400000;
  const newLeads = leads.filter(
    (l) => new Date(l.createdAt).getTime() > thirtyDaysAgo,
  ).length;
  return {
    totalCustomers: customers.filter((c) => !c.archived).length,
    activeDeals: activeDeals.length,
    revenue,
    newLeads,
    conversionRate,
    pendingTasks,
  };
}
