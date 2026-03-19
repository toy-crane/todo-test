"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useKanbanStore } from "@/store/kanban-store";

interface CardAddFormProps {
  columnId: string;
  onClose: () => void;
}

export function CardAddForm({ columnId, onClose }: CardAddFormProps) {
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const addCard = useKanbanStore((state) => state.addCard);

  function handleSubmit() {
    if (!title.trim()) {
      setError("제목을 입력해주세요");
      return;
    }
    addCard(columnId, title.trim());
    setTitle("");
    setError("");
    onClose();
  }

  return (
    <div className="rounded-lg border-2 border-dashed border-border p-3">
      <Input
        placeholder="제목을 입력하세요"
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          if (error) setError("");
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleSubmit();
        }}
        aria-invalid={!!error}
      />
      {error && (
        <p className="mt-1 text-xs text-destructive">{error}</p>
      )}
      <div className="mt-2 flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={onClose}>
          취소
        </Button>
        <Button size="sm" onClick={handleSubmit}>
          추가
        </Button>
      </div>
    </div>
  );
}
