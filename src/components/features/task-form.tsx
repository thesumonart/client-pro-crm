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
import { MultiSelect } from "@/components/ui/multi-select";
import { Select } from "@/components/ui/select";
import { useCollection } from "@/hooks/use-storage";
import { TASK_PRIORITY, TASK_STATUS } from "@/lib/constants";
import { KEYS } from "@/lib/storage";
import type { Task, TaskPriority, TaskStatus, TeamMember } from "@/lib/types";
import { uid } from "@/lib/utils";

const LABELS = [
  "Follow-up",
  "Call",
  "Email",
  "Demo",
  "Contract",
  "Research",
  "Proposal",
  "Internal",
].map((l) => ({ value: l, label: l }));

export function TaskFormDialog({
  open,
  onOpenChange,
  initial,
  defaultStatus,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Task | null;
  defaultStatus?: TaskStatus;
  onSave: (task: Task) => void;
}) {
  const { data: team } = useCollection<TeamMember>(KEYS.team);
  const [form, setForm] = React.useState({
    title: "",
    description: "",
    status: (defaultStatus ?? "todo") as TaskStatus,
    priority: "medium" as TaskPriority,
    labels: [] as string[],
    dueDate: "",
    assignedTo: "",
  });
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (!open) return;
    if (initial) {
      setForm({
        title: initial.title,
        description: initial.description ?? "",
        status: initial.status,
        priority: initial.priority,
        labels: initial.labels,
        dueDate: initial.dueDate ? initial.dueDate.slice(0, 10) : "",
        assignedTo: initial.assignedTo ?? "",
      });
    } else {
      setForm({
        title: "",
        description: "",
        status: defaultStatus ?? "todo",
        priority: "medium",
        labels: [],
        dueDate: "",
        assignedTo: "",
      });
    }
    setError("");
  }, [open, initial, defaultStatus]);

  const set = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    if (!form.title.trim()) {
      setError("Title is required");
      return;
    }
    const now = new Date().toISOString();
    onSave({
      id: initial?.id ?? uid("task"),
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      status: form.status,
      priority: form.priority,
      labels: form.labels,
      dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
      assignedTo: form.assignedTo || null,
      relatedTo: initial?.relatedTo ?? null,
      createdAt: initial?.createdAt ?? now,
      completedAt:
        form.status === "done" ? (initial?.completedAt ?? now) : null,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>{initial ? "Edit task" : "Create task"}</DialogTitle>
          <DialogDescription>
            {initial ? "Update task details." : "Add a new task to your list."}
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Title"
              required
              error={error}
              htmlFor="t-title"
              className="sm:col-span-2"
            >
              <Input
                id="t-title"
                value={form.title}
                invalid={!!error}
                onChange={(e) => set("title", e.target.value)}
                placeholder="Follow up with Acme Inc."
              />
            </Field>
            <Field label="Description" className="sm:col-span-2">
              <Textarea
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Add more detail…"
                rows={3}
              />
            </Field>
            <Field label="Status" htmlFor="t-status">
              <Select
                id="t-status"
                value={form.status}
                onChange={(e) => set("status", e.target.value)}
              >
                {TASK_STATUS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Priority" htmlFor="t-priority">
              <Select
                id="t-priority"
                value={form.priority}
                onChange={(e) => set("priority", e.target.value)}
              >
                {Object.entries(TASK_PRIORITY).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Due date" htmlFor="t-due">
              <Input
                id="t-due"
                type="date"
                value={form.dueDate}
                onChange={(e) => set("dueDate", e.target.value)}
              />
            </Field>
            <Field label="Assigned to" htmlFor="t-assignee">
              <Select
                id="t-assignee"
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
            <Field label="Labels" className="sm:col-span-2">
              <MultiSelect
                options={LABELS}
                value={form.labels}
                onChange={(v) => set("labels", v)}
                allowCreate
                placeholder="Add labels"
              />
            </Field>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit}>
            {initial ? "Save changes" : "Create task"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
