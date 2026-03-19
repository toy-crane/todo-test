"use client";

import { useMemo } from "react";
import { useKanbanStore } from "@/store/kanban-store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
} from "@/components/ui/combobox";
import type { Priority } from "@/store/kanban-store";

const PRIORITY_OPTIONS: Priority[] = ["낮음", "보통", "높음"];

export function SearchFilterBar() {
  const searchQuery = useKanbanStore((state) => state.searchQuery);
  const setSearchQuery = useKanbanStore((state) => state.setSearchQuery);
  const priorityFilter = useKanbanStore((state) => state.priorityFilter);
  const setPriorityFilter = useKanbanStore((state) => state.setPriorityFilter);
  const tagFilter = useKanbanStore((state) => state.tagFilter);
  const setTagFilter = useKanbanStore((state) => state.setTagFilter);

  const cards = useKanbanStore((state) => state.cards);
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    Object.values(cards).forEach((card) => {
      card.tags.forEach((tag) => tags.add(tag));
    });
    return Array.from(tags);
  }, [cards]);

  const hasActiveFilter = !!searchQuery || !!priorityFilter || !!tagFilter;

  function handleClearFilters() {
    setSearchQuery("");
    setPriorityFilter(null);
    setTagFilter(null);
  }

  return (
    <div className="flex items-center gap-3">
      <Input
        placeholder="제목 검색"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-40"
      />

      <Combobox
        value={priorityFilter ?? ""}
        onValueChange={(value) => {
          setPriorityFilter((value as Priority) || null);
        }}
      >
        <ComboboxInput
          placeholder="우선순위"
          aria-label="우선순위"
          showClear={!!priorityFilter}
        />
        <ComboboxContent>
          <ComboboxList>
            {PRIORITY_OPTIONS.map((p) => (
              <ComboboxItem key={p} value={p}>
                {p}
              </ComboboxItem>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>

      <Combobox
        value={tagFilter ?? ""}
        onValueChange={(value) => {
          setTagFilter((value as string) || null);
        }}
      >
        <ComboboxInput
          placeholder="태그"
          aria-label="태그"
          showClear={!!tagFilter}
        />
        <ComboboxContent>
          <ComboboxList>
            {allTags.map((tag) => (
              <ComboboxItem key={tag} value={tag}>
                {tag}
              </ComboboxItem>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>

      {hasActiveFilter && (
        <Button variant="outline" size="sm" onClick={handleClearFilters}>
          필터 해제
        </Button>
      )}
    </div>
  );
}
