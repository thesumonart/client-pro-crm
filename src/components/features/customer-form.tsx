"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { MultiSelect } from "@/components/ui/multi-select";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCollection } from "@/hooks/use-storage";
import { CUSTOMER_STATUS } from "@/lib/constants";
import { KEYS } from "@/lib/storage";
import type { Customer, CustomerStatus, TeamMember } from "@/lib/types";
import { hashIndex, uid } from "@/lib/utils";

const TAG_OPTIONS = [
  "VIP",
  "Enterprise",
  "SMB",
  "Renewal",
  "At-risk",
  "Champion",
  "Cold",
  "Warm",
  "Hot",
  "Partner",
].map((t) => ({ value: t, label: t }));

type FormState = {
  name: string;
  company: string;
  email: string;
  phone: string;
  jobTitle: string;
  website: string;
  status: CustomerStatus;
  assignedTo: string;
  tags: string[];
  value: string;
  notes: string;
};

const empty: FormState = {
  name: "",
  company: "",
  email: "",
  phone: "",
  jobTitle: "",
  website: "",
  status: "prospect",
  assignedTo: "",
  tags: [],
  value: "",
  notes: "",
};

export function CustomerFormDialog({
  open,
  onOpenChange,
  initial,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Customer | null;
  onSave: (customer: Customer) => void;
}) {
  const { data: team } = useCollection<TeamMember>(KEYS.team);
  const [form, setForm] = React.useState<FormState>(empty);
  const [errors, setErrors] = React.useState<
    Partial<Record<keyof FormState, string>>
  >({});
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    if (initial) {
      setForm({
        name: initial.name,
        company: initial.company,
        email: initial.email,
        phone: initial.phone,
        jobTitle: initial.jobTitle ?? "",
        website: initial.website ?? "",
        status: initial.status,
        assignedTo: initial.assignedTo ?? "",
        tags: initial.tags,
        value: String(initial.value || ""),
        notes: "",
      });
    } else {
      setForm(empty);
    }
    setErrors({});
  }, [open, initial]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.company.trim()) e.company = "Company is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = "Enter a valid email";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    setSaving(true);
    const now = new Date().toISOString();
    const customer: Customer = {
      id: initial?.id ?? uid("cust"),
      name: form.name.trim(),
      company: form.company.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      jobTitle: form.jobTitle.trim() || undefined,
      website: form.website.trim() || undefined,
      status: form.status,
      assignedTo: form.assignedTo || null,
      tags: form.tags,
      value: Number(form.value) || 0,
      avatarColor: initial?.avatarColor ?? hashIndex(form.name),
      address: initial?.address,
      lastActivityAt: initial?.lastActivityAt ?? now,
      createdAt: initial?.createdAt ?? now,
      archived: initial?.archived,
    };
    onSave(customer);
    setSaving(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>
            {initial ? "Edit customer" : "Add customer"}
          </DialogTitle>
          <DialogDescription>
            {initial
              ? "Update this customer's details."
              : "Create a new customer record."}
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Full name"
              required
              error={errors.name}
              htmlFor="c-name"
            >
              <Input
                id="c-name"
                value={form.name}
                invalid={!!errors.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="Jane Cooper"
              />
            </Field>
            <Field
              label="Company"
              required
              error={errors.company}
              htmlFor="c-company"
            >
              <Input
                id="c-company"
                value={form.company}
                invalid={!!errors.company}
                onChange={(e) => set("company", e.target.value)}
                placeholder="Acme Inc."
              />
            </Field>
            <Field
              label="Email"
              required
              error={errors.email}
              htmlFor="c-email"
            >
              <Input
                id="c-email"
                type="email"
                value={form.email}
                invalid={!!errors.email}
                onChange={(e) => set("email", e.target.value)}
                placeholder="jane@acme.com"
              />
            </Field>
            <Field label="Phone" htmlFor="c-phone">
              <Input
                id="c-phone"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="+1 (555) 000-0000"
              />
            </Field>
            <Field label="Job title" htmlFor="c-title">
              <Input
                id="c-title"
                value={form.jobTitle}
                onChange={(e) => set("jobTitle", e.target.value)}
                placeholder="VP of Sales"
              />
            </Field>
            <Field label="Website" htmlFor="c-web">
              <Input
                id="c-web"
                value={form.website}
                onChange={(e) => set("website", e.target.value)}
                placeholder="www.acme.com"
              />
            </Field>
            <Field label="Status" htmlFor="c-status">
              <Select
                value={form.status}
                onValueChange={(v) => set("status", v as CustomerStatus)}
              >
                <SelectTrigger id="c-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CUSTOMER_STATUS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>
                      {v.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Assigned to" htmlFor="c-assignee">
              <Select
                value={form.assignedTo || "__unassigned__"}
                onValueChange={(v) =>
                  set("assignedTo", v === "__unassigned__" ? "" : v)
                }
              >
                <SelectTrigger id="c-assignee">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__unassigned__">Unassigned</SelectItem>
                  {team.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Lifetime value ($)" htmlFor="c-value">
              <Input
                id="c-value"
                type="number"
                min={0}
                value={form.value}
                onChange={(e) => set("value", e.target.value)}
                placeholder="25000"
              />
            </Field>
            <Field label="Tags" className="sm:col-span-1">
              <MultiSelect
                options={TAG_OPTIONS}
                value={form.tags}
                onChange={(v) => set("tags", v)}
                allowCreate
                placeholder="Add tags"
              />
            </Field>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit} loading={saving}>
            {initial ? "Save changes" : "Create customer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
