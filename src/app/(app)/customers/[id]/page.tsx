"use client";

import {
  ArrowLeft,
  Building2,
  Calendar,
  FileText,
  Globe,
  Handshake,
  Mail,
  MapPin,
  MessageSquarePlus,
  Pencil,
  Phone,
  Trash2,
  UserCircle,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import * as React from "react";
import { ActivityFeed } from "@/components/features/activity-feed";
import {
  CustomerStatusBadge,
  PriorityBadge,
  StageBadge,
  TaskStatusBadge,
} from "@/components/features/badges";
import { CustomerFormDialog } from "@/components/features/customer-form";
import { PageContainer } from "@/components/shell/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Textarea } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import { useTeamMap } from "@/hooks/use-crm";
import { useCollection } from "@/hooks/use-storage";
import { KEYS } from "@/lib/storage";
import type {
  Activity,
  CrmDocument,
  Customer,
  Deal,
  Note,
  Task,
} from "@/lib/types";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  timeAgo,
  uid,
} from "@/lib/utils";

export default function CustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const {
    data: customers,
    hydrated,
    update,
    remove,
  } = useCollection<Customer>(KEYS.customers);
  const { data: deals } = useCollection<Deal>(KEYS.deals);
  const { data: tasks } = useCollection<Task>(KEYS.tasks);
  const { data: activities } = useCollection<Activity>(KEYS.activities);
  const { data: documents } = useCollection<CrmDocument>(KEYS.documents);
  const {
    data: notes,
    create: createNote,
    remove: removeNote,
  } = useCollection<Note>(KEYS.notes);
  const teamMap = useTeamMap();

  const [tab, setTab] = React.useState("overview");
  const [editOpen, setEditOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [noteBody, setNoteBody] = React.useState("");

  const customer = customers.find((c) => c.id === id);
  const customerDeals = deals.filter((d) => d.customerId === id);
  const customerTasks = tasks.filter((t) => t.relatedTo?.id === id);
  const customerActivities = activities.filter((a) => a.entity?.id === id);
  const customerDocs = documents.filter((d) => d.relatedTo?.id === id);
  const customerNotes = notes
    .filter((n) => n.entityId === id)
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

  if (!hydrated) {
    return (
      <PageContainer>
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </PageContainer>
    );
  }

  if (!customer) {
    return (
      <PageContainer>
        <EmptyState
          icon={UserCircle}
          title="Customer not found"
          description="This customer may have been deleted."
          action={
            <Button onClick={() => router.push("/customers")}>
              <ArrowLeft /> Back to customers
            </Button>
          }
        />
      </PageContainer>
    );
  }

  const assignee = customer.assignedTo
    ? teamMap.get(customer.assignedTo)
    : null;

  const addNote = () => {
    if (!noteBody.trim()) return;
    createNote({
      id: uid("note"),
      entityType: "customer",
      entityId: id,
      authorId: null,
      body: noteBody.trim(),
      createdAt: new Date().toISOString(),
    });
    setNoteBody("");
    update(id, { lastActivityAt: new Date().toISOString() });
    toast.success("Note added");
  };

  const tabs = [
    { value: "overview", label: "Overview" },
    { value: "activity", label: "Activity", count: customerActivities.length },
    { value: "deals", label: "Deals", count: customerDeals.length },
    { value: "tasks", label: "Tasks", count: customerTasks.length },
    { value: "notes", label: "Notes", count: customerNotes.length },
    { value: "documents", label: "Documents", count: customerDocs.length },
  ];

  return (
    <PageContainer>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link
          href="/customers"
          className="inline-flex items-center gap-1 hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Customers
        </Link>
        <span>/</span>
        <span className="font-medium text-foreground">{customer.name}</span>
      </div>

      {/* Header card */}
      <Card>
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <Avatar
              name={customer.name}
              colorIndex={customer.avatarColor}
              size="xl"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight">
                  {customer.name}
                </h1>
                <CustomerStatusBadge status={customer.status} />
              </div>
              <p className="text-muted-foreground">
                {customer.jobTitle ? `${customer.jobTitle} · ` : ""}
                {customer.company}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Mail className="size-3.5" /> {customer.email}
                </span>
                <span className="flex items-center gap-1.5">
                  <Phone className="size-3.5" /> {customer.phone}
                </span>
              </div>
              {customer.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {customer.tags.map((t) => (
                    <Badge key={t} tone="outline">
                      {t}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() =>
                toast.info("Compose email", `Emailing ${customer.name}…`)
              }
            >
              <Mail /> Email
            </Button>
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <Pencil /> Edit
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="text-destructive"
              aria-label="Delete"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MiniStat
          label="Lifetime value"
          value={formatCurrency(customer.value)}
        />
        <MiniStat
          label="Open deals"
          value={String(
            customerDeals.filter((d) => d.stage !== "won" && d.stage !== "lost")
              .length,
          )}
        />
        <MiniStat
          label="Open tasks"
          value={String(
            customerTasks.filter((t) => t.status !== "done").length,
          )}
        />
        <MiniStat
          label="Customer since"
          value={formatDate(customer.createdAt, {
            month: "short",
            year: "numeric",
          })}
        />
      </div>

      <Tabs tabs={tabs} value={tab} onValueChange={setTab} />

      {tab === "overview" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent activity</CardTitle>
              </CardHeader>
              <CardContent>
                {customerActivities.length ? (
                  <ActivityFeed activities={customerActivities} limit={6} />
                ) : (
                  <EmptyState compact title="No activity yet" />
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Open deals</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {customerDeals.length ? (
                  customerDeals
                    .slice(0, 4)
                    .map((d) => <DealRow key={d.id} deal={d} />)
                ) : (
                  <EmptyState compact title="No deals" />
                )}
              </CardContent>
            </Card>
          </div>
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <DetailRow
                  icon={<Building2 />}
                  label="Company"
                  value={customer.company}
                />
                {customer.website && (
                  <DetailRow
                    icon={<Globe />}
                    label="Website"
                    value={customer.website}
                  />
                )}
                <DetailRow
                  icon={<Mail />}
                  label="Email"
                  value={customer.email}
                />
                <DetailRow
                  icon={<Phone />}
                  label="Phone"
                  value={customer.phone}
                />
                {customer.address?.city && (
                  <DetailRow
                    icon={<MapPin />}
                    label="Location"
                    value={`${customer.address.city}, ${customer.address.state}`}
                  />
                )}
                <DetailRow
                  icon={<Calendar />}
                  label="Created"
                  value={formatDate(customer.createdAt)}
                />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Owner</CardTitle>
              </CardHeader>
              <CardContent>
                {assignee ? (
                  <div className="flex items-center gap-3">
                    <Avatar
                      name={assignee.name}
                      colorIndex={assignee.avatarColor}
                    />
                    <div>
                      <p className="text-sm font-medium">{assignee.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {assignee.jobTitle}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Unassigned</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {tab === "activity" && (
        <Card>
          <CardContent className="p-6">
            {customerActivities.length ? (
              <ActivityFeed activities={customerActivities} />
            ) : (
              <EmptyState
                title="No activity"
                description="Interactions with this customer will show up here."
              />
            )}
          </CardContent>
        </Card>
      )}

      {tab === "deals" && (
        <Card>
          <CardContent className="space-y-2 p-4">
            {customerDeals.length ? (
              customerDeals.map((d) => <DealRow key={d.id} deal={d} />)
            ) : (
              <EmptyState
                icon={Handshake}
                title="No deals"
                description="This customer has no deals yet."
              />
            )}
          </CardContent>
        </Card>
      )}

      {tab === "tasks" && (
        <Card>
          <CardContent className="space-y-2 p-4">
            {customerTasks.length ? (
              customerTasks.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center gap-3 rounded-lg border border-border p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{t.title}</p>
                    {t.dueDate && (
                      <p className="text-xs text-muted-foreground">
                        Due {formatDate(t.dueDate)}
                      </p>
                    )}
                  </div>
                  <PriorityBadge priority={t.priority} />
                  <TaskStatusBadge status={t.status} />
                </div>
              ))
            ) : (
              <EmptyState
                icon={FileText}
                title="No tasks"
                description="No tasks are linked to this customer."
              />
            )}
          </CardContent>
        </Card>
      )}

      {tab === "notes" && (
        <Card>
          <CardContent className="space-y-4 p-6">
            <div className="space-y-2">
              <Textarea
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Add a note about this customer…"
                rows={3}
              />
              <div className="flex justify-end">
                <Button onClick={addNote} disabled={!noteBody.trim()}>
                  <MessageSquarePlus /> Add note
                </Button>
              </div>
            </div>
            <div className="space-y-3">
              {customerNotes.length ? (
                customerNotes.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-lg border border-border p-3"
                  >
                    <p className="text-sm">{n.body}</p>
                    <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                      <span>{formatDateTime(n.createdAt)}</span>
                      <button
                        type="button"
                        className="hover:text-destructive"
                        onClick={() => {
                          removeNote(n.id);
                          toast.success("Note deleted");
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <EmptyState
                  compact
                  title="No notes yet"
                  description="Add your first note above."
                />
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "documents" && (
        <Card>
          <CardContent className="space-y-2 p-4">
            {customerDocs.length ? (
              customerDocs.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center gap-3 rounded-lg border border-border p-3"
                >
                  <div className="flex size-9 items-center justify-center rounded-md bg-muted">
                    <FileText className="size-4 text-muted-foreground" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{d.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Updated {timeAgo(d.updatedAt)}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toast.info("Downloading", d.name)}
                  >
                    Download
                  </Button>
                </div>
              ))
            ) : (
              <EmptyState
                icon={FileText}
                title="No documents"
                description="No files are attached to this customer."
              />
            )}
          </CardContent>
        </Card>
      )}

      <CustomerFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        initial={customer}
        onSave={(c) => {
          update(c.id, c);
          toast.success("Customer updated");
        }}
      />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete customer?"
        description={`This will permanently remove ${customer.name}. This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={() => {
          remove(id);
          toast.success("Customer deleted");
          router.push("/customers");
        }}
      />
    </PageContainer>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums">{value}</p>
    </Card>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-8 items-center justify-center rounded-md bg-muted text-muted-foreground [&_svg]:size-4">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate font-medium">{value}</p>
      </div>
    </div>
  );
}

function DealRow({ deal }: { deal: Deal }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border p-3">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{deal.title}</p>
        <p className="text-xs text-muted-foreground">
          Closing {formatDate(deal.closingDate)}
        </p>
      </div>
      <span className="font-semibold tabular-nums">
        {formatCurrency(deal.value)}
      </span>
      <StageBadge stage={deal.stage} />
    </div>
  );
}
