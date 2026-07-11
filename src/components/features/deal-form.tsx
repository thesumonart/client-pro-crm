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
import { Select } from "@/components/ui/select";
import { useCollection } from "@/hooks/use-storage";
import { DEAL_STAGES } from "@/lib/constants";
import { KEYS } from "@/lib/storage";
import type { Customer, Deal, DealStage, TeamMember } from "@/lib/types";
import { uid } from "@/lib/utils";

const PROB: Record<DealStage, number> = {
  new: 10,
  contacted: 25,
  qualified: 45,
  proposal: 60,
  negotiation: 80,
  won: 100,
  lost: 0,
};

export function DealFormDialog({
  open,
  onOpenChange,
  initial,
  defaultStage,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Deal | null;
  defaultStage?: DealStage;
  onSave: (deal: Deal) => void;
}) {
  const { data: team } = useCollection<TeamMember>(KEYS.team);
  const { data: customers } = useCollection<Customer>(KEYS.customers);
  const [form, setForm] = React.useState({
    title: "",
    customerId: "",
    value: "",
    stage: (defaultStage ?? "new") as DealStage,
    probability: "10",
    closingDate: "",
    assignedTo: "",
  });
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  React.useEffect(() => {
    if (!open) return;
    if (initial) {
      setForm({
        title: initial.title,
        customerId: initial.customerId ?? "",
        value: String(initial.value || ""),
        stage: initial.stage,
        probability: String(initial.probability),
        closingDate: initial.closingDate.slice(0, 10),
        assignedTo: initial.assignedTo ?? "",
      });
    } else {
      const in30 = new Date(Date.now() + 30 * 86400000)
        .toISOString()
        .slice(0, 10);
      setForm({
        title: "",
        customerId: "",
        value: "",
        stage: defaultStage ?? "new",
        probability: String(PROB[defaultStage ?? "new"]),
        closingDate: in30,
        assignedTo: "",
      });
    }
    setErrors({});
  }, [open, initial, defaultStage]);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const onStageChange = (stage: DealStage) =>
    setForm((f) => ({ ...f, stage, probability: String(PROB[stage]) }));

  const submit = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.value || Number(form.value) <= 0) e.value = "Enter a deal value";
    setErrors(e);
    if (Object.keys(e).length) return;
    const cust = customers.find((c) => c.id === form.customerId);
    const now = new Date().toISOString();
    onSave({
      id: initial?.id ?? uid("deal"),
      title: form.title.trim(),
      customerId: form.customerId || null,
      customerName: cust?.name ?? initial?.customerName ?? "",
      company: cust?.company ?? initial?.company ?? "",
      value: Number(form.value) || 0,
      stage: form.stage,
      probability: Number(form.probability) || 0,
      closingDate: new Date(form.closingDate || now).toISOString(),
      assignedTo: form.assignedTo || null,
      createdAt: initial?.createdAt ?? now,
      updatedAt: now,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>{initial ? "Edit deal" : "New deal"}</DialogTitle>
          <DialogDescription>
            {initial
              ? "Update this deal's details."
              : "Add a new deal to your pipeline."}
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Deal title"
              required
              error={errors.title}
              htmlFor="d-title"
              className="sm:col-span-2"
            >
              <Input
                id="d-title"
                value={form.title}
                invalid={!!errors.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="Annual license — Acme Inc."
              />
            </Field>
            <Field label="Customer" htmlFor="d-cust">
              <Select
                id="d-cust"
                value={form.customerId}
                onChange={(e) => set("customerId", e.target.value)}
              >
                <option value="">No customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.company}
                  </option>
                ))}
              </Select>
            </Field>
            <Field
              label="Deal value ($)"
              required
              error={errors.value}
              htmlFor="d-value"
            >
              <Input
                id="d-value"
                type="number"
                min={0}
                value={form.value}
                invalid={!!errors.value}
                onChange={(e) => set("value", e.target.value)}
                placeholder="50000"
              />
            </Field>
            <Field label="Stage" htmlFor="d-stage">
              <Select
                id="d-stage"
                value={form.stage}
                onChange={(e) => onStageChange(e.target.value as DealStage)}
              >
                {DEAL_STAGES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Probability (%)" htmlFor="d-prob">
              <Input
                id="d-prob"
                type="number"
                min={0}
                max={100}
                value={form.probability}
                onChange={(e) => set("probability", e.target.value)}
              />
            </Field>
            <Field label="Expected close date" htmlFor="d-close">
              <Input
                id="d-close"
                type="date"
                value={form.closingDate}
                onChange={(e) => set("closingDate", e.target.value)}
              />
            </Field>
            <Field label="Assigned to" htmlFor="d-assignee">
              <Select
                id="d-assignee"
                value={form.assignedTo}
                onChange={(e) => set("assignedTo", e.target.value)}
              >
                <option value="">Unassigned</option>
                {team.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit}>
            {initial ? "Save changes" : "Create deal"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
