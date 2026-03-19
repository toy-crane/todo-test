import { describe, it, expect, beforeEach } from "vitest";
import { useKanbanStore } from "./kanban-store";

describe("kanban-store", () => {
  beforeEach(() => {
    // Reset store to initial state
    useKanbanStore.setState({
      columns: [
        { id: "todo", name: "To Do", cardIds: [] },
        { id: "in-progress", name: "In Progress", cardIds: [] },
        { id: "done", name: "Done", cardIds: [] },
      ],
      cards: {},
      searchQuery: "",
      priorityFilter: null,
      tagFilter: null,
    });
  });

  describe("초기 상태", () => {
    it("3칼럼이 존재한다: To Do, In Progress, Done", () => {
      const { columns } = useKanbanStore.getState();
      expect(columns).toHaveLength(3);
      expect(columns.map((c) => c.name)).toEqual([
        "To Do",
        "In Progress",
        "Done",
      ]);
    });

    it("초기 카드가 없다", () => {
      const { cards } = useKanbanStore.getState();
      expect(Object.keys(cards)).toHaveLength(0);
    });
  });

  describe("addCard", () => {
    it("To Do 칼럼에 카드를 추가한다", () => {
      const { addCard } = useKanbanStore.getState();
      const cardId = addCard("todo", "장보기");

      const state = useKanbanStore.getState();
      expect(state.cards[cardId]).toBeDefined();
      expect(state.cards[cardId].title).toBe("장보기");
      expect(state.columns[0].cardIds).toContain(cardId);
    });

    it("새 카드는 기본값을 갖는다", () => {
      const { addCard } = useKanbanStore.getState();
      const cardId = addCard("todo", "테스트");

      const card = useKanbanStore.getState().cards[cardId];
      expect(card.description).toBe("");
      expect(card.priority).toBe("없음");
      expect(card.tags).toEqual([]);
      expect(card.subtasks).toEqual([]);
    });
  });

  describe("updateCard", () => {
    it("카드 제목을 수정한다", () => {
      const { addCard } = useKanbanStore.getState();
      const cardId = addCard("todo", "장보기");

      useKanbanStore.getState().updateCard(cardId, { title: "주간 장보기" });
      expect(useKanbanStore.getState().cards[cardId].title).toBe("주간 장보기");
    });

    it("카드 우선순위를 변경한다", () => {
      const { addCard } = useKanbanStore.getState();
      const cardId = addCard("todo", "장보기");

      useKanbanStore.getState().updateCard(cardId, { priority: "높음" });
      expect(useKanbanStore.getState().cards[cardId].priority).toBe("높음");
    });
  });

  describe("deleteCard", () => {
    it("카드를 삭제한다", () => {
      const { addCard } = useKanbanStore.getState();
      const cardId = addCard("todo", "장보기");

      useKanbanStore.getState().deleteCard(cardId);
      const state = useKanbanStore.getState();
      expect(state.cards[cardId]).toBeUndefined();
      expect(state.columns[0].cardIds).not.toContain(cardId);
    });
  });

  describe("moveCard", () => {
    it("카드를 다른 칼럼으로 이동한다", () => {
      const { addCard } = useKanbanStore.getState();
      const cardId = addCard("todo", "장보기");

      useKanbanStore.getState().moveCard(cardId, "todo", "in-progress");
      const state = useKanbanStore.getState();
      expect(state.columns[0].cardIds).not.toContain(cardId);
      expect(state.columns[1].cardIds).toContain(cardId);
    });
  });

  describe("subtasks", () => {
    it("서브태스크를 추가한다", () => {
      const { addCard } = useKanbanStore.getState();
      const cardId = addCard("todo", "장보기");

      useKanbanStore.getState().addSubtask(cardId, "우유 사기");
      const card = useKanbanStore.getState().cards[cardId];
      expect(card.subtasks).toHaveLength(1);
      expect(card.subtasks[0].title).toBe("우유 사기");
      expect(card.subtasks[0].completed).toBe(false);
    });

    it("서브태스크를 토글한다", () => {
      const { addCard } = useKanbanStore.getState();
      const cardId = addCard("todo", "장보기");

      useKanbanStore.getState().addSubtask(cardId, "우유 사기");
      const subtaskId =
        useKanbanStore.getState().cards[cardId].subtasks[0].id;

      useKanbanStore.getState().toggleSubtask(cardId, subtaskId);
      expect(
        useKanbanStore.getState().cards[cardId].subtasks[0].completed
      ).toBe(true);

      useKanbanStore.getState().toggleSubtask(cardId, subtaskId);
      expect(
        useKanbanStore.getState().cards[cardId].subtasks[0].completed
      ).toBe(false);
    });
  });

  describe("tags", () => {
    it("태그를 추가한다", () => {
      const { addCard } = useKanbanStore.getState();
      const cardId = addCard("todo", "장보기");

      useKanbanStore.getState().addTag(cardId, "생활");
      expect(useKanbanStore.getState().cards[cardId].tags).toContain("생활");
    });

    it("중복 태그를 추가하지 않는다", () => {
      const { addCard } = useKanbanStore.getState();
      const cardId = addCard("todo", "장보기");

      useKanbanStore.getState().addTag(cardId, "생활");
      useKanbanStore.getState().addTag(cardId, "생활");
      expect(useKanbanStore.getState().cards[cardId].tags).toEqual(["생활"]);
    });

    it("태그를 제거한다", () => {
      const { addCard } = useKanbanStore.getState();
      const cardId = addCard("todo", "장보기");

      useKanbanStore.getState().addTag(cardId, "생활");
      useKanbanStore.getState().removeTag(cardId, "생활");
      expect(useKanbanStore.getState().cards[cardId].tags).not.toContain(
        "생활"
      );
    });
  });

  describe("검색 및 필터", () => {
    it("검색어로 카드를 필터링한다", () => {
      const { addCard } = useKanbanStore.getState();
      addCard("todo", "장보기");
      addCard("todo", "회의록");
      addCard("todo", "운동");

      useKanbanStore.getState().setSearchQuery("장");
      const filtered = useKanbanStore.getState().getFilteredCardIds("todo");
      expect(filtered).toHaveLength(1);
      expect(
        useKanbanStore.getState().cards[filtered[0]].title
      ).toBe("장보기");
    });

    it("우선순위로 카드를 필터링한다", () => {
      const { addCard } = useKanbanStore.getState();
      const id1 = addCard("todo", "장보기");
      const id2 = addCard("todo", "회의록");

      useKanbanStore.getState().updateCard(id1, { priority: "높음" });
      useKanbanStore.getState().updateCard(id2, { priority: "낮음" });

      useKanbanStore.getState().setPriorityFilter("높음");
      const filtered = useKanbanStore.getState().getFilteredCardIds("todo");
      expect(filtered).toEqual([id1]);
    });

    it("태그로 카드를 필터링한다", () => {
      const { addCard } = useKanbanStore.getState();
      const id1 = addCard("todo", "장보기");
      addCard("todo", "회의록");

      useKanbanStore.getState().addTag(id1, "생활");

      useKanbanStore.getState().setTagFilter("생활");
      const filtered = useKanbanStore.getState().getFilteredCardIds("todo");
      expect(filtered).toEqual([id1]);
    });

    it("검색어와 필터를 동시에 적용한다", () => {
      const { addCard } = useKanbanStore.getState();
      const id1 = addCard("todo", "장보기");
      const id2 = addCard("todo", "회의록");

      useKanbanStore.getState().updateCard(id1, { priority: "높음" });
      useKanbanStore.getState().updateCard(id2, { priority: "높음" });

      useKanbanStore.getState().setSearchQuery("장");
      useKanbanStore.getState().setPriorityFilter("높음");
      const filtered = useKanbanStore.getState().getFilteredCardIds("todo");
      expect(filtered).toEqual([id1]);
    });

    it("빈 검색어는 모든 카드를 반환한다", () => {
      const { addCard } = useKanbanStore.getState();
      addCard("todo", "장보기");
      addCard("todo", "회의록");

      useKanbanStore.getState().setSearchQuery("");
      const filtered = useKanbanStore.getState().getFilteredCardIds("todo");
      expect(filtered).toHaveLength(2);
    });
  });

  describe("persist", () => {
    it("persist 미들웨어가 활성화되어 있다", () => {
      // Zustand persist middleware adds a persist property
      expect(useKanbanStore.persist).toBeDefined();
      expect(useKanbanStore.persist.getOptions().name).toBe("kanban-store:v1");
    });
  });
});
