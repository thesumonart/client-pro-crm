import { Badge } from "@/components/ui/badge";
import {
  CUSTOMER_STATUS,
  DEAL_STAGES,
  EVENT_TYPE,
  LEAD_STAGE_MAP,
  TASK_PRIORITY,
  TASK_STATUS_MAP,
  TEAM_ROLE,
} from "@/lib/constants";
import type {
  CustomerStatus,
  DealStage,
  EventType,
  LeadStage,
  TaskPriority,
  TaskStatus,
  TeamRole,
} from "@/lib/types";

const STAGE_MAP = Object.fromEntries(DEAL_STAGES.map((s) => [s.id, s]));

export function CustomerStatusBadge({ status }: { status: CustomerStatus }) {
  const s = CUSTOMER_STATUS[status];
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export function StageBadge({ stage }: { stage: LeadStage | DealStage }) {
  const s = LEAD_STAGE_MAP[stage as LeadStage] ?? STAGE_MAP[stage];
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const p = TASK_PRIORITY[priority];
  return <Badge tone={p.tone}>{p.label}</Badge>;
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const s = TASK_STATUS_MAP[status];
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export function RoleBadge({ role }: { role: TeamRole }) {
  const r = TEAM_ROLE[role];
  return <Badge tone={r.tone}>{r.label}</Badge>;
}

export function EventTypeBadge({ type }: { type: EventType }) {
  const e = EVENT_TYPE[type];
  return <Badge tone={e.tone}>{e.label}</Badge>;
}
