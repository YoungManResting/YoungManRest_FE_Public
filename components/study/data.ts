/** Mock workspace contents for the study IDE. */

export type FileKind = "java" | "py" | "md";
export type Language = "java" | "python" | "markdown";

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
  java: { label: "JAVA", color: "text-[#cc3e44]" },
  py: { label: "PY", color: "text-[#519aba]" },
  md: { label: "MD", color: "text-[#8f9bff]" },
};

const BINARY_SEARCH_JAVA = String.raw`import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.Arrays;
import java.util.StringTokenizer;

/**
 * BOJ 1920 · 수 찾기
 * 정렬한 뒤 이분 탐색으로 존재 여부를 확인한다.
 * 시간복잡도: O((N + M) log N)
 */
public class BinarySearch {

    static boolean contains(int[] sorted, int target) {
        int low = 0;
        int high = sorted.length - 1;

        while (low <= high) {
            int mid = (low + high) >>> 1;

            if (sorted[mid] == target) return true;
            if (sorted[mid] < target) low = mid + 1;
            else high = mid - 1;
        }

        return false;
    }

    public static void main(String[] args) throws Exception {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));

        int n = Integer.parseInt(in.readLine().trim());
        int[] numbers = new int[n];
        StringTokenizer tokens = new StringTokenizer(in.readLine());
        for (int i = 0; i < n; i++) {
            numbers[i] = Integer.parseInt(tokens.nextToken());
        }
        Arrays.sort(numbers);

        int m = Integer.parseInt(in.readLine().trim());
        StringBuilder out = new StringBuilder();
        tokens = new StringTokenizer(in.readLine());
        for (int i = 0; i < m; i++) {
            int target = Integer.parseInt(tokens.nextToken());
            out.append(contains(numbers, target) ? 1 : 0).append('\n');
        }

        System.out.print(out);
    }
}
`;

const KNAPSACK_JAVA = String.raw`/**
 * BOJ 12865 · 평범한 배낭 (0/1 Knapsack)
 * 무게를 내림차순으로 순회하며 1차원 DP 테이블을 갱신한다.
 * 시간복잡도: O(N * K)
 */
public class Knapsack {

    public static int solve(int[] weights, int[] values, int capacity) {
        int[] best = new int[capacity + 1];

        for (int i = 0; i < weights.length; i++) {
            // 같은 물건을 두 번 담지 않으려면 뒤에서부터 채운다
            for (int w = capacity; w >= weights[i]; w--) {
                best[w] = Math.max(best[w], best[w - weights[i]] + values[i]);
            }
        }

        return best[capacity];
    }

    // TODO: 어떤 물건 조합으로 최적해가 나왔는지 역추적하기
}
`;

const BFS_PYTHON = String.raw`"""BOJ 1260 · DFS와 BFS

인접 리스트를 오름차순으로 정렬해 방문 순서를 고정한다.
시간복잡도: O(V + E)
"""

from collections import deque


def bfs(graph: dict[int, list[int]], start: int) -> list[int]:
    visited = {start}
    order: list[int] = []
    queue = deque([start])

    while queue:
        node = queue.popleft()
        order.append(node)

        for nxt in sorted(graph[node]):
            if nxt in visited:
                continue
            visited.add(nxt)
            queue.append(nxt)

    return order


if __name__ == "__main__":
    sample = {1: [2, 3], 2: [1, 4], 3: [1, 4], 4: [2, 3]}
    print(bfs(sample, 1))  # [1, 2, 3, 4]
`;

const TWO_POINTER_PYTHON = String.raw`"""BOJ 2018 · 수들의 합 5

연속한 자연수의 합으로 target을 만드는 경우의 수 — 투 포인터.
시간복잡도: O(N)
"""


def count_intervals(target: int) -> int:
    left = right = 1
    total = 1
    count = 1

    while right < target:
        if total < target:
            right += 1
            total += right
        elif total > target:
            total -= left
            left += 1
        else:
            count += 1
            right += 1
            total += right

    return count


if __name__ == "__main__":
    for value in (15, 10, 1):
        print(value, count_intervals(value))
`;

const RETRO = `# 2026년 7월 4주차 회고

> 이번 주 목표는 이분 탐색과 배낭 문제를 손에 익히는 것이었다.

## 잘한 점

- 매일 21:00 스터디를 한 번도 빠지지 않았다.
- 풀이를 올리기 전에 **시간복잡도**를 먼저 적는 습관이 생겼다.
- 같은 문제를 Java와 Python 두 언어로 풀어봤다.

## 아쉬운 점

1. 배낭 문제에서 1차원 DP로 줄이는 과정을 아직 손으로 못 그린다.
2. Python으로 풀 때 입력 처리 속도를 신경 쓰지 않아 시간 초과가 났다.

## 기억할 코드

\`\`\`java
// 무게를 내림차순으로 순회해야 같은 물건을 두 번 담지 않는다
for (int w = capacity; w >= weights[i]; w--) {
    best[w] = Math.max(best[w], best[w - weights[i]] + values[i]);
}
\`\`\`

\`\`\`python
# 큰 입력에서는 input() 대신 sys.stdin.readline 을 쓴다
import sys

readline = sys.stdin.readline
\`\`\`

## 다음 주 계획

- [x] 이분 탐색 파라메트릭 서치 3문제
- [x] 배낭 문제 변형 2문제
- [ ] BFS 최단 경로 복습
- [ ] 모의 코딩테스트 2시간 세트

| 언어 | 이번 주 | 누적 |
| --- | --- | --- |
| Java | 5문제 | 32문제 |
| Python | 4문제 | 21문제 |

---

리뷰 고마워요 [지원](#), [현우](#).
`;

const README = `# 쉬었음 스터디

> 매일 한 문제, 매주 한 번의 회고.

알고리즘·코딩테스트를 함께 준비하는 4인 스터디입니다. 풀이는 **Java** 또는
**Python** 으로 올리고, 회고는 마크다운으로 정리합니다.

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

폴더는 언어별로 나눕니다: \`자바/\`, \`파이썬/\`, 회고는 \`회고/\`.
`;

export const FILES: WorkspaceFile[] = [
  {
    id: "binary-search",
    name: "BinarySearch.java",
    kind: "java",
    language: "java",
    breadcrumbs: ["쉬었음-스터디", "자바", "BinarySearch.java", "contains"],
    status: "M",
    content: BINARY_SEARCH_JAVA,
  },
  {
    id: "knapsack",
    name: "Knapsack.java",
    kind: "java",
    language: "java",
    breadcrumbs: ["쉬었음-스터디", "자바", "Knapsack.java", "solve"],
    content: KNAPSACK_JAVA,
  },
  {
    id: "bfs",
    name: "graph_bfs.py",
    kind: "py",
    language: "python",
    breadcrumbs: ["쉬었음-스터디", "파이썬", "graph_bfs.py", "bfs"],
    status: "U",
    content: BFS_PYTHON,
  },
  {
    id: "two-pointer",
    name: "two_pointer.py",
    kind: "py",
    language: "python",
    breadcrumbs: ["쉬었음-스터디", "파이썬", "two_pointer.py", "count_intervals"],
    content: TWO_POINTER_PYTHON,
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
    name: "자바",
    children: [
      { type: "file", id: "binary-search" },
      { type: "file", id: "knapsack" },
    ],
  },
  {
    type: "folder",
    name: "파이썬",
    children: [
      { type: "file", id: "bfs" },
      { type: "file", id: "two-pointer" },
    ],
  },
  {
    type: "folder",
    name: "회고",
    children: [{ type: "file", id: "retro" }],
  },
  { type: "file", id: "readme" },
];

export const INITIAL_TAB_IDS = ["binary-search", "retro", "readme"];
export const INITIAL_ACTIVE_ID = "binary-search";

export const TODAY_PROBLEMS = [
  { id: "boj-1920", title: "BOJ 1920 · 수 찾기", tag: "이분 탐색", done: true },
  { id: "boj-12865", title: "BOJ 12865 · 평범한 배낭", tag: "DP", done: true },
  { id: "boj-1260", title: "BOJ 1260 · DFS와 BFS", tag: "그래프", done: false },
];
