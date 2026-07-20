"use client";

import {
  Archive,
  Copy,
  Download,
  Eye,
  LayoutGrid,
  Mail,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Table as TableIcon,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import { CustomerStatusBadge } from "@/components/features/badges";
import { CustomerFormDialog } from "@/components/features/customer-form";
import { PageContainer, PageHeader } from "@/components/shell/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ConfirmDialog,
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Dropdown,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
} from "@/components/ui/dropdown";
import { EmptyState, NoResults } from "@/components/ui/empty-state";
import { FileUpload } from "@/components/ui/file-upload";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Tooltip } from "@/components/ui/popover";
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
import { toast } from "@/components/ui/toast";
import { useTeamMap } from "@/hooks/use-crm";
import { useDataTable } from "@/hooks/use-data-table";
import { useDebounce } from "@/hooks/use-debounce";
import { useCollection } from "@/hooks/use-storage";
import { CUSTOMER_STATUS } from "@/lib/constants";
import { downloadCsv } from "@/lib/export";
import { KEYS } from "@/lib/storage";
import type { Customer, CustomerStatus } from "@/lib/types";
import { formatCurrency, formatDate, timeAgo, uid } from "@/lib/utils";

const ALL_COLUMNS = [
  { key: "company", label: "Company" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "status", label: "Status" },
  { key: "tags", label: "Tags" },
  { key: "assignedTo", label: "Assigned" },
  { key: "value", label: "Value" },
  { key: "lastActivityAt", label: "Last activity" },
  { key: "createdAt", label: "Created" },
] as const;
type ColKey = (typeof ALL_COLUMNS)[number]["key"];

export default function CustomersPage() {
  return (
    <React.Suspense fallback={null}>
      <CustomersView />
    </React.Suspense>
  );
}

function CustomersView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    data: customers,
    hydrated,
    create,
    update,
    remove,
    removeMany,
  } = useCollection<Customer>(KEYS.customers);
  const teamMap = useTeamMap();

  const [statusFilter, setStatusFilter] = React.useState<
    CustomerStatus | "all"
  >("all");
  const [view, setView] = React.useState<"table" | "grid">("table");
  const [visibleCols, setVisibleCols] = React.useState<Set<ColKey>>(
    new Set(ALL_COLUMNS.map((c) => c.key)),
  );

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Customer | null>(null);
  const [deleting, setDeleting] = React.useState<Customer | null>(null);
  const [bulkDelete, setBulkDelete] = React.useState(false);
  const [importOpen, setImportOpen] = React.useState(false);

  const filterFn = React.useCallback(
    (c: Customer) =>
      (statusFilter === "all" ? true : c.status === statusFilter) &&
      !c.archived,
    [statusFilter],
  );

  const table = useDataTable<Customer>({
    data: customers,
    searchText: (c) =>
      `${c.name} ${c.company} ${c.email} ${c.phone} ${c.tags.join(" ")}`,
    filter: filterFn,
    sorters: {
      name: (a, b) => a.name.localeCompare(b.name),
      company: (a, b) => a.company.localeCompare(b.company),
      value: (a, b) => a.value - b.value,
      status: (a, b) => a.status.localeCompare(b.status),
      lastActivityAt: (a, b) =>
        +new Date(a.lastActivityAt) - +new Date(b.lastActivityAt),
      createdAt: (a, b) => +new Date(a.createdAt) - +new Date(b.createdAt),
    },
    initialSort: { key: "createdAt", dir: "desc" },
  });

  // Open the create dialog from ?new=1 (dashboard/command palette deep-links).
  React.useEffect(() => {
    if (searchParams.get("new") === "1") {
      setEditing(null);
      setFormOpen(true);
      router.replace("/customers");
    }
  }, [searchParams, router]);

  const handleSave = (c: Customer) => {
    if (customers.some((x) => x.id === c.id)) {
      update(c.id, c);
      toast.success("Customer updated", `${c.name} has been saved.`);
    } else {
      create(c);
      toast.success(
        "Customer created",
        `${c.name} was added to your customers.`,
      );
    }
  };

  const handleDelete = () => {
    if (!deleting) return;
    remove(deleting.id);
    toast.success("Customer deleted", `${deleting.name} was removed.`);
    setDeleting(null);
  };

  const handleBulkDelete = () => {
    removeMany(table.selectedIds);
    toast.success(`${table.selectedIds.length} customers deleted`);
    table.clearSelection();
    setBulkDelete(false);
  };

  const duplicate = (c: Customer) => {
    create({
      ...c,
      id: uid("cust"),
      name: `${c.name} (copy)`,
      createdAt: new Date().toISOString(),
    });
    toast.success("Customer duplicated");
  };

  const archive = (c: Customer) => {
    update(c.id, { archived: true });
    toast.success("Customer archived", `${c.name} moved to archive.`);
  };

  const exportCsv = (rows: Customer[]) => {
    downloadCsv(
      "customers",
      rows.map((c) => ({
        ...c,
        assignedTo: c.assignedTo ? (teamMap.get(c.assignedTo)?.name ?? "") : "",
        tags: c.tags.join("; "),
      })),
      [
        { key: "name", label: "Name" },
        { key: "company", label: "Company" },
        { key: "email", label: "Email" },
        { key: "phone", label: "Phone" },
        { key: "status", label: "Status" },
        { key: "tags", label: "Tags" },
        { key: "assignedTo", label: "Assigned To" },
        { key: "value", label: "Value" },
      ],
    );
    toast.success("Export ready", `${rows.length} customers exported to CSV.`);
  };

  const toggleCol = (key: ColKey) =>
    setVisibleCols((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  const colSpan = 2 + [...visibleCols].length + 1;
  const [searchInput, setSearchInput] = React.useState("");
  const debouncedSearch = useDebounce(searchInput, 300);
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional
  React.useEffect(() => { table.setQuery(debouncedSearch); }, [debouncedSearch]);

  const activeFilters = statusFilter !== "all" || searchInput.length > 0;

  return (
    <PageContainer>
      <PageHeader
        title="Customers"
        description="Manage your customer relationships and accounts."
        breadcrumbs={[
          { label: "Home", href: "/dashboard" },
          { label: "Customers" },
        ]}
        actions={
          <>
            <Button variant="outline" onClick={() => setImportOpen(true)}>
              <Upload /> Import
            </Button>
            <Button variant="outline" onClick={() => exportCsv(table.filtered)}>
              <Download /> Export
            </Button>
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus /> Add customer
            </Button>
          </>
        }
      />

      <Card>
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search customers…"
              startIcon={<Search />}
              className="sm:max-w-xs"
            />
            <Select
              value={statusFilter}
              onValueChange={(v) =>
                setStatusFilter(v as CustomerStatus | "all")
              }
            >
              <SelectTrigger className="sm:w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {Object.entries(CUSTOMER_STATUS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>
                    {v.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {activeFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchInput("");
                  table.setQuery("");
                  setStatusFilter("all");
                }}
              >
                <X className="size-4" /> Clear
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Dropdown
              align="end"
              trigger={
                <Button variant="outline" size="sm">
                  <SlidersHorizontal className="size-4" /> Columns
                </Button>
              }
            >
              <DropdownLabel>Toggle columns</DropdownLabel>
              <DropdownSeparator />
              {ALL_COLUMNS.map((c) => (
                <DropdownItem
                  key={c.key}
                  closeOnSelect={false}
                  onSelect={() => toggleCol(c.key)}
                >
                  <Checkbox
                    checked={visibleCols.has(c.key)}
                    onCheckedChange={() => toggleCol(c.key)}
                  />
                  {c.label}
                </DropdownItem>
              ))}
            </Dropdown>
            <div className="flex items-center rounded-md border border-border p-0.5">
              <button
                type="button"
                onClick={() => setView("table")}
                className={`rounded p-1.5 ${view === "table" ? "bg-accent text-foreground" : "text-muted-foreground"}`}
                aria-label="Table view"
              >
                <TableIcon className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setView("grid")}
                className={`rounded p-1.5 ${view === "grid" ? "bg-accent text-foreground" : "text-muted-foreground"}`}
                aria-label="Grid view"
              >
                <LayoutGrid className="size-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Bulk action bar */}
        {table.selected.size > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-border bg-primary/5 px-4 py-2.5">
            <span className="text-sm font-medium">
              {table.selected.size} selected
            </span>
            <div className="mx-2 h-4 w-px bg-border" />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                toast.success(`Assigned ${table.selected.size} customers`);
                table.clearSelection();
              }}
            >
              <UserPlus className="size-4" /> Assign
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                exportCsv(customers.filter((c) => table.isSelected(c.id)))
              }
            >
              <Download className="size-4" /> Export
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                for (const c of customers.filter((c) =>
                  table.isSelected(c.id),
                )) {
                  update(c.id, { archived: true });
                }
                toast.success("Archived");
                table.clearSelection();
              }}
            >
              <Archive className="size-4" /> Archive
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive hover:bg-destructive/10"
              onClick={() => setBulkDelete(true)}
            >
              <Trash2 className="size-4" /> Delete
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto"
              onClick={() => table.clearSelection()}
            >
              Clear
            </Button>
          </div>
        )}

        {/* Content */}
        {!hydrated ? (
          <TableSkeleton />
        ) : view === "grid" ? (
          <CustomerGrid
            rows={table.rows}
            teamMap={teamMap}
            onEdit={(c) => {
              setEditing(c);
              setFormOpen(true);
            }}
            onDelete={setDeleting}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    checked={table.allPageSelected}
                    indeterminate={
                      table.somePageSelected && !table.allPageSelected
                    }
                    onCheckedChange={table.toggleAllOnPage}
                    aria-label="Select all"
                  />
                </TableHead>
                <TableHead
                  sortable
                  sortDir={table.sortDirFor("name")}
                  onSort={() => table.toggleSort("name")}
                >
                  Customer
                </TableHead>
                {visibleCols.has("company") && (
                  <TableHead
                    sortable
                    sortDir={table.sortDirFor("company")}
                    onSort={() => table.toggleSort("company")}
                  >
                    Company
                  </TableHead>
                )}
                {visibleCols.has("email") && <TableHead>Email</TableHead>}
                {visibleCols.has("phone") && <TableHead>Phone</TableHead>}
                {visibleCols.has("status") && (
                  <TableHead
                    sortable
                    sortDir={table.sortDirFor("status")}
                    onSort={() => table.toggleSort("status")}
                  >
                    Status
                  </TableHead>
                )}
                {visibleCols.has("tags") && <TableHead>Tags</TableHead>}
                {visibleCols.has("assignedTo") && (
                  <TableHead>Assigned</TableHead>
                )}
                {visibleCols.has("value") && (
                  <TableHead
                    className="text-right"
                    sortable
                    sortDir={table.sortDirFor("value")}
                    onSort={() => table.toggleSort("value")}
                  >
                    Value
                  </TableHead>
                )}
                {visibleCols.has("lastActivityAt") && (
                  <TableHead
                    sortable
                    sortDir={table.sortDirFor("lastActivityAt")}
                    onSort={() => table.toggleSort("lastActivityAt")}
                  >
                    Last activity
                  </TableHead>
                )}
                {visibleCols.has("createdAt") && (
                  <TableHead
                    sortable
                    sortDir={table.sortDirFor("createdAt")}
                    onSort={() => table.toggleSort("createdAt")}
                  >
                    Created
                  </TableHead>
                )}
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.rows.length === 0 ? (
                <TableEmpty colSpan={colSpan}>
                  {activeFilters ? (
                    <NoResults
                      onClear={() => {
                        table.setQuery("");
                        setStatusFilter("all");
                      }}
                    />
                  ) : (
                    <EmptyState
                      icon={Users}
                      title="No customers yet"
                      description="Add your first customer to get started."
                      action={
                        <Button
                          onClick={() => {
                            setEditing(null);
                            setFormOpen(true);
                          }}
                        >
                          <Plus /> Add customer
                        </Button>
                      }
                    />
                  )}
                </TableEmpty>
              ) : (
                table.rows.map((c) => {
                  const assignee = c.assignedTo
                    ? teamMap.get(c.assignedTo)
                    : null;
                  return (
                    <TableRow key={c.id} selected={table.isSelected(c.id)}>
                      <TableCell>
                        <Checkbox
                          checked={table.isSelected(c.id)}
                          onCheckedChange={() => table.toggle(c.id)}
                          aria-label={`Select ${c.name}`}
                        />
                      </TableCell>
                      <TableCell>
                        <Link
                          href={`/customers/${c.id}`}
                          className="flex items-center gap-2.5 group"
                        >
                          <Avatar
                            name={c.name}
                            colorIndex={c.avatarColor}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-medium group-hover:text-primary">
                              {c.name}
                            </p>
                            {c.jobTitle && (
                              <p className="truncate text-xs text-muted-foreground">
                                {c.jobTitle}
                              </p>
                            )}
                          </div>
                        </Link>
                      </TableCell>
                      {visibleCols.has("company") && (
                        <TableCell className="text-muted-foreground">
                          {c.company}
                        </TableCell>
                      )}
                      {visibleCols.has("email") && (
                        <TableCell className="text-muted-foreground">
                          {c.email}
                        </TableCell>
                      )}
                      {visibleCols.has("phone") && (
                        <TableCell className="whitespace-nowrap text-muted-foreground">
                          {c.phone}
                        </TableCell>
                      )}
                      {visibleCols.has("status") && (
                        <TableCell>
                          <CustomerStatusBadge status={c.status} />
                        </TableCell>
                      )}
                      {visibleCols.has("tags") && (
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {c.tags.slice(0, 2).map((t) => (
                              <Badge key={t} tone="outline">
                                {t}
                              </Badge>
                            ))}
                            {c.tags.length > 2 && (
                              <Badge tone="neutral">+{c.tags.length - 2}</Badge>
                            )}
                          </div>
                        </TableCell>
                      )}
                      {visibleCols.has("assignedTo") && (
                        <TableCell>
                          {assignee ? (
                            <Tooltip content={assignee.name}>
                              <Avatar
                                name={assignee.name}
                                colorIndex={assignee.avatarColor}
                                size="xs"
                              />
                            </Tooltip>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              —
                            </span>
                          )}
                        </TableCell>
                      )}
                      {visibleCols.has("value") && (
                        <TableCell className="text-right font-medium tabular-nums">
                          {formatCurrency(c.value)}
                        </TableCell>
                      )}
                      {visibleCols.has("lastActivityAt") && (
                        <TableCell className="whitespace-nowrap text-muted-foreground">
                          {timeAgo(c.lastActivityAt)}
                        </TableCell>
                      )}
                      {visibleCols.has("createdAt") && (
                        <TableCell className="whitespace-nowrap text-muted-foreground">
                          {formatDate(c.createdAt)}
                        </TableCell>
                      )}
                      <TableCell>
                        <RowActions
                          onView={() => router.push(`/customers/${c.id}`)}
                          onEdit={() => {
                            setEditing(c);
                            setFormOpen(true);
                          }}
                          onDuplicate={() => duplicate(c)}
                          onArchive={() => archive(c)}
                          onEmail={() =>
                            toast.info("Compose email", `Emailing ${c.name}…`)
                          }
                          onDelete={() => setDeleting(c)}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        )}

        {hydrated && table.total > 0 && (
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

      <CustomerFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        initial={editing}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete customer?"
        description={
          deleting
            ? `This will permanently remove ${deleting.name} and all associated data. This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />
      <ConfirmDialog
        open={bulkDelete}
        onOpenChange={setBulkDelete}
        title={`Delete ${table.selected.size} customers?`}
        description="This will permanently remove the selected customers. This action cannot be undone."
        confirmLabel="Delete all"
        onConfirm={handleBulkDelete}
      />

      <ImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        onImported={(n) =>
          toast.success("Import complete", `${n} customers imported from CSV.`)
        }
      />
    </PageContainer>
  );
}

function RowActions({
  onView,
  onEdit,
  onDuplicate,
  onArchive,
  onEmail,
  onDelete,
}: {
  onView: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onArchive: () => void;
  onEmail: () => void;
  onDelete: () => void;
}) {
  return (
    <Dropdown
      align="end"
      trigger={
        <Button variant="ghost" size="icon-sm" aria-label="Row actions">
          <MoreHorizontal className="size-4" />
        </Button>
      }
    >
      <DropdownItem icon={<Eye />} onSelect={onView}>
        View details
      </DropdownItem>
      <DropdownItem icon={<Pencil />} onSelect={onEdit}>
        Edit
      </DropdownItem>
      <DropdownItem icon={<Copy />} onSelect={onDuplicate}>
        Duplicate
      </DropdownItem>
      <DropdownItem icon={<Mail />} onSelect={onEmail}>
        Send email
      </DropdownItem>
      <DropdownItem icon={<Archive />} onSelect={onArchive}>
        Archive
      </DropdownItem>
      <DropdownSeparator />
      <DropdownItem icon={<Trash2 />} destructive onSelect={onDelete}>
        Delete
      </DropdownItem>
    </Dropdown>
  );
}

function CustomerGrid({
  rows,
  teamMap,
  onEdit,
  onDelete,
}: {
  rows: Customer[];
  teamMap: Map<string, import("@/lib/types").TeamMember>;
  onEdit: (c: Customer) => void;
  onDelete: (c: Customer) => void;
}) {
  if (rows.length === 0) {
    return (
      <div className="p-6">
        <NoResults />
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
      {rows.map((c) => {
        const assignee = c.assignedTo ? teamMap.get(c.assignedTo) : null;
        return (
          <Card key={c.id} className="p-4 transition-shadow hover:shadow-sm">
            <div className="flex items-start justify-between">
              <Link
                href={`/customers/${c.id}`}
                className="flex items-center gap-3 group"
              >
                <Avatar name={c.name} colorIndex={c.avatarColor} size="lg" />
                <div className="min-w-0">
                  <p className="truncate font-medium group-hover:text-primary">
                    {c.name}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">
                    {c.company}
                  </p>
                </div>
              </Link>
              <RowActions
                onView={() => {}}
                onEdit={() => onEdit(c)}
                onDuplicate={() => {}}
                onArchive={() => {}}
                onEmail={() => {}}
                onDelete={() => onDelete(c)}
              />
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status</span>
                <CustomerStatusBadge status={c.status} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Value</span>
                <span className="font-medium tabular-nums">
                  {formatCurrency(c.value)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Assigned</span>
                {assignee ? (
                  <span className="font-medium">{assignee.name}</span>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </div>
            </div>
            {c.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1 border-t border-border pt-3">
                {c.tags.map((t) => (
                  <Badge key={t} tone="outline">
                    {t}
                  </Badge>
                ))}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}

function ImportDialog({
  open,
  onOpenChange,
  onImported,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onImported: (count: number) => void;
}) {
  const [file, setFile] = React.useState<{ name: string; size: number } | null>(
    null,
  );
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Import customers</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <FileUpload
            accept=".csv"
            multiple={false}
            hint="CSV file up to 5MB"
            onFiles={(files) => setFile(files[0])}
          />
          {file && (
            <div className="mt-3 flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm">
              <span className="truncate">{file.name}</span>
              <button
                type="button"
                onClick={() => setFile(null)}
                aria-label="Remove file"
              >
                <X className="size-4 text-muted-foreground" />
              </button>
            </div>
          )}
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            disabled={!file}
            onClick={() => {
              onImported(24);
              onOpenChange(false);
              setFile(null);
            }}
          >
            Import
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function TableSkeleton() {
  return (
    <div className="divide-y divide-border">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3">
          <Skeleton className="size-4 rounded" />
          <Skeleton className="size-8 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-40" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="hidden h-4 w-24 sm:block" />
        </div>
      ))}
    </div>
  );
}
