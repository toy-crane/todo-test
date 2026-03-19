"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Field,
  FieldLabel,
  FieldGroup,
} from "@/components/ui/field";
import { useKanbanStore } from "@/store/kanban-store";
import { IconPlus, IconX } from "@tabler/icons-react";
import type { Card, Priority } from "@/store/kanban-store";

interface CardDetailDialogProps {
  card: Card;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PRIORITIES: Priority[] = ["없음", "낮음", "보통", "높음"];

export function CardDetailDialog({
  card,
  open,
  onOpenChange,
}: CardDetailDialogProps) {
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description);
  const [priority, setPriority] = useState<Priority>(card.priority);
  const [tagInput, setTagInput] = useState("");

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const updateCard = useKanbanStore((state) => state.updateCard);
  const deleteCard = useKanbanStore((state) => state.deleteCard);
  const addTag = useKanbanStore((state) => state.addTag);
  const removeTag = useKanbanStore((state) => state.removeTag);
  const addSubtask = useKanbanStore((state) => state.addSubtask);
  const toggleSubtask = useKanbanStore((state) => state.toggleSubtask);

  const tags = useKanbanStore(
    (state) => state.cards[card.id]?.tags ?? []
  );
  const subtasks = useKanbanStore(
    (state) => state.cards[card.id]?.subtasks ?? []
  );

  const [subtaskInput, setSubtaskInput] = useState("");

  function handleSave() {
    updateCard(card.id, { title, description, priority });
    onOpenChange(false);
  }

  function handleAddTag() {
    if (tagInput.trim()) {
      addTag(card.id, tagInput.trim());
      setTagInput("");
    }
  }

  function handleAddSubtask() {
    if (subtaskInput.trim()) {
      addSubtask(card.id, subtaskInput.trim());
      setSubtaskInput("");
    }
  }

  function handleDelete() {
    deleteCard(card.id);
    onOpenChange(false);
  }

  const completedCount = subtasks.filter((s) => s.completed).length;
  const totalCount = subtasks.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={true} className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>카드 상세</DialogTitle>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => setShowDeleteConfirm(true)}
            >
              삭제
            </Button>
          </div>
          <DialogDescription className="sr-only">
            카드 정보를 편집합니다
          </DialogDescription>
        </DialogHeader>

        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="card-title">제목</FieldLabel>
            <Input
              id="card-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="card-description">설명</FieldLabel>
            <Textarea
              id="card-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="card-priority">우선순위</FieldLabel>
            <Select
              value={priority}
              onValueChange={(value) => setPriority(value as Priority)}
            >
              <SelectTrigger id="card-priority" aria-label="우선순위">
                <SelectValue placeholder="우선순위 선택" />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectGroup>
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <div>
            <span className="text-sm font-medium">태그</span>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              {tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                  <button
                    onClick={() => removeTag(card.id, tag)}
                    aria-label={`${tag} 태그 제거`}
                  >
                    <IconX />
                  </button>
                </Badge>
              ))}
              <div className="flex items-center gap-1">
                <Input
                  placeholder="태그 추가"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  className="h-7 w-24 text-xs"
                />
                <Button size="xs" onClick={handleAddTag}>
                  추가
                </Button>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">서브태스크</span>
              {totalCount > 0 && (
                <span className="text-xs text-muted-foreground">
                  {completedCount}/{totalCount}
                </span>
              )}
            </div>

            {totalCount > 0 && (
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{
                    width: `${(completedCount / totalCount) * 100}%`,
                  }}
                />
              </div>
            )}

            <div className="mt-2 flex flex-col gap-2">
              {subtasks.map((subtask) => (
                <label
                  key={subtask.id}
                  className="flex items-center gap-2"
                >
                  <input
                    type="checkbox"
                    role="checkbox"
                    checked={subtask.completed}
                    onChange={() => toggleSubtask(card.id, subtask.id)}
                    aria-label={subtask.title}
                  />
                  <span
                    className={
                      subtask.completed
                        ? "text-sm text-muted-foreground line-through"
                        : "text-sm"
                    }
                  >
                    {subtask.title}
                  </span>
                </label>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <Input
                placeholder="서브태스크 추가..."
                value={subtaskInput}
                onChange={(e) => setSubtaskInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
              />
              {subtaskInput.trim() && (
                <Button size="sm" onClick={handleAddSubtask}>
                  추가
                </Button>
              )}
            </div>
          </div>
        </FieldGroup>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            취소
          </Button>
          <Button onClick={handleSave}>저장</Button>
        </DialogFooter>
      </DialogContent>

      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>정말 삭제하시겠습니까?</AlertDialogTitle>
            <AlertDialogDescription>
              이 카드를 삭제하면 되돌릴 수 없습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleDelete}>
              삭제
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
}
