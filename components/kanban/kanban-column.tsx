"use client";

import { useRef, useEffect, useState } from "react";
import { dropTargetForElements } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useKanbanStore } from "@/store/kanban-store";
import { IconPlus, IconClipboardList } from "@tabler/icons-react";

interface KanbanColumnProps {
  columnId: string;
  name: string;
  children?: React.ReactNode;
  onAddClick?: () => void;
  isAdding?: boolean;
}

export function KanbanColumn({
  columnId,
  name,
  children,
  onAddClick,
  isAdding,
}: KanbanColumnProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const moveCard = useKanbanStore((state) => state.moveCard);

  const cardCount = useKanbanStore((state) => {
    const column = state.columns.find((col) => col.id === columnId);
    if (!column) return 0;
    return column.cardIds.filter((cardId) => {
      const card = state.cards[cardId];
      if (!card) return false;
      if (state.searchQuery && !card.title.includes(state.searchQuery))
        return false;
      if (state.priorityFilter && card.priority !== state.priorityFilter)
        return false;
      if (state.tagFilter && !card.tags.includes(state.tagFilter)) return false;
      return true;
    }).length;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return dropTargetForElements({
      element: el,
      onDragEnter: () => setIsDragOver(true),
      onDragLeave: () => setIsDragOver(false),
      onDrop: ({ source }) => {
        setIsDragOver(false);
        const cardId = source.data.cardId as string;
        const fromColumnId = source.data.columnId as string;
        if (fromColumnId !== columnId) {
          moveCard(cardId, fromColumnId, columnId);
        }
      },
    });
  }, [columnId, moveCard]);

  return (
    <div
      ref={ref}
      data-column={columnId}
      className={cn(
        "flex flex-col rounded-lg border border-border bg-card",
        isDragOver && "border-primary"
      )}
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold">{name}</span>
          <Badge variant="secondary">{cardCount}</Badge>
        </div>
        {!isAdding && (
          <Button
            variant="outline"
            size="icon-xs"
            onClick={onAddClick}
            aria-label="추가"
          >
            <IconPlus data-icon="inline-start" />
          </Button>
        )}
      </div>
      <div className="flex flex-col gap-3 p-3">
        {children}
        {cardCount === 0 && !isAdding && (
          <div className="flex flex-col items-center justify-center gap-2 rounded border-2 border-dashed border-border p-8 text-muted-foreground">
            <IconClipboardList className="size-8" />
            <p className="text-sm">카드가 없습니다</p>
          </div>
        )}
      </div>
    </div>
  );
}
