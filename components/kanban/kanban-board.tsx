"use client";

import { useState, useCallback } from "react";
import { useKanbanStore } from "@/store/kanban-store";
import { KanbanColumn } from "./kanban-column";
import { KanbanCard } from "./kanban-card";
import { CardAddForm } from "./card-add-form";
import { CardDetailDialog } from "./card-detail-dialog";
import { SearchFilterBar } from "./search-filter-bar";
import { DarkModeToggle } from "./dark-mode-toggle";
import type { Card } from "@/store/kanban-store";

export function KanbanBoard() {
  const columns = useKanbanStore((state) => state.columns);
  const cards = useKanbanStore((state) => state.cards);
  const searchQuery = useKanbanStore((state) => state.searchQuery);
  const priorityFilter = useKanbanStore((state) => state.priorityFilter);
  const tagFilter = useKanbanStore((state) => state.tagFilter);
  const [addingToColumn, setAddingToColumn] = useState<string | null>(null);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);

  const handleAddClick = useCallback((columnId: string) => {
    setAddingToColumn(columnId);
  }, []);

  const handleAddClose = useCallback(() => {
    setAddingToColumn(null);
  }, []);

  const handleCardClick = useCallback((card: Card) => {
    setSelectedCard(card);
  }, []);

  function getFilteredCardIds(columnId: string) {
    const column = columns.find((col) => col.id === columnId);
    if (!column) return [];
    return column.cardIds.filter((cardId) => {
      const card = cards[cardId];
      if (!card) return false;
      if (searchQuery && !card.title.includes(searchQuery)) return false;
      if (priorityFilter && card.priority !== priorityFilter) return false;
      if (tagFilter && !card.tags.includes(tagFilter)) return false;
      return true;
    });
  }

  return (
    <>
      <header className="mb-6 flex items-center justify-between rounded-lg border border-border bg-card px-5 py-3">
        <span className="text-sm font-bold">Kanban Todo</span>
        <div className="flex items-center gap-4">
          {!addingToColumn && !selectedCard && <SearchFilterBar />}
          <DarkModeToggle />
        </div>
      </header>
      <div className="grid gap-4 md:grid-cols-3">
        {columns.map((column) => {
          const filteredCardIds = getFilteredCardIds(column.id);
          return (
            <KanbanColumn
              key={column.id}
              columnId={column.id}
              name={column.name}
              onAddClick={() => handleAddClick(column.id)}
              isAdding={addingToColumn !== null}
            >
              {addingToColumn === column.id && (
                <CardAddForm
                  columnId={column.id}
                  onClose={handleAddClose}
                />
              )}
              {filteredCardIds.map((cardId) => {
                const card = cards[cardId];
                if (!card) return null;
                return (
                  <KanbanCard
                    key={cardId}
                    card={card}
                    columnId={column.id}
                    onClick={() => handleCardClick(card)}
                  />
                );
              })}
            </KanbanColumn>
          );
        })}
      </div>

      {selectedCard && (
        <CardDetailDialog
          card={selectedCard}
          open={!!selectedCard}
          onOpenChange={(open) => {
            if (!open) setSelectedCard(null);
          }}
        />
      )}
    </>
  );
}
