"use client";

import {
  Archive,
  Copy,
  KanbanSquare,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Table as TableIcon,
  Target,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import { StageBadge } from "@/components/features/badges";
import { KanbanBoard, type KanbanColumn } from "@/components/features/kanban";
import { LeadFormDialog } from "@/components/features/lead-form";
import { PageContainer, PageHeader } from "@/components/shell/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import {
  Dropdown,
  DropdownItem,
  DropdownSeparator,
} from "@/components/ui/dropdown";
import { EmptyState, NoResults } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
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
import { LEAD_SOURCE, LEAD_STAGES } from "@/lib/constants";
import { KEYS } from "@/lib/storage";
import type { Customer, Lead, LeadStage } from "@/lib/types";
import { formatCurrency, formatDate, timeAgo, uid } from "@/lib/utils";

const COLUMNS: KanbanColumn[] = LEAD_STAGES.map((s) => ({
  id: s.id,
  label: s.label,
  tone: s.tone,
}));

export default function LeadsPage() {
  return (
    <React.Suspense fallback={null}>
      <LeadsView />
    </React.Suspense>
  );
}

function LeadsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    data: leads,
    hydrated,
    create,
    update,
    remove,
  } = useCollection<Lead>(KEYS.leads);
  const { create: createCustomer } = useCollection<Customer>(KEYS.customers);
  const teamMap = useTeamMap();

  const [view, setView] = React.useState<"kanban" | "table">("kanban");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Lead | null>(null);
  const [defaultStage, setDefaultStage] = React.useState<
    LeadStage | undefined
  >();
  const [deleting, setDeleting] = React.useState<Lead | null>(null);
  const [converting, setConverting] = React.useState<Lead | null>(null);
  const [stageFilter, setStageFilter] = React.useState<LeadStage | "all">(
    "all",
  );
  const [searchInput, setSearchInput] = React.useState("");

  React.useEffect(() => {
    if (searchParams.get("new") === "1") {
      setEditing(null);
      setDefaultStage(undefined);
      setFormOpen(true);
      router.replace("/leads");
    }
  }, [searchParams, router]);

  const activeLeads = React.useMemo(
    () => leads.filter((l) => !l.archived),
    [leads],
  );

  const table = useDataTable<Lead>({
    data: activeLeads,
    searchText: (l) => `${l.name} ${l.company} ${l.email}`,
    filter: (l) => (stageFilter === "all" ? true : l.stage === stageFilter),
    sorters: {
      name: (a, b) => a.name.localeCompare(b.name),
      value: (a, b) => a.value - b.value,
      createdAt: (a, b) => +new Date(a.createdAt) - +new Date(b.createdAt),
    },
    initialSort: { key: "createdAt", dir: "desc" },
  });

  const debouncedSearch = useDebounce(searchInput, 300);
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional
  React.useEffect(() => { table.setQuery(debouncedSearch); }, [debouncedSearch]);

  const kanbanLeads = React.useMemo(() => {
    const q = table.query.trim().toLowerCase();
    return activeLeads.filter(
      (l) => !q || `${l.name} ${l.company}`.toLowerCase().includes(q),
    );
  }, [activeLeads, table.query]);

  const save = (lead: Lead) => {
    if (leads.some((l) => l.id === lead.id)) {
      update(lead.id, lead);
      toast.success("Lead updated");
    } else {
      create(lead);
      toast.success("Lead created", `${lead.name} added to your pipeline.`);
    }
  };

  const move = (id: string, stage: string) => {
    update(id, {
      stage: stage as LeadStage,
      updatedAt: new Date().toISOString(),
    });
    const label = LEAD_STAGES.find((s) => s.id === stage)?.label;
    toast.success("Stage updated", `Lead moved to ${label}.`);
  };

  const convert = () => {
    if (!converting) return;
    const now = new Date().toISOString();
    createCustomer({
      id: uid("cust"),
      name: converting.name,
      company: converting.company,
      email: converting.email,
      phone: converting.phone,
      status: "active",
      tags: converting.tags,
      assignedTo: converting.assignedTo,
      avatarColor: converting.avatarColor,
      value: converting.value,
      lastActivityAt: now,
      createdAt: now,
    });
    remove(converting.id);
    toast.success("Lead converted", `${converting.name} is now a customer.`);
    setConverting(null);
  };

  const duplicate = (l: Lead) => {
    create({
      ...l,
      id: uid("lead"),
      name: `${l.name} (copy)`,
      createdAt: new Date().toISOString(),
    });
    toast.success("Lead duplicated");
  };

  const totalValue = activeLeads.reduce((s, l) => s + l.value, 0);
  const won = activeLeads.filter((l) => l.stage === "won").length;

  const actions = (l: Lead) => (
    <Dropdown
      align="end"
      trigger={
        <Button variant="ghost" size="icon-sm" aria-label="Lead actions">
          <MoreHorizontal className="size-4" />
        </Button>
      }
    >
      <DropdownItem
        icon={<Pencil />}
        onSelect={() => {
          setEditing(l);
          setFormOpen(true);
        }}
      >
        Edit
      </DropdownItem>
      <DropdownItem icon={<UserCheck />} onSelect={() => setConverting(l)}>
        Convert to customer
      </DropdownItem>
      <DropdownItem icon={<Copy />} onSelect={() => duplicate(l)}>
        Duplicate
      </DropdownItem>
      <DropdownItem
        icon={<Archive />}
        onSelect={() => {
          update(l.id, { archived: true });
          toast.success("Lead archived");
        }}
      >
        Archive
      </DropdownItem>
      <DropdownSeparator />
      <DropdownItem
        icon={<Trash2 />}
        destructive
        onSelect={() => setDeleting(l)}
      >
        Delete
      </DropdownItem>
    </Dropdown>
  );

  return (
    <PageContainer>
      <PageHeader
        title="Leads"
        description="Track and nurture leads through your sales pipeline."
        breadcrumbs={[
          { label: "Home", href: "/dashboard" },
          { label: "Leads" },
        ]}
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setDefaultStage(undefined);
              setFormOpen(true);
            }}
          >
            <Plus /> Add lead
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <SummaryStat label="Total leads" value={String(activeLeads.length)} />
        <SummaryStat
          label="Pipeline value"
          value={formatCurrency(totalValue)}
        />
        <SummaryStat label="Won" value={String(won)} />
        <SummaryStat
          label="Avg. deal size"
          value={formatCurrency(
            activeLeads.length
              ? Math.round(totalValue / activeLeads.length)
              : 0,
          )}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search leads…"
            startIcon={<Search />}
            className="sm:max-w-xs"
          />
          {view === "table" && (
            <Select
              value={stageFilter}
              onValueChange={(v) =>
                setStageFilter(v as LeadStage | "all")
              }
            >
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All stages</SelectItem>
                {LEAD_STAGES.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
        <Tabs
          variant="pill"
          value={view}
          onValueChange={(v) => setView(v as "kanban" | "table")}
          tabs={[
            { value: "kanban", label: "Board", icon: <KanbanSquare /> },
            { value: "table", label: "Table", icon: <TableIcon /> },
          ]}
        />
      </div>

      {!hydrated ? (
        <Skeleton className="h-96 w-full" />
      ) : view === "kanban" ? (
        activeLeads.length === 0 ? (
          <Card className="p-6">
            <EmptyState
              icon={Target}
              title="No leads yet"
              description="Create your first lead to start building your pipeline."
              action={
                <Button onClick={() => setFormOpen(true)}>
                  <Plus /> Add lead
                </Button>
              }
            />
          </Card>
        ) : (
          <KanbanBoard
            columns={COLUMNS}
            items={kanbanLeads}
            columnOf={(l) => l.stage}
            amountOf={(l) => l.value}
            onMove={move}
            renderCard={(l) => {
              const assignee = l.assignedTo ? teamMap.get(l.assignedTo) : null;
              return (
                <Card className="cursor-grab p-3 shadow-xs transition-shadow hover:shadow-sm active:cursor-grabbing">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Avatar
                        name={l.name}
                        colorIndex={l.avatarColor}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{l.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {l.company}
                        </p>
                      </div>
                    </div>
                    {actions(l)}
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm font-semibold tabular-nums">
                      {formatCurrency(l.value)}
                    </span>
                    <Badge tone="outline">{LEAD_SOURCE[l.source]}</Badge>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{timeAgo(l.createdAt)}</span>
                    {assignee && (
                      <Avatar
                        name={assignee.name}
                        colorIndex={assignee.avatarColor}
                        size="xs"
                      />
                    )}
                  </div>
                </Card>
              );
            }}
          />
        )
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead
                  sortable
                  sortDir={table.sortDirFor("name")}
                  onSort={() => table.toggleSort("name")}
                >
                  Lead
                </TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead>Source</TableHead>
                <TableHead
                  className="text-right"
                  sortable
                  sortDir={table.sortDirFor("value")}
                  onSort={() => table.toggleSort("value")}
                >
                  Value
                </TableHead>
                <TableHead>Assigned</TableHead>
                <TableHead
                  sortable
                  sortDir={table.sortDirFor("createdAt")}
                  onSort={() => table.toggleSort("createdAt")}
                >
                  Created
                </TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.rows.length === 0 ? (
                <TableEmpty colSpan={8}>
                  <NoResults
                    onClear={() => {
                      table.setQuery("");
                      setStageFilter("all");
                    }}
                  />
                </TableEmpty>
              ) : (
                table.rows.map((l) => {
                  const assignee = l.assignedTo
                    ? teamMap.get(l.assignedTo)
                    : null;
                  return (
                    <TableRow key={l.id}>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <Avatar
                            name={l.name}
                            colorIndex={l.avatarColor}
                            size="sm"
                          />
                          <span className="font-medium">{l.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {l.company}
                      </TableCell>
                      <TableCell>
                        <StageBadge stage={l.stage} />
                      </TableCell>
                      <TableCell>
                        <Badge tone="outline">{LEAD_SOURCE[l.source]}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {formatCurrency(l.value)}
                      </TableCell>
                      <TableCell>
                        {assignee ? (
                          <Avatar
                            name={assignee.name}
                            colorIndex={assignee.avatarColor}
                            size="xs"
                          />
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            —
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {formatDate(l.createdAt)}
                      </TableCell>
                      <TableCell>{actions(l)}</TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
          {table.total > 0 && (
            <div className="border-t border-border px-4">
              <Pagination
                page={table.page}
                pageSize={table.pageSize}
                total={table.total}
                onPageChange={table.setPage}
                onPageSizeChange={table.setPageSize}
              />
            </div>
          )}
        </Card>
      )}

      <LeadFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        initial={editing}
        defaultStage={defaultStage}
        onSave={save}
      />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete lead?"
        description={
          deleting ? `This will permanently remove ${deleting.name}.` : ""
        }
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleting) {
            remove(deleting.id);
            toast.success("Lead deleted");
            setDeleting(null);
          }
        }}
      />
      <ConfirmDialog
        open={!!converting}
        onOpenChange={(o) => !o && setConverting(null)}
        title="Convert to customer?"
        description={
          converting
            ? `${converting.name} will be added to your customers and removed from leads.`
            : ""
        }
        confirmLabel="Convert"
        destructive={false}
        onConfirm={convert}
      />
    </PageContainer>
  );
}

function SummaryStat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums">{value}</p>
    </Card>
  );
}
