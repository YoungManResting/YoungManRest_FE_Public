/** Mock workspace contents for the study IDE. */

export type FileKind = "ts" | "tsx" | "md" | "json";
export type Language = "typescript" | "markdown" | "json";

export type WorkspaceFile = {
  id: string;
  name: string;
  kind: FileKind;
  language: Language;
  /** Editor breadcrumb trail. */
  breadcrumbs: string[];
  /** Source control state, like VS Code's explorer decorations. */
  status?: "M" | "U";
  content: string;
};

export const KIND_META: Record<FileKind, { label: string; color: string }> = {
  ts: { label: "TS", color: "text-[#519aba]" },
  tsx: { label: "TSX", color: "text-[#519aba]" },
  md: { label: "MD", color: "text-[#8f9bff]" },
  json: { label: "{ }", color: "text-[#cbcb41]" },
};

const BINARY_SEARCH = String.raw`/**
 * BOJ 1920 · 수 찾기
 * 정렬한 뒤 이분 탐색으로 존재 여부를 확인한다.
 * 시간복잡도: O((N + M) log N)
 */
export function contains(sorted: number[], target: number): boolean {
  let low = 0;
  let high = sorted.length - 1;

  while (low <= high) {
    const mid = (low + high) >> 1;
    const value = sorted[mid];

    if (value === target) return true;
    if (value < target) low = mid + 1;
    else high = mid - 1;
  }

  return false;
}

export function solve(input: string): string {
  const [, rawNumbers, , rawQueries] = input.trim().split("\n");
  const sorted = rawNumbers.split(" ").map(Number).sort((a, b) => a - b);

  return rawQueries
    .split(" ")
    .map((query) => (contains(sorted, Number(query)) ? 1 : 0))
    .join("\n");
}
`;

const KNAPSACK = String.raw`/**
 * BOJ 12865 · 평범한 배낭 (0/1 Knapsack)
 * 무게를 내림차순으로 순회하며 1차원 DP 테이블을 갱신한다.
 * 시간복잡도: O(N * K)
 */
type Item = { weight: number; value: number };

export function knapsack(items: Item[], capacity: number): number {
  const best = new Array<number>(capacity + 1).fill(0);

  for (const item of items) {
    for (let w = capacity; w >= item.weight; w -= 1) {
      const candidate = best[w - item.weight] + item.value;
      if (candidate > best[w]) best[w] = candidate;
    }
  }

  return best[capacity];
}

// TODO: 물건을 실제로 어떤 조합으로 담았는지 역추적하기
`;

const BFS = String.raw`/**
 * BOJ 1260 · DFS와 BFS
 * 인접 리스트를 오름차순으로 정렬해 방문 순서를 고정한다.
 */
export function bfs(graph: number[][], start: number): number[] {
  const visited = new Array<boolean>(graph.length).fill(false);
  const order: number[] = [];
  const queue = [start];

  visited[start] = true;

  while (queue.length > 0) {
    const node = queue.shift() as number;
    order.push(node);

    for (const next of graph[node]) {
      if (visited[next]) continue;
      visited[next] = true;
      queue.push(next);
    }
  }

  return order;
}
`;

const SCHEDULE = String.raw`type Session = {
  day: "월" | "수" | "금";
  at: string;
  topic: string;
  host: string;
};

const SESSIONS: Session[] = [
  { day: "월", at: "21:00", topic: "이분 탐색", host: "지원" },
  { day: "수", at: "21:00", topic: "DP · 배낭", host: "현우" },
  { day: "금", at: "21:00", topic: "그래프 · BFS", host: "정" },
];

export function WeeklySchedule() {
  return (
    <ul>
      {SESSIONS.map((session) => (
        <li key={session.day}>
          {session.day} {session.at} · {session.topic} ({session.host})
        </li>
      ))}
    </ul>
  );
}
`;

const RETRO = `# 2026년 7월 4주차 회고

> 이번 주 목표는 이분 탐색과 배낭 문제를 손에 익히는 것이었다.

## 잘한 점

- 매일 21:00 스터디를 한 번도 빠지지 않았다.
- 풀이를 올리기 전에 **시간복잡도**를 먼저 적는 습관이 생겼다.
- 리뷰 코멘트에 *왜* 그렇게 생각했는지를 남겼다.

## 아쉬운 점

1. 배낭 문제에서 1차원 DP로 줄이는 과정을 아직 손으로 못 그린다.
2. 그래프 문제는 인접 리스트를 만드는 코드부터 매번 헤맨다.

## 기억할 코드

\`\`\`ts
// 무게를 내림차순으로 순회해야 같은 물건을 두 번 담지 않는다
for (let w = capacity; w >= item.weight; w -= 1) {
  best[w] = Math.max(best[w], best[w - item.weight] + item.value);
}
\`\`\`

## 다음 주 계획

- [x] 이분 탐색 파라메트릭 서치 3문제
- [x] 배낭 문제 변형 2문제
- [ ] BFS 최단 경로 복습
- [ ] 모의 코딩테스트 2시간 세트

---

리뷰 고마워요 [지원](#), [현우](#).
`;

const README = `# 쉬었음 스터디

> 매일 한 문제, 매주 한 번의 회고.

알고리즘·코딩테스트를 함께 준비하는 4인 스터디입니다. 문제 큐, 일정, 코드
리뷰를 한곳에서 관리합니다.

## 진행 방식

1. 매일 21:00에 문제 큐에서 한 문제를 고른다.
2. 풀이를 PR로 올리고 서로 리뷰한다.
3. 금요일에 회고 노트를 정리한다.

## 이번 주 체크리스트

- [x] 문제 큐 채우기
- [x] 리뷰 규칙 정리
- [ ] 모의 코딩테스트 일정 확정

## 리뷰 규칙

- 먼저 \`시간복잡도\`와 \`공간복잡도\`를 적습니다.
- 가독성 의견은 **제안**으로 남기고 강요하지 않습니다.
- 24시간 안에 최소 한 개의 리뷰를 남깁니다.

---

터미널에서 \`npm run study\` 를 실행하면 오늘의 문제를 볼 수 있어요.
`;

const CONFIG = `{
  "name": "쉬었음-스터디",
  "members": ["정", "지원", "현우", "민서"],
  "schedule": {
    "days": ["월", "수", "금"],
    "at": "21:00",
    "timezone": "Asia/Seoul"
  },
  "review": {
    "requiredApprovals": 1,
    "slaHours": 24,
    "autoAssign": true
  },
  "problemQueue": {
    "source": "boj",
    "perDay": 1,
    "difficulty": ["silver", "gold"]
  }
}
`;

export const FILES: WorkspaceFile[] = [
  {
    id: "binary-search",
    name: "이분탐색.ts",
    kind: "ts",
    language: "typescript",
    breadcrumbs: ["쉬었음-스터디", "알고리즘", "이분탐색.ts", "contains"],
    status: "M",
    content: BINARY_SEARCH,
  },
  {
    id: "knapsack",
    name: "DP-배낭.ts",
    kind: "ts",
    language: "typescript",
    breadcrumbs: ["쉬었음-스터디", "알고리즘", "DP-배낭.ts", "knapsack"],
    content: KNAPSACK,
  },
  {
    id: "bfs",
    name: "그래프-BFS.ts",
    kind: "ts",
    language: "typescript",
    breadcrumbs: ["쉬었음-스터디", "알고리즘", "그래프-BFS.ts", "bfs"],
    status: "U",
    content: BFS,
  },
  {
    id: "schedule",
    name: "일정.tsx",
    kind: "tsx",
    language: "typescript",
    breadcrumbs: ["쉬었음-스터디", "일정", "일정.tsx", "WeeklySchedule"],
    content: SCHEDULE,
  },
  {
    id: "retro",
    name: "2026-07-4주차.md",
    kind: "md",
    language: "markdown",
    breadcrumbs: ["쉬었음-스터디", "회고", "2026-07-4주차.md"],
    status: "M",
    content: RETRO,
  },
  {
    id: "readme",
    name: "README.md",
    kind: "md",
    language: "markdown",
    breadcrumbs: ["쉬었음-스터디", "README.md"],
    content: README,
  },
  {
    id: "config",
    name: "스터디.json",
    kind: "json",
    language: "json",
    breadcrumbs: ["쉬었음-스터디", "스터디.json"],
    content: CONFIG,
  },
];

export const FILE_MAP: Record<string, WorkspaceFile> = Object.fromEntries(
  FILES.map((file) => [file.id, file]),
);

export type TreeNode =
  | { type: "folder"; name: string; children: TreeNode[] }
  | { type: "file"; id: string };

export const TREE: TreeNode[] = [
  {
    type: "folder",
    name: "알고리즘",
    children: [
      { type: "file", id: "binary-search" },
      { type: "file", id: "knapsack" },
      { type: "file", id: "bfs" },
    ],
  },
  {
    type: "folder",
    name: "회고",
    children: [{ type: "file", id: "retro" }],
  },
  {
    type: "folder",
    name: "일정",
    children: [{ type: "file", id: "schedule" }],
  },
  { type: "file", id: "readme" },
  { type: "file", id: "config" },
];

export const INITIAL_TAB_IDS = ["binary-search", "retro", "readme"];
export const INITIAL_ACTIVE_ID = "binary-search";

export const TODAY_PROBLEMS = [
  { id: "boj-1920", title: "BOJ 1920 · 수 찾기", tag: "이분 탐색", done: true },
  { id: "boj-12865", title: "BOJ 12865 · 평범한 배낭", tag: "DP", done: true },
  { id: "boj-1260", title: "BOJ 1260 · DFS와 BFS", tag: "그래프", done: false },
];
