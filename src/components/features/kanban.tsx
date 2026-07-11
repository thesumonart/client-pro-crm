"use client";

import type { DragEndEvent, DragStartEvent } from "@dnd-kit/core";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import * as React from "react";
import type { BadgeTone } from "@/lib/constants";
import { cn, formatCompactCurrency } from "@/lib/utils";

export interface KanbanColumn {
  id: string;
  label: string;
  tone: BadgeTone;
}

const TONE_BAR: Record<BadgeTone, string> = {
  neutral: "bg-muted-foreground",
  primary: "bg-primary",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-rose-500",
  info: "bg-sky-500",
  purple: "bg-violet-500",
};

export function KanbanBoard<T extends { id: string }>({
  columns,
  items,
  columnOf,
  amountOf,
  renderCard,
  onMove,
}: {
  columns: KanbanColumn[];
  items: T[];
  columnOf: (item: T) => string;
  amountOf?: (item: T) => number;
  renderCard: (item: T) => React.ReactNode;
  onMove: (itemId: string, toColumn: string) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const activeItem = items.find((i) => i.id === activeId) ?? null;

  const onDragStart = (e: DragStartEvent) => setActiveId(String(e.active.id));
  const onDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;
    const item = items.find((i) => i.id === active.id);
    if (item && columnOf(item) !== over.id)
      onMove(String(active.id), String(over.id));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto scrollbar-thin pb-4">
        {columns.map((col) => {
          const colItems = items.filter((i) => columnOf(i) === col.id);
          const total = amountOf
            ? colItems.reduce((s, i) => s + amountOf(i), 0)
            : 0;
          return (
            <Column
              key={col.id}
              column={col}
              count={colItems.length}
              total={amountOf ? total : undefined}
            >
              {colItems.map((item) => (
                <Card key={item.id} id={item.id} dim={activeId === item.id}>
                  {renderCard(item)}
                </Card>
              ))}
            </Column>
          );
        })}
      </div>
      <DragOverlay dropAnimation={null}>
        {activeItem ? (
          <div className="rotate-1 cursor-grabbing">
            {renderCard(activeItem)}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function Column({
  column,
  count,
  total,
  children,
}: {
  column: KanbanColumn;
  count: number;
  total?: number;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  return (
    <div className="flex min-w-72 shrink-0 flex-col">
      <div className="mb-2 flex items-center gap-2 px-1">
        <span className={cn("size-2 rounded-full", TONE_BAR[column.tone])} />
        <span className="text-sm font-semibold">{column.label}</span>
        <span className="rounded-full bg-muted px-1.5 text-xs font-medium text-muted-foreground">
          {count}
        </span>
        {total !== undefined && (
          <span className="ml-auto text-xs font-medium text-muted-foreground tabular-nums">
            {formatCompactCurrency(total)}
          </span>
        )}
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          "flex min-h-32 flex-1 flex-col gap-2 rounded-lg border border-dashed p-2 transition-colors",
          isOver
            ? "border-primary/60 bg-primary/5"
            : "border-border bg-muted/30",
        )}
      >
        {children}
        {count === 0 && (
          <div className="flex flex-1 items-center justify-center py-8 text-xs text-muted-foreground">
            Drop items here
          </div>
        )}
      </div>
    </div>
  );
}

function Card({
  id,
  dim,
  children,
}: {
  id: string;
  dim: boolean;
  children: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id });
  return (
    <div
      ref={setNodeRef}
      style={
        transform
          ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
          : undefined
      }
      className={cn("touch-none", dim && "opacity-40")}
      {...listeners}
      {...attributes}
    >
      {children}
    </div>
  );
}
