"use client";

import {
  LayoutGrid,
  Mail,
  MoreHorizontal,
  Pencil,
  Phone,
  Search,
  Shield,
  Table as TableIcon,
  Trash2,
  UserRoundPlus,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { RoleBadge } from "@/components/features/badges";
import { PageContainer, PageHeader } from "@/components/shell/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ConfirmDialog,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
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
import { NoResults } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { useCollection } from "@/hooks/use-storage";
import { useDebounce } from "@/hooks/use-debounce";
import { TEAM_ROLE } from "@/lib/constants";
import { KEYS } from "@/lib/storage";
import type { TeamMember, TeamRole } from "@/lib/types";
import { formatCompactCurrency, hashIndex, uid } from "@/lib/utils";

export default function TeamPage() {
  const {
    data: team,
    hydrated,
    create,
    update,
    remove,
  } = useCollection<TeamMember>(KEYS.team);
  const [view, setView] = React.useState<"grid" | "table">("grid");
  const [searchInput, setSearchInput] = React.useState("");
  const [query, setQuery] = React.useState("");
  const debouncedSearch = useDebounce(searchInput, 300);
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional
  React.useEffect(() => { setQuery(debouncedSearch); }, [debouncedSearch]);
  const [roleFilter, setRoleFilter] = React.useState<TeamRole | "all">("all");
  const [inviteOpen, setInviteOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<TeamMember | null>(null);
  const [removing, setRemoving] = React.useState<TeamMember | null>(null);

  const filtered = team.filter(
    (m) =>
      (roleFilter === "all" || m.role === roleFilter) &&
      (!query ||
        `${m.name} ${m.email} ${m.jobTitle}`
          .toLowerCase()
          .includes(query.toLowerCase())),
  );

  const active = team.filter((m) => m.status === "active").length;
  const invited = team.filter((m) => m.status === "invited").length;

  const changeRole = (m: TeamMember, role: TeamRole) => {
    update(m.id, { role });
    toast.success("Role updated", `${m.name} is now ${TEAM_ROLE[role].label}.`);
  };

  const memberActions = (m: TeamMember) => (
    <Dropdown
      align="end"
      trigger={
        <Button variant="ghost" size="icon-sm" aria-label="Member actions">
          <MoreHorizontal className="size-4" />
        </Button>
      }
    >
      <DropdownItem icon={<Pencil />} onSelect={() => setEditing(m)}>
        Edit member
      </DropdownItem>
      <DropdownLabel>Change role</DropdownLabel>
      {(Object.keys(TEAM_ROLE) as TeamRole[]).map((r) => (
        <DropdownItem
          key={r}
          icon={<Shield />}
          onSelect={() => changeRole(m, r)}
          className={m.role === r ? "bg-accent" : ""}
        >
          {TEAM_ROLE[r].label}
        </DropdownItem>
      ))}
      <DropdownSeparator />
      <DropdownItem
        icon={<Trash2 />}
        destructive
        onSelect={() => setRemoving(m)}
      >
        Remove
      </DropdownItem>
    </Dropdown>
  );

  return (
    <PageContainer>
      <PageHeader
        title="Team"
        description="Manage your team members and their roles."
        breadcrumbs={[{ label: "Home", href: "/dashboard" }, { label: "Team" }]}
        actions={
          <Button onClick={() => setInviteOpen(true)}>
            <UserRoundPlus /> Invite member
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SummaryStat label="Total members" value={String(team.length)} />
        <SummaryStat label="Active" value={String(active)} />
        <SummaryStat label="Pending invites" value={String(invited)} />
        <SummaryStat
          label="Total revenue"
          value={formatCompactCurrency(team.reduce((s, m) => s + m.revenue, 0))}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search team…"
            startIcon={<Search />}
            className="sm:max-w-xs"
          />
          <Select
            value={roleFilter}
            onValueChange={(v) => setRoleFilter(v as TeamRole | "all")}
          >
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              {(Object.keys(TEAM_ROLE) as TeamRole[]).map((r) => (
                <SelectItem key={r} value={r}>
                  {TEAM_ROLE[r].label}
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
            { value: "grid", label: "Grid", icon: <LayoutGrid /> },
            { value: "table", label: "Table", icon: <TableIcon /> },
          ]}
        />
      </div>

      {!hydrated ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-52 w-full" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-6">
          <NoResults
            onClear={() => {
              setQuery("");
              setRoleFilter("all");
            }}
          />
        </Card>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((m) => (
            <Card key={m.id} className="p-5 transition-shadow hover:shadow-sm">
              <div className="flex items-start justify-between">
                <Link
                  href={`/team/${m.id}`}
                  className="flex items-center gap-3 group"
                >
                  <Avatar name={m.name} colorIndex={m.avatarColor} size="lg" />
                  <div>
                    <p className="font-medium group-hover:text-primary">
                      {m.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {m.jobTitle}
                    </p>
                  </div>
                </Link>
                {memberActions(m)}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <RoleBadge role={m.role} />
                <Badge
                  tone={
                    m.status === "active"
                      ? "success"
                      : m.status === "invited"
                        ? "warning"
                        : "danger"
                  }
                >
                  {m.status === "active"
                    ? "Active"
                    : m.status === "invited"
                      ? "Invited"
                      : "Suspended"}
                </Badge>
              </div>
              <div className="mt-4 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    Quota attainment
                  </span>
                  <span className="font-medium">
                    {Math.round((m.revenue / m.quota) * 100)}%
                  </span>
                </div>
                <Progress
                  value={(m.revenue / m.quota) * 100}
                  className="h-1.5"
                />
              </div>
              <div className="mt-4 flex items-center gap-3 border-t border-border pt-3 text-xs text-muted-foreground">
                <a
                  href={`mailto:${m.email}`}
                  className="flex items-center gap-1 hover:text-foreground"
                >
                  <Mail className="size-3.5" /> Email
                </a>
                {m.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="size-3.5" /> {m.phone}
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead>Attainment</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>
                    <Link
                      href={`/team/${m.id}`}
                      className="flex items-center gap-2.5 group"
                    >
                      <Avatar
                        name={m.name}
                        colorIndex={m.avatarColor}
                        size="sm"
                      />
                      <div>
                        <p className="font-medium group-hover:text-primary">
                          {m.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {m.email}
                        </p>
                      </div>
                    </Link>
                  </TableCell>
                  <TableCell>
                    <RoleBadge role={m.role} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {m.department}
                  </TableCell>
                  <TableCell>
                    <Badge
                      tone={
                        m.status === "active"
                          ? "success"
                          : m.status === "invited"
                            ? "warning"
                            : "danger"
                      }
                    >
                      {m.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {formatCompactCurrency(m.revenue)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress
                        value={(m.revenue / m.quota) * 100}
                        className="h-1.5 w-16"
                      />
                      <span className="text-xs text-muted-foreground">
                        {Math.round((m.revenue / m.quota) * 100)}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>{memberActions(m)}</TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableEmpty colSpan={7}>
                  <NoResults />
                </TableEmpty>
              )}
            </TableBody>
          </Table>
        </Card>
      )}

      <MemberFormDialog
        open={inviteOpen || !!editing}
        onOpenChange={(o) => {
          if (!o) {
            setInviteOpen(false);
            setEditing(null);
          }
        }}
        initial={editing}
        onSave={(m) => {
          if (team.some((x) => x.id === m.id)) {
            update(m.id, m);
            toast.success("Member updated");
          } else {
            create(m);
            toast.success(
              "Invitation sent",
              `${m.name} was invited to the team.`,
            );
          }
        }}
      />
      <ConfirmDialog
        open={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
        title="Remove team member?"
        description={
          removing ? `${removing.name} will lose access to your workspace.` : ""
        }
        confirmLabel="Remove"
        onConfirm={() => {
          if (removing) {
            remove(removing.id);
            toast.success("Member removed");
            setRemoving(null);
          }
        }}
      />
    </PageContainer>
  );
}

function MemberFormDialog({
  open,
  onOpenChange,
  initial,
  onSave,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  initial?: TeamMember | null;
  onSave: (m: TeamMember) => void;
}) {
  const [form, setForm] = React.useState({
    name: "",
    email: "",
    role: "sales-rep" as TeamRole,
    jobTitle: "",
    department: "Sales",
  });
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  React.useEffect(() => {
    if (!open) return;
    if (initial)
      setForm({
        name: initial.name,
        email: initial.email,
        role: initial.role,
        jobTitle: initial.jobTitle,
        department: initial.department ?? "Sales",
      });
    else
      setForm({
        name: "",
        email: "",
        role: "sales-rep",
        jobTitle: "",
        department: "Sales",
      });
    setErrors({});
  }, [open, initial]);

  const submit = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = "Enter a valid email";
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({
      id: initial?.id ?? uid("team"),
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      status: initial?.status ?? "invited",
      avatarColor: initial?.avatarColor ?? hashIndex(form.name),
      jobTitle: form.jobTitle.trim() || "Team member",
      department: form.department,
      joinedAt: initial?.joinedAt ?? new Date().toISOString(),
      dealsClosed: initial?.dealsClosed ?? 0,
      revenue: initial?.revenue ?? 0,
      quota: initial?.quota ?? 250000,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {initial ? "Edit member" : "Invite team member"}
          </DialogTitle>
          <DialogDescription>
            {initial
              ? "Update member details."
              : "Send an invitation to join your workspace."}
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Full name"
              required
              error={errors.name}
              htmlFor="m-name"
              className="sm:col-span-2"
            >
              <Input
                id="m-name"
                value={form.name}
                invalid={!!errors.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="Alex Morgan"
              />
            </Field>
            <Field
              label="Email"
              required
              error={errors.email}
              htmlFor="m-email"
              className="sm:col-span-2"
            >
              <Input
                id="m-email"
                type="email"
                value={form.email}
                invalid={!!errors.email}
                onChange={(e) =>
                  setForm((f) => ({ ...f, email: e.target.value }))
                }
                placeholder="alex@vendorco.com"
              />
            </Field>
            <Field label="Job title" htmlFor="m-title">
              <Input
                id="m-title"
                value={form.jobTitle}
                onChange={(e) =>
                  setForm((f) => ({ ...f, jobTitle: e.target.value }))
                }
                placeholder="Sales Rep"
              />
            </Field>
            <Field label="Role" htmlFor="m-role">
              <Select
                value={form.role}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, role: v as TeamRole }))
                }
              >
                <SelectTrigger id="m-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(TEAM_ROLE) as TeamRole[]).map((r) => (
                    <SelectItem key={r} value={r}>
                      {TEAM_ROLE[r].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit}>
            {initial ? "Save changes" : "Send invite"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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
