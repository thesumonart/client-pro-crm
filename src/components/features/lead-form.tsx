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
import { Input, Textarea } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCollection } from "@/hooks/use-storage";
import { LEAD_SOURCE, LEAD_STAGES } from "@/lib/constants";
import { KEYS } from "@/lib/storage";
import type { Lead, LeadSource, LeadStage, TeamMember } from "@/lib/types";
import { hashIndex, uid } from "@/lib/utils";

export function LeadFormDialog({
  open,
  onOpenChange,
  initial,
  defaultStage,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Lead | null;
  defaultStage?: LeadStage;
  onSave: (lead: Lead) => void;
}) {
  const { data: team } = useCollection<TeamMember>(KEYS.team);
  const [form, setForm] = React.useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    stage: (defaultStage ?? "new") as LeadStage,
    source: "website" as LeadSource,
    value: "",
    assignedTo: "",
    notes: "",
  });
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  React.useEffect(() => {
    if (!open) return;
    if (initial) {
      setForm({
        name: initial.name,
        company: initial.company,
        email: initial.email,
        phone: initial.phone,
        stage: initial.stage,
        source: initial.source,
        value: String(initial.value || ""),
        assignedTo: initial.assignedTo ?? "",
        notes: initial.notes ?? "",
      });
    } else {
      setForm((f) => ({
        ...f,
        name: "",
        company: "",
        email: "",
        phone: "",
        stage: defaultStage ?? "new",
        source: "website",
        value: "",
        assignedTo: "",
        notes: "",
      }));
    }
    setErrors({});
  }, [open, initial, defaultStage]);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.company.trim()) e.company = "Company is required";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = "Enter a valid email";
    setErrors(e);
    if (Object.keys(e).length) return;
    const now = new Date().toISOString();
    onSave({
      id: initial?.id ?? uid("lead"),
      name: form.name.trim(),
      company: form.company.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      stage: form.stage,
      source: form.source,
      value: Number(form.value) || 0,
      assignedTo: form.assignedTo || null,
      tags: initial?.tags ?? [],
      avatarColor: initial?.avatarColor ?? hashIndex(form.name),
      createdAt: initial?.createdAt ?? now,
      updatedAt: now,
      notes: form.notes.trim() || undefined,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>{initial ? "Edit lead" : "Create lead"}</DialogTitle>
          <DialogDescription>
            {initial
              ? "Update this lead's details."
              : "Capture a new lead in your pipeline."}
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Full name"
              required
              error={errors.name}
              htmlFor="l-name"
            >
              <Input
                id="l-name"
                value={form.name}
                invalid={!!errors.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="John Smith"
              />
            </Field>
            <Field
              label="Company"
              required
              error={errors.company}
              htmlFor="l-company"
            >
              <Input
                id="l-company"
                value={form.company}
                invalid={!!errors.company}
                onChange={(e) => set("company", e.target.value)}
                placeholder="Acme Inc."
              />
            </Field>
            <Field label="Email" error={errors.email} htmlFor="l-email">
              <Input
                id="l-email"
                type="email"
                value={form.email}
                invalid={!!errors.email}
                onChange={(e) => set("email", e.target.value)}
                placeholder="john@acme.com"
              />
            </Field>
            <Field label="Phone" htmlFor="l-phone">
              <Input
                id="l-phone"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="+1 (555) 000-0000"
              />
            </Field>
            <Field label="Stage" htmlFor="l-stage">
              <Select
                value={form.stage}
                onValueChange={(v) => set("stage", v)}
              >
                <SelectTrigger id="l-stage">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LEAD_STAGES.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Source" htmlFor="l-source">
              <Select
                value={form.source}
                onValueChange={(v) => set("source", v)}
              >
                <SelectTrigger id="l-source">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(LEAD_SOURCE).map(([k, v]) => (
                    <SelectItem key={k} value={k}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Estimated value ($)" htmlFor="l-value">
              <Input
                id="l-value"
                type="number"
                min={0}
                value={form.value}
                onChange={(e) => set("value", e.target.value)}
                placeholder="15000"
              />
            </Field>
            <Field label="Assigned to" htmlFor="l-assignee">
              <Select
                value={form.assignedTo || "__unassigned__"}
                onValueChange={(v) =>
                  set("assignedTo", v === "__unassigned__" ? "" : v)
                }
              >
                <SelectTrigger id="l-assignee">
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
            <Field label="Notes" className="sm:col-span-2">
              <Textarea
                value={form.notes}
                onChange={(e) => set("notes", e.target.value)}
                placeholder="Context about this lead…"
                rows={2}
              />
            </Field>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit}>
            {initial ? "Save changes" : "Create lead"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
