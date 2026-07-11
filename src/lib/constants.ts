import type {
  CustomerStatus,
  DealStage,
  EventType,
  LeadSource,
  LeadStage,
  NotificationCategory,
  TaskPriority,
  TaskStatus,
  TeamRole,
} from "./types";

export type BadgeTone =
  | "neutral"
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "purple";

/* --------------------------- Customer status --------------------------- */
export const CUSTOMER_STATUS: Record<
  CustomerStatus,
  { label: string; tone: BadgeTone }
> = {
  active: { label: "Active", tone: "success" },
  inactive: { label: "Inactive", tone: "neutral" },
  prospect: { label: "Prospect", tone: "info" },
  lead: { label: "Lead", tone: "warning" },
  churned: { label: "Churned", tone: "danger" },
};

/* ---------------------------- Lead / Deal stages ----------------------- */
export const LEAD_STAGES: { id: LeadStage; label: string; tone: BadgeTone }[] =
  [
    { id: "new", label: "New", tone: "neutral" },
    { id: "contacted", label: "Contacted", tone: "info" },
    { id: "qualified", label: "Qualified", tone: "primary" },
    { id: "proposal", label: "Proposal", tone: "purple" },
    { id: "negotiation", label: "Negotiation", tone: "warning" },
    { id: "won", label: "Won", tone: "success" },
    { id: "lost", label: "Lost", tone: "danger" },
  ];

export const DEAL_STAGES: { id: DealStage; label: string; tone: BadgeTone }[] =
  LEAD_STAGES;

export const LEAD_STAGE_MAP = Object.fromEntries(
  LEAD_STAGES.map((s) => [s.id, s]),
) as Record<LeadStage, { id: LeadStage; label: string; tone: BadgeTone }>;

export const LEAD_SOURCE: Record<LeadSource, string> = {
  website: "Website",
  referral: "Referral",
  social: "Social",
  email: "Email",
  event: "Event",
  "cold-call": "Cold call",
  ads: "Ads",
};

/* ------------------------------ Task status ---------------------------- */
export const TASK_STATUS: { id: TaskStatus; label: string; tone: BadgeTone }[] =
  [
    { id: "todo", label: "To do", tone: "neutral" },
    { id: "in-progress", label: "In progress", tone: "info" },
    { id: "review", label: "Review", tone: "warning" },
    { id: "done", label: "Done", tone: "success" },
  ];
export const TASK_STATUS_MAP = Object.fromEntries(
  TASK_STATUS.map((s) => [s.id, s]),
) as Record<TaskStatus, { id: TaskStatus; label: string; tone: BadgeTone }>;

export const TASK_PRIORITY: Record<
  TaskPriority,
  { label: string; tone: BadgeTone }
> = {
  low: { label: "Low", tone: "neutral" },
  medium: { label: "Medium", tone: "info" },
  high: { label: "High", tone: "warning" },
  urgent: { label: "Urgent", tone: "danger" },
};

/* ------------------------------- Team roles ---------------------------- */
export const TEAM_ROLE: Record<TeamRole, { label: string; tone: BadgeTone }> = {
  owner: { label: "Owner", tone: "purple" },
  admin: { label: "Admin", tone: "primary" },
  manager: { label: "Manager", tone: "info" },
  "sales-rep": { label: "Sales Rep", tone: "neutral" },
  support: { label: "Support", tone: "neutral" },
  viewer: { label: "Viewer", tone: "neutral" },
};

/* ------------------------------ Event types ---------------------------- */
export const EVENT_TYPE: Record<EventType, { label: string; tone: BadgeTone }> =
  {
    meeting: { label: "Meeting", tone: "primary" },
    task: { label: "Task", tone: "info" },
    "follow-up": { label: "Follow-up", tone: "warning" },
    deadline: { label: "Deadline", tone: "danger" },
    call: { label: "Call", tone: "purple" },
  };

export const NOTIFICATION_CATEGORY: Record<NotificationCategory, string> = {
  mention: "Mentions",
  system: "System",
  deal: "Deals",
  task: "Tasks",
  message: "Messages",
};

/* Avatar palette (index maps to a fixed color pair). */
export const AVATAR_COLORS = [
  "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
  "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
  "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300",
];

export const CHART_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];
