"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState, useTransition, type ReactNode } from "react";
import { reorder } from "@/app/admin/actions/menu";

type Table =
  | "categories"
  | "products"
  | "gallery_images"
  | "faqs"
  | "highlights"
  | "cake_occasions"
  | "cake_flavors"
  | "desserts";

/** Drag-and-drop list (mouse, touch and keyboard). Saves the new order immediately. */
export function SortableList<T extends { id: string }>({
  items: initial,
  table,
  render,
  className = "",
  label,
}: {
  items: T[];
  table: Table;
  render: (item: T, handle: ReactNode) => ReactNode;
  className?: string;
  label: string;
}) {
  const [items, setItems] = useState(initial);
  const [lastInitial, setLastInitial] = useState(initial);
  const [status, setStatus] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  if (initial !== lastInitial) {
    setLastInitial(initial);
    setItems(initial);
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const from = items.findIndex((i) => i.id === active.id);
    const to = items.findIndex((i) => i.id === over.id);
    const next = arrayMove(items, from, to);
    setItems(next);
    setStatus("Запазване…");
    startTransition(async () => {
      const r = await reorder(table, next.map((i) => i.id));
      setStatus(r.message ?? null);
    });
  }

  return (
    <div>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
        accessibility={{
          screenReaderInstructions: {
            draggable: "За да преместиш, натисни интервал, после стрелките нагоре и надолу и интервал отново, за да пуснеш.",
          },
        }}
      >
        <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
          <ul className={className} aria-label={label}>
            {items.map((item) => (
              <SortableRow key={item.id} id={item.id}>
                {(handle) => render(item, handle)}
              </SortableRow>
            ))}
          </ul>
        </SortableContext>
      </DndContext>
      <p role="status" className="mt-2 min-h-6 text-small">
        {status}
      </p>
    </div>
  );
}

function SortableRow({ id, children }: { id: string; children: (handle: ReactNode) => ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const handle = (
    <button
      type="button"
      className="inline-flex size-11 shrink-0 cursor-grab touch-none items-center justify-center text-plum/70 active:cursor-grabbing"
      aria-label="Премести"
      {...attributes}
      {...listeners}
    >
      <svg viewBox="0 0 16 16" className="size-5" aria-hidden="true">
        <path d="M5 3h1M10 3h1M5 8h1M10 8h1M5 13h1M10 13h1" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </button>
  );
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`relative ${isDragging ? "z-10 opacity-90 shadow-[0_8px_20px_-8px_rgb(74_32_42/0.35)]" : ""}`}
    >
      {children(handle)}
    </li>
  );
}
