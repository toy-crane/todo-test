# Kanban Todo 구현 계획

## Architecture Decisions

| 결정 사항 | 선택 | 사유 |
|-----------|------|------|
| 상태 관리 | Zustand | localStorage 미들웨어 내장, 보일러플레이트 최소화, 이 규모에 적합 |
| 드래그&드롭 | @atlaskit/pragmatic-drag-and-drop | 사용자 선택. 성능 우수, 프레임워크 비종속적 |
| 다크모드 | next-themes + Zustand | next-themes로 SSR 깜빡임 방지, Zustand store와 연동 |
| 테스트 | Vitest + Testing Library | 프로젝트에 이미 설정됨 |

## Required Skills

| 스킬 | 용도 |
|------|------|
| vercel-react-best-practices | React/Next.js 성능 최적화 규칙 준수 |
| web-design-guidelines | Web Interface Guidelines 준수 |
| shadcn | shadcn/ui 컴포넌트 규칙 준수 |

## UI Components

### 설치 필요

| 컴포넌트 | 설치 명령 |
|----------|-----------|
| Progress | `bunx --bun shadcn@latest add progress` |

### 이미 설치됨 (추가 설치 불필요)

| 컴포넌트 | 사용 위치 |
|----------|-----------|
| Card | 카드 UI |
| Button | 추가/삭제/저장 버튼 |
| Input | 제목 입력, 검색, 태그/서브태스크 입력 |
| Textarea | 설명 편집 |
| Dialog | 카드 상세 대화상자 |
| AlertDialog | 삭제 확인 대화상자 |
| Select | 우선순위 선택, 필터 드롭다운 |
| Badge | 우선순위 배지, 태그, 카드 개수 |
| Checkbox | 서브태스크 체크리스트 |
| Switch | 다크모드 토글 |
| DropdownMenu | 필터 메뉴 |

### 외부 의존성 설치

| 패키지 | 설치 명령 |
|--------|-----------|
| zustand | `bun add zustand` |
| @atlaskit/pragmatic-drag-and-drop | `bun add @atlaskit/pragmatic-drag-and-drop` |
| next-themes | `bun add next-themes` |

### 커스텀 컴포넌트

| 컴포넌트 | 역할 |
|----------|------|
| KanbanBoard | 3칼럼 보드 레이아웃 + 드래그 컨텍스트 |
| KanbanColumn | 칼럼 헤더(이름, 카드 개수, 추가 버튼) + 드롭 영역 |
| KanbanCard | 카드 표시(제목, 우선순위 배지, 태그, 서브태스크 진행률) |
| CardDetailDialog | 카드 상세 편집 대화상자 (Dialog 기반) |
| CardAddForm | 카드 추가 입력 폼 |
| SubtaskList | 서브태스크 체크리스트 + 진행률 |
| SearchFilterBar | 검색 입력 + 우선순위/태그 필터 드롭다운 |

## 실행 프로토콜

- 각 task 시작 전, **참조 규칙**에 나열된 파일을 반드시 읽고 규칙을 준수하며 구현한다

## Tasks

### Task 0: 프로젝트 의존성 설치

- **시나리오**: 전체
- **참조 규칙**: `.claude/skills/shadcn/SKILL.md`
- **구현 대상**:
  - zustand, @atlaskit/pragmatic-drag-and-drop, next-themes 패키지 설치
  - shadcn progress 컴포넌트 설치
  - 설치 확인 (bun run build 또는 import 검증)
- **수용 기준**:
  - [ ] `bun add zustand @atlaskit/pragmatic-drag-and-drop next-themes` 성공
  - [ ] `bunx --bun shadcn@latest add progress` 성공
  - [ ] `components/ui/progress.tsx` 파일 존재
- **커밋**: `chore: add zustand, pragmatic-drag-and-drop, next-themes, progress`

---

### Task 1: Spec 테스트 생성

- **시나리오**: KANBAN-001 ~ KANBAN-025
- **참조 규칙**: `artifacts/spec.yaml`, `artifacts/kanban/wireframe.html`, `CLAUDE.md` (spec 테스트 작성 규칙)
- **구현 대상**:
  - `__tests__/kanban.spec.test.tsx` — spec.yaml의 25개 시나리오를 수용 기준 테스트로 작성
  - 모든 테스트는 Red 상태 (구현 전이므로 실패)
- **수용 기준**:
  - [ ] `bun run test -- kanban.spec` 실행 → 25개 테스트 존재, 모두 실패(Red)
  - [ ] 각 테스트의 describe/it이 spec.yaml의 id와 name에 대응
  - [ ] 요소 선택은 getByRole, getByLabelText, getByText 등 안정적 패턴 사용
- **커밋**: `test: add kanban spec tests (Red)`

---

### Task 2: Zustand 스토어 + localStorage 영속화

- **시나리오**: KANBAN-021, KANBAN-025
- **참조 규칙**:
  - `.claude/skills/vercel-react-best-practices/rules/client-localstorage-schema.md`
  - `.claude/skills/vercel-react-best-practices/rules/rerender-derived-state.md`
  - `.claude/skills/vercel-react-best-practices/rules/js-set-map-lookups.md`
- **구현 대상**:
  - `store/kanban-store.ts` — 칸반 상태 스토어 (칼럼, 카드, 검색어, 필터, 다크모드)
  - `store/kanban-store.test.tsx` — 스토어 단위 테스트
  - 데이터 모델: Card(id, title, description, priority, tags[], subtasks[]), Column(id, name, cardIds[])
  - Zustand persist 미들웨어로 localStorage 영속화
- **수용 기준**:
  - [ ] 스토어 생성 → 초기 상태에 3칼럼("To Do", "In Progress", "Done") 존재
  - [ ] addCard({ title: "장보기" }) → "To Do" 칼럼에 카드 추가
  - [ ] moveCard(cardId, "To Do", "In Progress") → 카드 칼럼 이동
  - [ ] persist 미들웨어 활성화 → localStorage에 상태 저장
  - [ ] `bun run test -- kanban-store` → 모든 단위 테스트 통과
- **커밋**: `feat: add kanban zustand store with localStorage persistence`

---

### Task 3: 칸반 보드 레이아웃 + 초기 렌더링

- **시나리오**: KANBAN-001
- **참조 규칙**:
  - `.claude/skills/shadcn/rules/styling.md`
  - `.claude/skills/shadcn/rules/composition.md`
  - `.claude/skills/shadcn/rules/icons.md`
  - `.claude/skills/vercel-react-best-practices/rules/rerender-no-inline-components.md`
  - `web-design-guidelines` (WebFetch로 가이드라인 조회)
- **구현 대상**:
  - `app/page.tsx` — 메인 페이지 (KanbanBoard 렌더링)
  - `components/kanban/kanban-board.tsx` — 3칼럼 그리드 레이아웃
  - `components/kanban/kanban-column.tsx` — 칼럼 헤더(이름 + 카드 개수 Badge + 추가 Button)
- **수용 기준**:
  - [ ] 앱 접속 → "To Do", "In Progress", "Done" 칼럼 3개 순서대로 표시
  - [ ] 각 칼럼 헤더에 카드 개수 Badge "0" 표시
  - [ ] `bun run test -- kanban.spec` → KANBAN-001 통과
- **커밋**: `feat: add kanban board layout with 3 columns`

---

### Task 4: 카드 생성 (CRUD - Create)

- **시나리오**: KANBAN-002, KANBAN-003, KANBAN-022
- **참조 규칙**:
  - `.claude/skills/shadcn/rules/forms.md`
  - `.claude/skills/shadcn/rules/composition.md`
  - `.claude/skills/vercel-react-best-practices/rules/rerender-functional-setstate.md`
- **구현 대상**:
  - `components/kanban/card-add-form.tsx` — 제목 입력 + 취소/추가 버튼
  - 칼럼의 "추가" 버튼 클릭 → 입력 폼 토글
  - 빈 제목 유효성 검사
- **수용 기준**:
  - [ ] "To Do" 칼럼 "추가" 버튼 클릭 → 제목 입력란 표시
  - [ ] 제목 "장보기" 입력 후 확인 → "To Do" 칼럼에 "장보기" 카드 표시, 개수 "1"
  - [ ] 빈 제목으로 확인 → "제목을 입력해주세요" 오류 메시지 표시
  - [ ] `bun run test -- kanban.spec` → KANBAN-002, 003, 022 통과
- **커밋**: `feat: add card creation with validation`

---

### Task 5: 카드 표시 + 상세 대화상자 (CRUD - Read/Update)

- **시나리오**: KANBAN-004, KANBAN-005, KANBAN-006, KANBAN-007
- **참조 규칙**:
  - `.claude/skills/shadcn/rules/composition.md` (Dialog 규칙: DialogTitle 필수)
  - `.claude/skills/shadcn/rules/forms.md` (FieldGroup + Field)
  - `.claude/skills/shadcn/rules/icons.md`
  - `.claude/skills/shadcn/rules/base-vs-radix.md` (Select API)
- **구현 대상**:
  - `components/kanban/kanban-card.tsx` — 카드 UI (제목, 우선순위 Badge, 설명, 태그, 진행률)
  - `components/kanban/card-detail-dialog.tsx` — 상세 편집 Dialog (제목 Input, 설명 Textarea, 우선순위 Select, 태그 입력+Badge)
- **수용 기준**:
  - [ ] 카드 클릭 → 상세 대화상자 열림, 제목/설명/우선순위/태그/서브태스크 영역 표시
  - [ ] 제목 "주간 장보기"로 수정 후 저장 → 카드 제목 변경 반영
  - [ ] 우선순위 "높음" 선택 → 카드에 "높음" 배지 표시
  - [ ] 태그 "생활" 추가 → 카드에 "생활" 태그 Badge 표시
  - [ ] `bun run test -- kanban.spec` → KANBAN-004~007 통과
- **커밋**: `feat: add card display and detail editing dialog`

---

### Task 6: 카드 삭제 (CRUD - Delete)

- **시나리오**: KANBAN-008, KANBAN-009, KANBAN-010
- **참조 규칙**:
  - `.claude/skills/shadcn/rules/composition.md` (AlertDialog 규칙)
- **구현 대상**:
  - 상세 대화상자 헤더에 삭제 Button 추가
  - AlertDialog로 삭제 확인 대화상자
- **수용 기준**:
  - [ ] 삭제 버튼 클릭 → "정말 삭제하시겠습니까?" AlertDialog 표시
  - [ ] "삭제" 클릭 → 카드 제거, 칼럼 카드 개수 갱신
  - [ ] "취소" 클릭 → 카드 유지, 대화상자 닫힘
  - [ ] `bun run test -- kanban.spec` → KANBAN-008~010 통과
- **커밋**: `feat: add card deletion with confirmation dialog`

---

### Task 7: 드래그&드롭 칼럼 이동

- **시나리오**: KANBAN-011
- **참조 규칙**:
  - `.claude/skills/vercel-react-best-practices/rules/rerender-memo.md`
  - `.claude/skills/vercel-react-best-practices/rules/client-event-listeners.md`
- **구현 대상**:
  - KanbanColumn에 droppable 설정
  - KanbanCard에 draggable 설정
  - 드롭 시 스토어의 moveCard 호출
- **수용 기준**:
  - [ ] "To Do"의 카드를 "In Progress"로 드래그 → "In Progress"에 표시, "To Do"에서 제거
  - [ ] 드래그 후 3칼럼 모두 카드 개수 올바르게 갱신
  - [ ] `bun run test -- kanban.spec` → KANBAN-011 통과
- **커밋**: `feat: add drag and drop between columns`

---

### Task 8: 서브태스크 관리

- **시나리오**: KANBAN-012, KANBAN-013, KANBAN-023
- **참조 규칙**:
  - `.claude/skills/shadcn/rules/forms.md`
  - `.claude/skills/shadcn/rules/composition.md` (Checkbox, Progress)
- **구현 대상**:
  - `components/kanban/subtask-list.tsx` — 체크리스트 UI (Checkbox + 추가 입력) + Progress 진행률
  - 상세 대화상자에 SubtaskList 통합
  - 카드 목록에서 서브태스크 진행률 표시
- **수용 기준**:
  - [ ] 서브태스크 "우유 사기" 추가 → 체크리스트에 항목 표시
  - [ ] 서브태스크 1개 체크 → 진행률 "1/1" 표시
  - [ ] 서브태스크 2개 중 1개 체크 → 진행률 "1/2" 표시
  - [ ] `bun run test -- kanban.spec` → KANBAN-012, 013, 023 통과
- **커밋**: `feat: add subtask checklist with progress`

---

### Task 9: 검색·필터

- **시나리오**: KANBAN-014, KANBAN-015, KANBAN-016, KANBAN-017, KANBAN-018, KANBAN-024
- **참조 규칙**:
  - `.claude/skills/shadcn/rules/forms.md`
  - `.claude/skills/shadcn/rules/composition.md` (Select, DropdownMenu)
  - `.claude/skills/vercel-react-best-practices/rules/rerender-derived-state.md`
  - `.claude/skills/vercel-react-best-practices/rules/rerender-derived-state-no-effect.md`
- **구현 대상**:
  - `components/kanban/search-filter-bar.tsx` — 검색 Input + 우선순위 Select + 태그 Select
  - 스토어에 검색어/필터 상태 추가, 파생 상태로 필터링된 카드 목록 계산
  - 필터 해제 UI (✕ 버튼)
- **수용 기준**:
  - [ ] 검색어 "장" 입력 → "장보기" 카드만 표시
  - [ ] 검색어 삭제 → 모든 카드 복귀
  - [ ] 우선순위 "높음" 필터 → 해당 카드만 표시
  - [ ] 태그 "생활" 필터 → 해당 카드만 표시
  - [ ] 필터 해제 → 모든 카드 복귀
  - [ ] 검색 "장" + 필터 "높음" 동시 → "장보기"만 표시 (AND)
  - [ ] `bun run test -- kanban.spec` → KANBAN-014~018, 024 통과
- **커밋**: `feat: add search and filter functionality`

---

### Task 10: 다크모드

- **시나리오**: KANBAN-019, KANBAN-020, KANBAN-025
- **참조 규칙**:
  - `.claude/skills/shadcn/rules/styling.md` (시맨틱 토큰, dark: 금지)
  - `.claude/skills/vercel-react-best-practices/rules/rendering-hydration-no-flicker.md`
  - `.claude/skills/vercel-react-best-practices/rules/bundle-dynamic-imports.md`
- **구현 대상**:
  - next-themes ThemeProvider 설정 (app/layout.tsx)
  - 헤더에 Switch 기반 다크모드 토글
  - localStorage에 테마 설정 유지 (next-themes 기본 동작)
- **수용 기준**:
  - [ ] 토글 클릭 → 다크 모드 전환 (html에 dark 클래스)
  - [ ] 다시 토글 → 라이트 모드 복귀
  - [ ] 다크 모드에서 새로고침 → 다크 모드 유지
  - [ ] `bun run test -- kanban.spec` → KANBAN-019, 020, 025 통과
- **커밋**: `feat: add dark mode toggle with persistence`

---

### Task 11: 최종 검증 + 리팩터링

- **시나리오**: KANBAN-001 ~ KANBAN-025
- **참조 규칙**:
  - `.claude/skills/vercel-react-best-practices/SKILL.md` (전체 규칙)
  - `web-design-guidelines` (WebFetch로 가이드라인 조회)
  - `.claude/skills/shadcn/rules/styling.md`
- **구현 대상**:
  - 전체 spec 테스트 25개 통과 확인
  - vercel-react-best-practices 규칙 위반 점검 및 수정
  - web-design-guidelines 준수 검토
- **수용 기준**:
  - [ ] `bun run test` → 모든 테스트(spec + 단위) 통과
  - [ ] `bun run build` → 빌드 성공
- **커밋**: `refactor: final review and optimization`

---

## 미결정 사항

- 없음
