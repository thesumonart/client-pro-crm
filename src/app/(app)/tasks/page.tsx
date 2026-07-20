"use client";

import {
  Archive,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Copy,
  KanbanSquare,
  List,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Table as TableIcon,
  Trash2,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import { PriorityBadge } from "@/components/features/badges";
import { KanbanBoard, type KanbanColumn } from "@/components/features/kanban";
import { TaskFormDialog } from "@/components/features/task-form";
import { PageContainer, PageHeader } from "@/components/shell/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Badge, StatusDot } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import {
  Dropdown,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
} from "@/components/ui/dropdown";
import { EmptyState, NoResults } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import { useTeamMap } from "@/hooks/use-crm";
import { useDataTable } from "@/hooks/use-data-table";
import { useDebounce } from "@/hooks/use-debounce";
import { useCollection } from "@/hooks/use-storage";
import { TASK_PRIORITY, TASK_STATUS, TASK_STATUS_MAP } from "@/lib/constants";
import { KEYS } from "@/lib/storage";
import type { Task, TaskPriority, TaskStatus } from "@/lib/types";
import { cn, formatDate, uid } from "@/lib/utils";

/** Inline status selector rendered directly inside list/table rows. */
function TaskStatusSelect({
  status,
  onSelect,
}: {
  status: TaskStatus;
  onSelect: (s: TaskStatus) => void;
}) {
  const current = TASK_STATUS_MAP[status];
  return (
    <Dropdown
      align="start"
      trigger={
        <button
          type="button"
          aria-label={`Status: ${current.label}. Click to change.`}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium transition-colors whitespace-nowrap",
            "hover:ring-2 hover:ring-ring/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            status === "todo" &&
              "border-transparent bg-secondary text-secondary-foreground",
            status === "in-progress" &&
              "border-transparent bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
            status === "review" &&
              "border-transparent bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
            status === "done" &&
              "border-transparent bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
          )}
        >
          <StatusDot tone={current.tone} />
          {current.label}
          <ChevronDown className="size-3 opacity-60" />
        </button>
      }
    >
      <DropdownLabel>Set status</DropdownLabel>
      {TASK_STATUS.map((s) => (
        <DropdownItem
          key={s.id}
          onSelect={() => onSelect(s.id)}
          icon={status === s.id ? <Check className="text-primary" /> : <span className="size-4" />}
        >
          {s.label}
        </DropdownItem>
      ))}
    </Dropdown>
  );
}

const COLUMNS: KanbanColumn[] = TASK_STATUS.map((s) => ({
  id: s.id,
  label: s.label,
  tone: s.tone,
}));

export default function TasksPage() {
  return (
    <React.Suspense fallback={null}>
      <TasksView />
    </React.Suspense>
  );
}

function TasksView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    data: tasks,
    hydrated,
    create,
    update,
    remove,
  } = useCollection<Task>(KEYS.tasks);
  const teamMap = useTeamMap();

  const [view, setView] = React.useState<"board" | "list" | "table">("board");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Task | null>(null);
  const [defaultStatus, setDefaultStatus] = React.useState<
    TaskStatus | undefined
  >();
  const [deleting, setDeleting] = React.useState<Task | null>(null);
  const [priorityFilter, setPriorityFilter] = React.useState<
    TaskPriority | "all"
  >("all");
  const [searchInput, setSearchInput] = React.useState("");

  React.useEffect(() => {
    if (searchParams.get("new") === "1") {
      setEditing(null);
      setFormOpen(true);
      router.replace("/tasks");
    }
  }, [searchParams, router]);

  const activeTasks = React.useMemo(
    () => tasks.filter((t) => !t.archived),
    [tasks],
  );

  const table = useDataTable<Task>({
    data: activeTasks,
    searchText: (t) => `${t.title} ${t.labels.join(" ")}`,
    filter: (t) =>
      priorityFilter === "all" ? true : t.priority === priorityFilter,
    sorters: {
      title: (a, b) => a.title.localeCompare(b.title),
      priority: (a, b) =>
        ["low", "medium", "high", "urgent"].indexOf(a.priority) -
        ["low", "medium", "high", "urgent"].indexOf(b.priority),
      dueDate: (a, b) =>
        (a.dueDate ? +new Date(a.dueDate) : Infinity) -
        (b.dueDate ? +new Date(b.dueDate) : Infinity),
    },
    initialSort: { key: "dueDate", dir: "asc" },
  });

  const debouncedSearch = useDebounce(searchInput, 300);
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional
  React.useEffect(() => { table.setQuery(debouncedSearch); }, [debouncedSearch]);

  const boardTasks = React.useMemo(() => {
    const q = table.query.trim().toLowerCase();
    return activeTasks.filter(
      (t) =>
        (!q || t.title.toLowerCase().includes(q)) &&
        (priorityFilter === "all" || t.priority === priorityFilter),
    );
  }, [activeTasks, table.query, priorityFilter]);

  const save = (task: Task) => {
    if (tasks.some((t) => t.id === task.id)) {
      update(task.id, task);
      toast.success("Task updated");
    } else {
      create(task);
      toast.success("Task created");
    }
  };

  const move = (id: string, status: string) => {
    const s = status as TaskStatus;
    update(id, {
      status: s,
      completedAt: s === "done" ? new Date().toISOString() : null,
    });
  };

  const complete = (t: Task) => {
    const done = t.status === "done";
    update(t.id, {
      status: done ? "todo" : "done",
      completedAt: done ? null : new Date().toISOString(),
    });
    if (!done) toast.success("Task completed", t.title);
  };

  const duplicate = (t: Task) => {
    create({
      ...t,
      id: uid("task"),
      title: `${t.title} (copy)`,
      status: "todo",
      completedAt: null,
      createdAt: new Date().toISOString(),
    });
    toast.success("Task duplicated");
  };

  const counts = {
    todo: activeTasks.filter((t) => t.status === "todo").length,
    inprogress: activeTasks.filter((t) => t.status === "in-progress").length,
    done: activeTasks.filter((t) => t.status === "done").length,
    overdue: activeTasks.filter(
      (t) =>
        t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "done",
    ).length,
  };

  const actions = (t: Task) => (
    <Dropdown
      align="end"
      trigger={
        <Button variant="ghost" size="icon-sm" aria-label="Task actions">
          <MoreHorizontal className="size-4" />
        </Button>
      }
    >
      <DropdownItem
        icon={<Pencil />}
        onSelect={() => {
          setEditing(t);
          setFormOpen(true);
        }}
      >
        Edit
      </DropdownItem>
      <DropdownItem icon={<CheckCircle2 />} onSelect={() => complete(t)}>
        {t.status === "done" ? "Mark incomplete" : "Mark complete"}
      </DropdownItem>
      <DropdownItem icon={<Copy />} onSelect={() => duplicate(t)}>
        Duplicate
      </DropdownItem>
      <DropdownItem
        icon={<Archive />}
        onSelect={() => {
          update(t.id, { archived: true });
          toast.success("Task archived");
        }}
      >
        Archive
      </DropdownItem>
      <DropdownSeparator />
      <DropdownItem
        icon={<Trash2 />}
        destructive
        onSelect={() => setDeleting(t)}
      >
        Delete
      </DropdownItem>
    </Dropdown>
  );

  return (
    <PageContainer>
      <PageHeader
        title="Tasks"
        description="Organize and track your team's work."
        breadcrumbs={[
          { label: "Home", href: "/dashboard" },
          { label: "Tasks" },
        ]}
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setDefaultStatus(undefined);
              setFormOpen(true);
            }}
          >
            <Plus /> Add task
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SummaryStat label="To do" value={String(counts.todo)} />
        <SummaryStat label="In progress" value={String(counts.inprogress)} />
        <SummaryStat label="Completed" value={String(counts.done)} />
        <SummaryStat
          label="Overdue"
          value={String(counts.overdue)}
          accent={counts.overdue > 0}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search tasks…"
            startIcon={<Search />}
            className="sm:max-w-xs"
          />
          <Select
            value={priorityFilter}
            onValueChange={(v) =>
              setPriorityFilter(v as TaskPriority | "all")
            }
          >
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All priorities</SelectItem>
              {Object.entries(TASK_PRIORITY).map(([k, v]) => (
                <SelectItem key={k} value={k}>
                  {v.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Tabs
          variant="pill"
          value={view}
          onValueChange={(v) => setView(v as typeof view)}
          tabs={[
            { value: "board", label: "Board", icon: <KanbanSquare /> },
            { value: "list", label: "List", icon: <List /> },
            { value: "table", label: "Table", icon: <TableIcon /> },
          ]}
        />
      </div>

      {!hydrated ? (
        <Skeleton className="h-96 w-full" />
      ) : view === "board" ? (
        <KanbanBoard
          columns={COLUMNS}
          items={boardTasks}
          columnOf={(t) => t.status}
          onMove={move}
          renderCard={(t) => {
            const assignee = t.assignedTo ? teamMap.get(t.assignedTo) : null;
            const overdue =
              t.dueDate &&
              new Date(t.dueDate) < new Date() &&
              t.status !== "done";
            return (
              <Card className="cursor-grab p-3 shadow-xs transition-shadow hover:shadow-sm active:cursor-grabbing">
                <div className="flex items-start justify-between gap-2">
                  <p
                    className={cn(
                      "text-sm font-medium leading-snug",
                      t.status === "done" &&
                        "text-muted-foreground line-through",
                    )}
                  >
                    {t.title}
                  </p>
                  {actions(t)}
                </div>
                {t.labels.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {t.labels.map((l) => (
                      <Badge key={l} tone="outline">
                        {l}
                      </Badge>
                    ))}
                  </div>
                )}
                <div className="mt-3 flex items-center justify-between">
                  <PriorityBadge priority={t.priority} />
                  <div className="flex items-center gap-2">
                    {t.dueDate && (
                      <span
                        className={cn(
                          "flex items-center gap-1 text-xs",
                          overdue
                            ? "text-destructive"
                            : "text-muted-foreground",
                        )}
                      >
                        <CalendarClock className="size-3" />{" "}
                        {formatDate(t.dueDate, {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    )}
                    {assignee && (
                      <Avatar
                        name={assignee.name}
                        colorIndex={assignee.avatarColor}
                        size="xs"
                      />
                    )}
                  </div>
                </div>
              </Card>
            );
          }}
        />
      ) : view === "list" ? (
        <Card>
          {table.filtered.length === 0 ? (
            <div className="p-6">
              <NoResults
                onClear={() => {
                  table.setQuery("");
                  setPriorityFilter("all");
                }}
              />
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {table.filtered.map((t) => {
                const assignee = t.assignedTo
                  ? teamMap.get(t.assignedTo)
                  : null;
                const overdue =
                  t.dueDate &&
                  new Date(t.dueDate) < new Date() &&
                  t.status !== "done";
                return (
                  <li
                    key={t.id}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-muted/40"
                  >
                    <button
                      type="button"
                      onClick={() => complete(t)}
                      aria-label="Toggle complete"
                      className="shrink-0"
                    >
                      {t.status === "done" ? (
                        <CheckCircle2 className="size-5 text-emerald-500" />
                      ) : (
                        <Circle className="size-5 text-muted-foreground hover:text-primary" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "truncate font-medium",
                          t.status === "done" &&
                            "text-muted-foreground line-through",
                        )}
                      >
                        {t.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        {t.dueDate && (
                          <span className={overdue ? "text-destructive" : ""}>
                            Due {formatDate(t.dueDate)}
                          </span>
                        )}
                        {t.labels.map((l) => (
                          <Badge key={l} tone="outline">
                            {l}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <PriorityBadge priority={t.priority} />
                    <TaskStatusSelect
                      status={t.status}
                      onSelect={(s) => move(t.id, s)}
                    />
                    {assignee && (
                      <Avatar
                        name={assignee.name}
                        colorIndex={assignee.avatarColor}
                        size="xs"
                      />
                    )}
                    {actions(t)}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead
                  sortable
                  sortDir={table.sortDirFor("title")}
                  onSort={() => table.toggleSort("title")}
                >
                  Task
                </TableHead>
                <TableHead>Status</TableHead>
                <TableHead
                  sortable
                  sortDir={table.sortDirFor("priority")}
                  onSort={() => table.toggleSort("priority")}
                >
                  Priority
                </TableHead>
                <TableHead>Labels</TableHead>
                <TableHead
                  sortable
                  sortDir={table.sortDirFor("dueDate")}
                  onSort={() => table.toggleSort("dueDate")}
                >
                  Due date
                </TableHead>
                <TableHead>Assignee</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.filtered.length === 0 ? (
                <TableEmpty colSpan={7}>
                  {activeTasks.length === 0 ? (
                    <EmptyState
                      title="No tasks yet"
                      description="Create your first task."
                      action={
                        <Button onClick={() => setFormOpen(true)}>
                          <Plus /> Add task
                        </Button>
                      }
                    />
                  ) : (
                    <NoResults
                      onClear={() => {
                        table.setQuery("");
                        setPriorityFilter("all");
                      }}
                    />
                  )}
                </TableEmpty>
              ) : (
                table.filtered.map((t) => {
                  const assignee = t.assignedTo
                    ? teamMap.get(t.assignedTo)
                    : null;
                  return (
                    <TableRow key={t.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => complete(t)}
                            aria-label="Toggle complete"
                          >
                            {t.status === "done" ? (
                              <CheckCircle2 className="size-4 text-emerald-500" />
                            ) : (
                              <Circle className="size-4 text-muted-foreground" />
                            )}
                          </button>
                          <span
                            className={cn(
                              "font-medium",
                              t.status === "done" &&
                                "text-muted-foreground line-through",
                            )}
                          >
                            {t.title}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <TaskStatusSelect
                          status={t.status}
                          onSelect={(s) => move(t.id, s)}
                        />
                      </TableCell>
                      <TableCell>
                        <PriorityBadge priority={t.priority} />
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {t.labels.slice(0, 2).map((l) => (
                            <Badge key={l} tone="outline">
                              {l}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {t.dueDate ? formatDate(t.dueDate) : "—"}
                      </TableCell>
                      <TableCell>
                        {assignee ? (
                          <Avatar
                            name={assignee.name}
                            colorIndex={assignee.avatarColor}
                            size="xs"
                          />
                        ) : (
                          "—"
                        )}
                      </TableCell>
                      <TableCell>{actions(t)}</TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </Card>
      )}

      <TaskFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        initial={editing}
        defaultStatus={defaultStatus}
        onSave={save}
      />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete task?"
        description={
          deleting ? `This will permanently remove "${deleting.title}".` : ""
        }
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleting) {
            remove(deleting.id);
            toast.success("Task deleted");
            setDeleting(null);
          }
        }}
      />
    </PageContainer>
  );
}

function SummaryStat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <Card className="p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-1 text-xl font-semibold tabular-nums",
          accent && "text-destructive",
        )}
      >
        {value}
      </p>
    </Card>
  );
}
