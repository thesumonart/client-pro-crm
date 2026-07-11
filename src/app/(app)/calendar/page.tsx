"use client";

import {
  addDays,
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import * as React from "react";
import { EventTypeBadge } from "@/components/features/badges";
import { EventFormDialog } from "@/components/features/event-form";
import { PageContainer, PageHeader } from "@/components/shell/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ConfirmDialog,
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import { useTeamMap } from "@/hooks/use-crm";
import { useCollection } from "@/hooks/use-storage";
import { KEYS } from "@/lib/storage";
import type { CalendarEvent } from "@/lib/types";
import { cn } from "@/lib/utils";

const EVENT_DOT = [
  "bg-chart-1",
  "bg-chart-2",
  "bg-chart-3",
  "bg-chart-4",
  "bg-chart-5",
];
const EVENT_CHIP = [
  "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-200",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200",
  "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-200",
  "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-200",
  "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200",
];

export default function CalendarPage() {
  const {
    data: events,
    hydrated,
    create,
    update,
    remove,
  } = useCollection<CalendarEvent>(KEYS.events);
  const teamMap = useTeamMap();

  const [view, setView] = React.useState<"month" | "week" | "day">("month");
  const [cursor, setCursor] = React.useState(new Date());
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<CalendarEvent | null>(null);
  const [defaultDate, setDefaultDate] = React.useState<Date | undefined>();
  const [viewing, setViewing] = React.useState<CalendarEvent | null>(null);
  const [deleting, setDeleting] = React.useState<CalendarEvent | null>(null);

  const eventsOn = React.useCallback(
    (day: Date) =>
      events
        .filter((e) => isSameDay(new Date(e.start), day))
        .sort((a, b) => +new Date(a.start) - +new Date(b.start)),
    [events],
  );

  const save = (e: CalendarEvent) => {
    if (events.some((x) => x.id === e.id)) {
      update(e.id, e);
      toast.success("Event updated");
    } else {
      create(e);
      toast.success("Event created", e.title);
    }
  };

  const navigate = (dir: 1 | -1) => {
    setCursor((c) =>
      view === "month"
        ? addMonths(c, dir)
        : view === "week"
          ? addWeeks(c, dir)
          : addDays(c, dir),
    );
  };

  const title =
    view === "month"
      ? format(cursor, "MMMM yyyy")
      : view === "week"
        ? `${format(startOfWeek(cursor), "MMM d")} – ${format(endOfWeek(cursor), "MMM d, yyyy")}`
        : format(cursor, "EEEE, MMMM d, yyyy");

  return (
    <PageContainer>
      <PageHeader
        title="Calendar"
        description="Schedule meetings, calls, and deadlines."
        breadcrumbs={[
          { label: "Home", href: "/dashboard" },
          { label: "Calendar" },
        ]}
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setDefaultDate(cursor);
              setFormOpen(true);
            }}
          >
            <Plus /> Add event
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => navigate(-1)}
            aria-label="Previous"
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => navigate(1)}
            aria-label="Next"
          >
            <ChevronRight />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCursor(new Date())}
          >
            Today
          </Button>
          <h2 className="ml-2 text-lg font-semibold">{title}</h2>
        </div>
        <Tabs
          variant="pill"
          value={view}
          onValueChange={(v) => setView(v as typeof view)}
          tabs={[
            { value: "month", label: "Month" },
            { value: "week", label: "Week" },
            { value: "day", label: "Day" },
          ]}
        />
      </div>

      {!hydrated ? (
        <Skeleton className="h-[540px] w-full" />
      ) : view === "month" ? (
        <MonthView
          cursor={cursor}
          eventsOn={eventsOn}
          onDayClick={(d) => {
            setEditing(null);
            setDefaultDate(d);
            setFormOpen(true);
          }}
          onEventClick={setViewing}
        />
      ) : view === "week" ? (
        <WeekView
          cursor={cursor}
          eventsOn={eventsOn}
          onEventClick={setViewing}
          onAdd={(d) => {
            setEditing(null);
            setDefaultDate(d);
            setFormOpen(true);
          }}
        />
      ) : (
        <DayView
          cursor={cursor}
          events={eventsOn(cursor)}
          onEventClick={setViewing}
          onAdd={() => {
            setEditing(null);
            setDefaultDate(cursor);
            setFormOpen(true);
          }}
        />
      )}

      <EventFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        initial={editing}
        defaultDate={defaultDate}
        onSave={save}
      />

      {/* Event details */}
      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent size="sm">
          {viewing && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <EventTypeBadge type={viewing.type} />
                </div>
                <DialogTitle>{viewing.title}</DialogTitle>
              </DialogHeader>
              <DialogBody className="space-y-3 pb-4 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="size-4" />
                  {format(new Date(viewing.start), "EEE, MMM d · h:mm a")} –{" "}
                  {format(new Date(viewing.end), "h:mm a")}
                </div>
                {viewing.location && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="size-4" /> {viewing.location}
                  </div>
                )}
                {viewing.attendees.length > 0 && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="size-4" />
                    <div className="flex -space-x-2">
                      {viewing.attendees.map((a) => {
                        const m = teamMap.get(a);
                        return m ? (
                          <Avatar
                            key={a}
                            name={m.name}
                            colorIndex={m.avatarColor}
                            size="xs"
                            ring
                          />
                        ) : null;
                      })}
                    </div>
                  </div>
                )}
                {viewing.description && (
                  <p className="text-foreground">{viewing.description}</p>
                )}
              </DialogBody>
              <div className="flex justify-end gap-2 border-t border-border p-4">
                <Button
                  variant="outline"
                  className="text-destructive"
                  onClick={() => {
                    setDeleting(viewing);
                    setViewing(null);
                  }}
                >
                  <Trash2 /> Delete
                </Button>
                <Button
                  onClick={() => {
                    setEditing(viewing);
                    setViewing(null);
                    setFormOpen(true);
                  }}
                >
                  <Pencil /> Edit
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete event?"
        description={
          deleting
            ? `"${deleting.title}" will be removed from your calendar.`
            : ""
        }
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleting) {
            remove(deleting.id);
            toast.success("Event deleted");
            setDeleting(null);
          }
        }}
      />
    </PageContainer>
  );
}

function MonthView({
  cursor,
  eventsOn,
  onDayClick,
  onEventClick,
}: {
  cursor: Date;
  eventsOn: (d: Date) => CalendarEvent[];
  onDayClick: (d: Date) => void;
  onEventClick: (e: CalendarEvent) => void;
}) {
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(cursor)),
    end: endOfWeek(endOfMonth(cursor)),
  });
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return (
    <Card className="overflow-hidden">
      <div className="grid grid-cols-7 border-b border-border bg-muted/40">
        {weekdays.map((d) => (
          <div
            key={d}
            className="px-2 py-2 text-center text-xs font-medium text-muted-foreground"
          >
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((day, i) => {
          const dayEvents = eventsOn(day);
          const inMonth = isSameMonth(day, cursor);
          return (
            <button
              type="button"
              key={i}
              onClick={() => onDayClick(day)}
              className={cn(
                "flex min-h-24 flex-col gap-1 border-b border-r border-border p-1.5 text-left transition-colors hover:bg-muted/40 lg:min-h-28",
                !inMonth && "bg-muted/20 text-muted-foreground",
                (i + 1) % 7 === 0 && "border-r-0",
              )}
            >
              <span
                className={cn(
                  "flex size-6 items-center justify-center rounded-full text-xs font-medium",
                  isToday(day) && "bg-primary text-primary-foreground",
                )}
              >
                {format(day, "d")}
              </span>
              <div className="space-y-0.5">
                {dayEvents.slice(0, 3).map((e) => (
                  // eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events
                  <div
                    key={e.id}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      onEventClick(e);
                    }}
                    className={cn(
                      "truncate rounded px-1.5 py-0.5 text-[11px] font-medium",
                      EVENT_CHIP[e.color % 5],
                    )}
                  >
                    {format(new Date(e.start), "h:mm")} {e.title}
                  </div>
                ))}
                {dayEvents.length > 3 && (
                  <span className="px-1 text-[11px] text-muted-foreground">
                    +{dayEvents.length - 3} more
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

function WeekView({
  cursor,
  eventsOn,
  onEventClick,
  onAdd,
}: {
  cursor: Date;
  eventsOn: (d: Date) => CalendarEvent[];
  onEventClick: (e: CalendarEvent) => void;
  onAdd: (d: Date) => void;
}) {
  const days = eachDayOfInterval({
    start: startOfWeek(cursor),
    end: endOfWeek(cursor),
  });
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-7">
      {days.map((day) => {
        const dayEvents = eventsOn(day);
        return (
          <Card
            key={day.toISOString()}
            className={cn(
              "flex flex-col",
              isToday(day) && "ring-1 ring-primary",
            )}
          >
            <button
              type="button"
              onClick={() => onAdd(day)}
              className="border-b border-border p-2 text-center hover:bg-muted/40"
            >
              <p className="text-xs text-muted-foreground">
                {format(day, "EEE")}
              </p>
              <p
                className={cn(
                  "text-sm font-semibold",
                  isToday(day) && "text-primary",
                )}
              >
                {format(day, "d")}
              </p>
            </button>
            <div className="flex-1 space-y-1.5 p-2">
              {dayEvents.length === 0 ? (
                <p className="py-4 text-center text-xs text-muted-foreground">
                  —
                </p>
              ) : (
                dayEvents.map((e) => (
                  <button
                    type="button"
                    key={e.id}
                    onClick={() => onEventClick(e)}
                    className={cn(
                      "w-full rounded-md p-1.5 text-left text-xs",
                      EVENT_CHIP[e.color % 5],
                    )}
                  >
                    <p className="font-medium">
                      {format(new Date(e.start), "h:mm a")}
                    </p>
                    <p className="truncate">{e.title}</p>
                  </button>
                ))
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function DayView({
  cursor,
  events,
  onEventClick,
  onAdd,
}: {
  cursor: Date;
  events: CalendarEvent[];
  onEventClick: (e: CalendarEvent) => void;
  onAdd: () => void;
}) {
  return (
    <Card>
      {events.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="Nothing scheduled"
          description={`No events on ${format(cursor, "MMMM d")}.`}
          action={
            <Button onClick={onAdd}>
              <Plus /> Add event
            </Button>
          }
        />
      ) : (
        <ul className="divide-y divide-border">
          {events.map((e) => (
            <li key={e.id}>
              <button
                type="button"
                onClick={() => onEventClick(e)}
                className="flex w-full items-center gap-4 px-4 py-3 text-left hover:bg-muted/40"
              >
                <div className="w-20 shrink-0 text-sm">
                  <p className="font-medium">
                    {format(new Date(e.start), "h:mm a")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(e.end), "h:mm a")}
                  </p>
                </div>
                <span
                  className={cn(
                    "h-10 w-1 rounded-full",
                    EVENT_DOT[e.color % 5],
                  )}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{e.title}</p>
                  {e.location && (
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3" /> {e.location}
                    </p>
                  )}
                </div>
                <EventTypeBadge type={e.type} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
