import { create } from "zustand";
import { persist } from "zustand/middleware";

// --- Data Models ---

export type Priority = "없음" | "낮음" | "보통" | "높음";

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Card {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  tags: string[];
  subtasks: Subtask[];
}

export interface Column {
  id: string;
  name: string;
  cardIds: string[];
}

// --- Store State ---

interface KanbanState {
  columns: Column[];
  cards: Record<string, Card>;
  searchQuery: string;
  priorityFilter: Priority | null;
  tagFilter: string | null;
}

// --- Store Actions ---

interface KanbanActions {
  addCard: (columnId: string, title: string) => string;
  updateCard: (cardId: string, updates: Partial<Omit<Card, "id">>) => void;
  deleteCard: (cardId: string) => void;
  moveCard: (cardId: string, fromColumnId: string, toColumnId: string) => void;
  addSubtask: (cardId: string, title: string) => void;
  toggleSubtask: (cardId: string, subtaskId: string) => void;
  addTag: (cardId: string, tag: string) => void;
  removeTag: (cardId: string, tag: string) => void;
  setSearchQuery: (query: string) => void;
  setPriorityFilter: (priority: Priority | null) => void;
  setTagFilter: (tag: string | null) => void;
  getFilteredCardIds: (columnId: string) => string[];
}

export type KanbanStore = KanbanState & KanbanActions;

const DEFAULT_COLUMNS: Column[] = [
  { id: "todo", name: "To Do", cardIds: [] },
  { id: "in-progress", name: "In Progress", cardIds: [] },
  { id: "done", name: "Done", cardIds: [] },
];

let idCounter = 0;
function generateId(): string {
  return `card-${Date.now()}-${idCounter++}`;
}

function generateSubtaskId(): string {
  return `subtask-${Date.now()}-${idCounter++}`;
}

export const useKanbanStore = create<KanbanStore>()(
  persist(
    (set, get) => ({
      // State
      columns: DEFAULT_COLUMNS,
      cards: {},
      searchQuery: "",
      priorityFilter: null,
      tagFilter: null,

      // Actions
      addCard: (columnId: string, title: string) => {
        const state = get();
        const columnExists = state.columns.some((col) => col.id === columnId);
        if (!columnExists) return "";

        const id = generateId();
        const newCard: Card = {
          id,
          title,
          description: "",
          priority: "없음",
          tags: [],
          subtasks: [],
        };
        set((s) => ({
          cards: { ...s.cards, [id]: newCard },
          columns: s.columns.map((col) =>
            col.id === columnId
              ? { ...col, cardIds: [...col.cardIds, id] }
              : col
          ),
        }));
        return id;
      },

      updateCard: (cardId: string, updates: Partial<Omit<Card, "id">>) => {
        set((state) => {
          const card = state.cards[cardId];
          if (!card) return state;
          return {
            cards: { ...state.cards, [cardId]: { ...card, ...updates } },
          };
        });
      },

      deleteCard: (cardId: string) => {
        set((state) => ({
          cards: Object.fromEntries(
            Object.entries(state.cards).filter(([id]) => id !== cardId)
          ),
          columns: state.columns.map((col) => ({
            ...col,
            cardIds: col.cardIds.filter((id) => id !== cardId),
          })),
        }));
      },

      moveCard: (
        cardId: string,
        fromColumnId: string,
        toColumnId: string
      ) => {
        if (fromColumnId === toColumnId) return;
        const state = get();
        const fromColumn = state.columns.find((col) => col.id === fromColumnId);
        if (!fromColumn || !fromColumn.cardIds.includes(cardId)) return;
        const toColumn = state.columns.find((col) => col.id === toColumnId);
        if (!toColumn) return;

        set((s) => ({
          columns: s.columns.map((col) => {
            if (col.id === fromColumnId) {
              return {
                ...col,
                cardIds: col.cardIds.filter((id) => id !== cardId),
              };
            }
            if (col.id === toColumnId) {
              return { ...col, cardIds: [...col.cardIds, cardId] };
            }
            return col;
          }),
        }));
      },

      addSubtask: (cardId: string, title: string) => {
        const subtaskId = generateSubtaskId();
        set((state) => {
          const card = state.cards[cardId];
          if (!card) return state;
          return {
            cards: {
              ...state.cards,
              [cardId]: {
                ...card,
                subtasks: [
                  ...card.subtasks,
                  { id: subtaskId, title, completed: false },
                ],
              },
            },
          };
        });
      },

      toggleSubtask: (cardId: string, subtaskId: string) => {
        set((state) => {
          const card = state.cards[cardId];
          if (!card) return state;
          return {
            cards: {
              ...state.cards,
              [cardId]: {
                ...card,
                subtasks: card.subtasks.map((st) =>
                  st.id === subtaskId
                    ? { ...st, completed: !st.completed }
                    : st
                ),
              },
            },
          };
        });
      },

      addTag: (cardId: string, tag: string) => {
        set((state) => {
          const card = state.cards[cardId];
          if (!card || card.tags.includes(tag)) return state;
          return {
            cards: {
              ...state.cards,
              [cardId]: { ...card, tags: [...card.tags, tag] },
            },
          };
        });
      },

      removeTag: (cardId: string, tag: string) => {
        set((state) => {
          const card = state.cards[cardId];
          if (!card) return state;
          return {
            cards: {
              ...state.cards,
              [cardId]: {
                ...card,
                tags: card.tags.filter((t) => t !== tag),
              },
            },
          };
        });
      },

      setSearchQuery: (query: string) => {
        set({ searchQuery: query });
      },

      setPriorityFilter: (priority: Priority | null) => {
        set({ priorityFilter: priority });
      },

      setTagFilter: (tag: string | null) => {
        set({ tagFilter: tag });
      },

      getFilteredCardIds: (columnId: string) => {
        const state = get();
        const column = state.columns.find((col) => col.id === columnId);
        if (!column) return [];

        return column.cardIds.filter((cardId) => {
          const card = state.cards[cardId];
          if (!card) return false;

          if (
            state.searchQuery &&
            !card.title.includes(state.searchQuery)
          ) {
            return false;
          }

          if (
            state.priorityFilter &&
            card.priority !== state.priorityFilter
          ) {
            return false;
          }

          if (state.tagFilter && !card.tags.includes(state.tagFilter)) {
            return false;
          }

          return true;
        });
      },
    }),
    {
      name: "kanban-store:v1",
    }
  )
);
