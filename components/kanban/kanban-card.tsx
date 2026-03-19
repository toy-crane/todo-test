"use client";

import { useRef, useEffect, useState } from "react";
import { draggable } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Card } from "@/store/kanban-store";

interface KanbanCardProps {
  card: Card;
  columnId: string;
  onClick?: () => void;
}

export function KanbanCard({ card, columnId, onClick }: KanbanCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return draggable({
      element: el,
      getInitialData: () => ({ cardId: card.id, columnId }),
      onDragStart: () => setIsDragging(true),
      onDrop: () => setIsDragging(false),
    });
  }, [card.id, columnId]);

  return (
    <div
      ref={ref}
      className={cn(
        "cursor-pointer rounded-lg border border-border bg-card p-3 transition-colors hover:bg-accent/50",
        isDragging && "opacity-50"
      )}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold truncate">{card.title}</span>
        {card.priority !== "없음" && (
          <Badge variant="secondary">{card.priority}</Badge>
        )}
      </div>
      {card.description && (
        <p className="mt-1 text-xs text-muted-foreground truncate">
          {card.description}
        </p>
      )}
      {card.tags.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1">
          {card.tags.map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>
      )}
      {card.subtasks.length > 0 && (
        <div className="mt-2 flex items-center gap-2">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{
                width: `${(card.subtasks.filter((s) => s.completed).length / card.subtasks.length) * 100}%`,
              }}
            />
          </div>
          <span className="text-xs text-muted-foreground">
            {card.subtasks.filter((s) => s.completed).length}/
            {card.subtasks.length}
          </span>
        </div>
      )}
    </div>
  );
}
