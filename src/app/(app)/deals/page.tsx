"use client";

import {
  Archive,
  CalendarClock,
  Copy,
  Handshake,
  KanbanSquare,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Table as TableIcon,
  Trash2,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import { StageBadge } from "@/components/features/badges";
import { DealFormDialog } from "@/components/features/deal-form";
import { KanbanBoard, type KanbanColumn } from "@/components/features/kanban";
import { PageContainer, PageHeader } from "@/components/shell/page-header";
import { Avatar } from "@/components/ui/avatar";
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
import { Progress, Skeleton } from "@/components/ui/skeleton";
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
import { DEAL_STAGES } from "@/lib/constants";
import { KEYS } from "@/lib/storage";
import type { Deal, DealStage } from "@/lib/types";
import {
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  uid,
} from "@/lib/utils";

const COLUMNS: KanbanColumn[] = DEAL_STAGES.map((s) => ({
  id: s.id,
  label: s.label,
  tone: s.tone,
}));
const PROB: Record<DealStage, number> = {
  new: 10,
  contacted: 25,
  qualified: 45,
  proposal: 60,
  negotiation: 80,
  won: 100,
  lost: 0,
};

export default function DealsPage() {
  return (
    <React.Suspense fallback={null}>
      <DealsView />
    </React.Suspense>
  );
}

function DealsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    data: deals,
    hydrated,
    create,
    update,
    remove,
  } = useCollection<Deal>(KEYS.deals);
  const teamMap = useTeamMap();

  const [view, setView] = React.useState<"kanban" | "table">("kanban");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Deal | null>(null);
  const [defaultStage, setDefaultStage] = React.useState<
    DealStage | undefined
  >();
  const [deleting, setDeleting] = React.useState<Deal | null>(null);
  const [searchInput, setSearchInput] = React.useState("");

  React.useEffect(() => {
    if (searchParams.get("new") === "1") {
      setEditing(null);
      setFormOpen(true);
      router.replace("/deals");
    }
  }, [searchParams, router]);

  const activeDeals = React.useMemo(
    () => deals.filter((d) => !d.archived),
    [deals],
  );

  const table = useDataTable<Deal>({
    data: activeDeals,
    searchText: (d) => `${d.title} ${d.company} ${d.customerName}`,
    sorters: {
      title: (a, b) => a.title.localeCompare(b.title),
      value: (a, b) => a.value - b.value,
      closingDate: (a, b) =>
        +new Date(a.closingDate) - +new Date(b.closingDate),
    },
    initialSort: { key: "value", dir: "desc" },
  });

  const debouncedSearch = useDebounce(searchInput, 300);
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional
  React.useEffect(() => { table.setQuery(debouncedSearch); }, [debouncedSearch]);

  const kanbanDeals = React.useMemo(() => {
    const q = table.query.trim().toLowerCase();
    return activeDeals.filter(
      (d) => !q || `${d.title} ${d.company}`.toLowerCase().includes(q),
    );
  }, [activeDeals, table.query]);

  const save = (deal: Deal) => {
    if (deals.some((d) => d.id === deal.id)) {
      update(deal.id, deal);
      toast.success("Deal updated");
    } else {
      create(deal);
      toast.success("Deal created", `${deal.title} added to your pipeline.`);
    }
  };

  const move = (id: string, stage: string) => {
    const s = stage as DealStage;
    update(id, {
      stage: s,
      probability: PROB[s],
      updatedAt: new Date().toISOString(),
    });
    const label = DEAL_STAGES.find((x) => x.id === stage)?.label;
    if (s === "won") toast.success("Deal won! 🎉", `Moved to ${label}.`);
    else toast.success("Stage updated", `Deal moved to ${label}.`);
  };

  const duplicate = (d: Deal) => {
    create({
      ...d,
      id: uid("deal"),
      title: `${d.title} (copy)`,
      createdAt: new Date().toISOString(),
    });
    toast.success("Deal duplicated");
  };

  const openValue = activeDeals
    .filter((d) => d.stage !== "won" && d.stage !== "lost")
    .reduce((s, d) => s + d.value, 0);
  const wonValue = activeDeals
    .filter((d) => d.stage === "won")
    .reduce((s, d) => s + d.value, 0);
  const weighted = activeDeals
    .filter((d) => d.stage !== "won" && d.stage !== "lost")
    .reduce((s, d) => s + (d.value * d.probability) / 100, 0);

  const actions = (d: Deal) => (
    <Dropdown
      align="end"
      trigger={
        <Button variant="ghost" size="icon-sm" aria-label="Deal actions">
          <MoreHorizontal className="size-4" />
        </Button>
      }
    >
      <DropdownItem
        icon={<Pencil />}
        onSelect={() => {
          setEditing(d);
          setFormOpen(true);
        }}
      >
        Edit
      </DropdownItem>
      <DropdownItem icon={<Copy />} onSelect={() => duplicate(d)}>
        Duplicate
      </DropdownItem>
      <DropdownItem
        icon={<Archive />}
        onSelect={() => {
          update(d.id, { archived: true });
          toast.success("Deal archived");
        }}
      >
        Archive
      </DropdownItem>
      <DropdownSeparator />
      <DropdownItem
        icon={<Trash2 />}
        destructive
        onSelect={() => setDeleting(d)}
      >
        Delete
      </DropdownItem>
    </Dropdown>
  );

  return (
    <PageContainer>
      <PageHeader
        title="Deals"
        description="Manage your deal pipeline and track revenue."
        breadcrumbs={[
          { label: "Home", href: "/dashboard" },
          { label: "Deals" },
        ]}
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setDefaultStage(undefined);
              setFormOpen(true);
            }}
          >
            <Plus /> New deal
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SummaryStat
          label="Open pipeline"
          value={formatCompactCurrency(openValue)}
        />
        <SummaryStat
          label="Weighted value"
          value={formatCompactCurrency(weighted)}
        />
        <SummaryStat
          label="Won this period"
          value={formatCompactCurrency(wonValue)}
        />
        <SummaryStat
          label="Active deals"
          value={String(
            activeDeals.filter((d) => d.stage !== "won" && d.stage !== "lost")
              .length,
          )}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search deals…"
          startIcon={<Search />}
          className="sm:max-w-xs"
        />
        <Tabs
          variant="pill"
          value={view}
          onValueChange={(v) => setView(v as "kanban" | "table")}
          tabs={[
            { value: "kanban", label: "Pipeline", icon: <KanbanSquare /> },
            { value: "table", label: "Table", icon: <TableIcon /> },
          ]}
        />
      </div>

      {!hydrated ? (
        <Skeleton className="h-96 w-full" />
      ) : view === "kanban" ? (
        activeDeals.length === 0 ? (
          <Card className="p-6">
            <EmptyState
              icon={Handshake}
              title="No deals yet"
              description="Add your first deal to start tracking your pipeline."
              action={
                <Button onClick={() => setFormOpen(true)}>
                  <Plus /> New deal
                </Button>
              }
            />
          </Card>
        ) : (
          <KanbanBoard
            columns={COLUMNS}
            items={kanbanDeals}
            columnOf={(d) => d.stage}
            amountOf={(d) => d.value}
            onMove={move}
            renderCard={(d) => {
              const assignee = d.assignedTo ? teamMap.get(d.assignedTo) : null;
              const overdue =
                new Date(d.closingDate).getTime() < Date.now() &&
                d.stage !== "won" &&
                d.stage !== "lost";
              return (
                <Card className="cursor-grab p-3 shadow-xs transition-shadow hover:shadow-sm active:cursor-grabbing">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium leading-snug">
                      {d.title}
                    </p>
                    {actions(d)}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {d.company}
                  </p>
                  <p className="mt-2 text-lg font-semibold tabular-nums">
                    {formatCurrency(d.value)}
                  </p>
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Probability</span>
                      <span className="font-medium">{d.probability}%</span>
                    </div>
                    <Progress value={d.probability} className="h-1.5" />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span
                      className={`flex items-center gap-1 ${overdue ? "text-destructive" : "text-muted-foreground"}`}
                    >
                      <CalendarClock className="size-3" />{" "}
                      {formatDate(d.closingDate, {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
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
                  sortDir={table.sortDirFor("title")}
                  onSort={() => table.toggleSort("title")}
                >
                  Deal
                </TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead
                  className="text-right"
                  sortable
                  sortDir={table.sortDirFor("value")}
                  onSort={() => table.toggleSort("value")}
                >
                  Value
                </TableHead>
                <TableHead>Probability</TableHead>
                <TableHead
                  sortable
                  sortDir={table.sortDirFor("closingDate")}
                  onSort={() => table.toggleSort("closingDate")}
                >
                  Closing
                </TableHead>
                <TableHead>Owner</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.rows.length === 0 ? (
                <TableEmpty colSpan={8}>
                  <NoResults onClear={() => table.setQuery("")} />
                </TableEmpty>
              ) : (
                table.rows.map((d) => {
                  const assignee = d.assignedTo
                    ? teamMap.get(d.assignedTo)
                    : null;
                  return (
                    <TableRow key={d.id}>
                      <TableCell className="font-medium">{d.title}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {d.company}
                      </TableCell>
                      <TableCell>
                        <StageBadge stage={d.stage} />
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {formatCurrency(d.value)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress
                            value={d.probability}
                            className="h-1.5 w-16"
                          />
                          <span className="text-xs text-muted-foreground">
                            {d.probability}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {formatDate(d.closingDate)}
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
                      <TableCell>{actions(d)}</TableCell>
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

      <DealFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        initial={editing}
        defaultStage={defaultStage}
        onSave={save}
      />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete deal?"
        description={
          deleting ? `This will permanently remove "${deleting.title}".` : ""
        }
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleting) {
            remove(deleting.id);
            toast.success("Deal deleted");
            setDeleting(null);
          }
        }}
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
