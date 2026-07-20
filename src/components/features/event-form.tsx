"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { DateTimePicker } from "@/components/ui/calendar";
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
import { EVENT_TYPE } from "@/lib/constants";
import type { CalendarEvent, EventType } from "@/lib/types";
import { uid } from "@/lib/utils";

function toLocalInput(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function EventFormDialog({
  open,
  onOpenChange,
  initial,
  defaultDate,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: CalendarEvent | null;
  defaultDate?: Date;
  onSave: (event: CalendarEvent) => void;
}) {
  const [form, setForm] = React.useState({
    title: "",
    type: "meeting" as EventType,
    start: "",
    end: "",
    location: "",
    description: "",
  });
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (!open) return;
    if (initial) {
      setForm({
        title: initial.title,
        type: initial.type,
        start: toLocalInput(initial.start),
        end: toLocalInput(initial.end),
        location: initial.location ?? "",
        description: initial.description ?? "",
      });
    } else {
      const base = defaultDate ? new Date(defaultDate) : new Date();
      if (!defaultDate) base.setMinutes(0);
      base.setHours(
        base.getHours() < 8 || base.getHours() > 17 ? 9 : base.getHours(),
      );
      const end = new Date(base.getTime() + 3600000);
      setForm({
        title: "",
        type: "meeting",
        start: toLocalInput(base.toISOString()),
        end: toLocalInput(end.toISOString()),
        location: "",
        description: "",
      });
    }
    setError("");
  }, [open, initial, defaultDate]);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    if (!form.title.trim()) {
      setError("Title is required");
      return;
    }
    onSave({
      id: initial?.id ?? uid("evt"),
      title: form.title.trim(),
      type: form.type,
      start: new Date(form.start).toISOString(),
      end: new Date(form.end || form.start).toISOString(),
      location: form.location.trim() || undefined,
      description: form.description.trim() || undefined,
      attendees: initial?.attendees ?? [],
      color: initial?.color ?? Object.keys(EVENT_TYPE).indexOf(form.type) % 5,
      createdAt: initial?.createdAt ?? new Date().toISOString(),
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{initial ? "Edit event" : "New event"}</DialogTitle>
          <DialogDescription>
            {initial
              ? "Update event details."
              : "Schedule a new calendar event."}
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Title"
              required
              error={error}
              htmlFor="e-title"
              className="sm:col-span-2"
            >
              <Input
                id="e-title"
                value={form.title}
                invalid={!!error}
                onChange={(e) => set("title", e.target.value)}
                placeholder="Discovery call with Acme"
              />
            </Field>
            <Field label="Type" htmlFor="e-type">
              <Select
                value={form.type}
                onValueChange={(v) => set("type", v)}
              >
                <SelectTrigger id="e-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(EVENT_TYPE).map(([k, v]) => (
                    <SelectItem key={k} value={k}>
                      {v.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Location" htmlFor="e-loc">
              <Input
                id="e-loc"
                value={form.location}
                onChange={(e) => set("location", e.target.value)}
                placeholder="Zoom / Office"
              />
            </Field>
            <Field label="Starts">
              <DateTimePicker
                value={form.start}
                onChange={(v) => set("start", v)}
              />
            </Field>
            <Field label="Ends">
              <DateTimePicker
                value={form.end}
                onChange={(v) => set("end", v)}
              />
            </Field>
            <Field label="Description" className="sm:col-span-2">
              <Textarea
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Agenda / notes…"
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
            {initial ? "Save changes" : "Create event"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
