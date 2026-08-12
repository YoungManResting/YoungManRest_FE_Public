/** Mock workspace contents for the study IDE. */

import type { FileKind } from "@/components/file-icon";
import type { StudyGroupMember } from "@/lib/study-group-api";

import { parseSchedule } from "./schedule";

export type { FileKind };

export type Language = "java" | "python" | "markdown";
export type WorkspaceFile = {
  id: string;
  name: string;
  kind: FileKind;
  language: Language;
  /** Editor breadcrumb trail. */
  breadcrumbs: string[];
  content: string;
};

export type TreeNode =
  | { type: "folder"; id: string; name: string; children: TreeNode[] }
  | { type: "file"; id: string };

export type StudyWorkspace = {
  files: WorkspaceFile[];
  tree: TreeNode[];
  initialActiveId: string;
  initialTabIds: string[];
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
| - | - | - |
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

/**
 * 주간 단위 코딩 테스트 표. `components/study/schedule.ts` 의 직렬화 형식과
 * 정확히 같아야 한다(첫 편집에서 형식만 바뀌어 더티로 잡히는 것을 막는다).
 */
const SCHEDULE = `# 일정

## 2026-07-27 ~ 2026-08-02

| 날짜 | 알고리즘 종류 | 문제 제목 | 문제 URL |
| --- | --- | --- | --- |
| 2026-07-27 | 이분 탐색 | 수 찾기 | https://www.acmicpc.net/problem/1920 |
| 2026-07-29 | 이분 탐색 | 나무 자르기 | https://www.acmicpc.net/problem/2805 |
| 2026-07-31 | DP | 평범한 배낭 | https://www.acmicpc.net/problem/12865 |

## 2026-07-20 ~ 2026-07-26

| 날짜 | 알고리즘 종류 | 문제 제목 | 문제 URL |
| --- | --- | --- | --- |
| 2026-07-20 | BFS | 미로 탐색 | https://www.acmicpc.net/problem/2178 |
| 2026-07-22 | BFS | 토마토 | https://www.acmicpc.net/problem/7576 |
| 2026-07-24 | 다익스트라 | 최단경로 | https://www.acmicpc.net/problem/1753 |

## 2026-07-13 ~ 2026-07-19

| 날짜 | 알고리즘 종류 | 문제 제목 | 문제 URL |
| --- | --- | --- | --- |
| 2026-07-13 | 정렬 | 수 정렬하기 2 | https://www.acmicpc.net/problem/2751 |
| 2026-07-15 | 자료 구조 | 최소 힙 | https://www.acmicpc.net/problem/1927 |
| 2026-07-17 | 그래프 탐색 | DFS와 BFS | https://www.acmicpc.net/problem/1260 |
`;

const STATIC_FILES: WorkspaceFile[] = [
  {
    id: "retro",
    name: "README.md",
    kind: "md",
    language: "markdown",
    breadcrumbs: ["쉬었음-스터디", "README.md"],
    content: RETRO,
  },
  {
    id: "schedule",
    name: "일정.md",
    kind: "schedule",
    language: "markdown",
    breadcrumbs: ["쉬었음-스터디", "일정.md"],
    content: SCHEDULE,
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

/**
 * Git 원격에 저장되어 있는 버전 (목업).
 * 로컬 파일(`FILES[].content`)보다 한 커밋 이전 상태라서, 처음 화면을 열자마자
 * Git 저장/불러오기 DIFF에 실제와 같은 변경 내용이 채워진다.
 * 여기에 없는 파일은 로컬과 동일한 것으로 간주한다.
 */
const GIT_VERSIONS: Record<string, string> = {
  "binary-search": String.raw`import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.Arrays;
import java.util.StringTokenizer;

// BOJ 1920 · 수 찾기
public class BinarySearch {

    static boolean contains(int[] sorted, int target) {
        int low = 0;
        int high = sorted.length - 1;

        while (low <= high) {
            int mid = (low + high) / 2;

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
        tokens = new StringTokenizer(in.readLine());
        for (int i = 0; i < m; i++) {
            int target = Integer.parseInt(tokens.nextToken());
            System.out.println(contains(numbers, target) ? 1 : 0);
        }
    }
}
`,
  knapsack: String.raw`/**
 * BOJ 12865 · 평범한 배낭 (0/1 Knapsack)
 * 2차원 DP 테이블로 물건을 하나씩 넣어보며 갱신한다.
 * 시간복잡도: O(N * K), 공간복잡도: O(N * K)
 */
public class Knapsack {

    public static int solve(int[] weights, int[] values, int capacity) {
        int n = weights.length;
        int[][] best = new int[n + 1][capacity + 1];

        for (int i = 1; i <= n; i++) {
            for (int w = 0; w <= capacity; w++) {
                best[i][w] = best[i - 1][w];

                if (w >= weights[i - 1]) {
                    int taken = best[i - 1][w - weights[i - 1]] + values[i - 1];
                    best[i][w] = Math.max(best[i][w], taken);
                }
            }
        }

        return best[n][capacity];
    }

    // TODO: 메모리를 줄이려면 1차원 배열로 바꿔보기
}
`,
  bfs: String.raw`"""BOJ 1260 · DFS와 BFS"""


def bfs(graph, start):
    visited = [start]
    order = []
    queue = [start]

    while queue:
        node = queue.pop(0)
        order.append(node)

        for nxt in graph[node]:
            if nxt in visited:
                continue
            visited.append(nxt)
            queue.append(nxt)

    return order


if __name__ == "__main__":
    sample = {1: [2, 3], 2: [1, 4], 3: [1, 4], 4: [2, 3]}
    print(bfs(sample, 1))
`,
  retro: `# 2026년 7월 4주차 회고

> 이번 주 목표는 이분 탐색과 배낭 문제를 손에 익히는 것이었다.

## 잘한 점

- 매일 21:00 스터디를 한 번도 빠지지 않았다.
- 풀이를 올리기 전에 **시간복잡도**를 먼저 적는 습관이 생겼다.

## 아쉬운 점

1. 배낭 문제에서 1차원 DP로 줄이는 과정을 아직 손으로 못 그린다.

## 다음 주 계획

- [x] 이분 탐색 파라메트릭 서치 3문제
- [ ] 배낭 문제 변형 2문제
- [ ] BFS 최단 경로 복습

| 언어 | 이번 주 | 누적 |
| - | - | - |
| Java | 3문제 | 30문제 |
| Python | 2문제 | 19문제 |
`,
};

/** Git에 저장된 스냅샷. 목업에 없는 파일은 로컬과 동일하다. */
export function initialGitContents(
  files: WorkspaceFile[],
): Record<string, string> {
  return Object.fromEntries(
    files.map((file) => [file.id, GIT_VERSIONS[file.id] ?? file.content]),
  );
}

const SOLUTION_TEMPLATES = [
  {
    extension: "java",
    kind: "java" as const,
    language: "java" as const,
    content: BINARY_SEARCH_JAVA,
  },
  {
    extension: "java",
    kind: "java" as const,
    language: "java" as const,
    content: KNAPSACK_JAVA,
  },
  {
    extension: "py",
    kind: "py" as const,
    language: "python" as const,
    content: BFS_PYTHON,
  },
];

/**
 * 일정에 등록한 문제마다 스터디 멤버의 풀이 공간을 만드는 프런트엔드 목업이다.
 * 서버 연동 전에도 일정과 탐색기 구조가 같은 데이터를 기준으로 움직인다.
 */
export function createStudyWorkspace(
  scheduleSource: string,
  studyGroupMembers: StudyGroupMember[],
): StudyWorkspace {
  const problemFiles: WorkspaceFile[] = [];
  const tree: TreeNode[] = [];

  for (const week of parseSchedule(scheduleSource)) {
    week.rows.forEach((problem, problemIndex) => {
      const title = problem.title.trim();
      if (!title) return;

      const problemId = `${week.start}-${problemIndex}`;
      const children = studyGroupMembers.map((member, memberIndex) => {
        const template =
          SOLUTION_TEMPLATES[memberIndex % SOLUTION_TEMPLATES.length];
        const fileId = `${problemId}-${member.userId}`;
        const name = `${member.nickname}.${template.extension}`;

        problemFiles.push({
          id: fileId,
          name,
          kind: template.kind,
          language: template.language,
          breadcrumbs: ["쉬었음-스터디", title, name],
          content: template.content,
        });

        return { type: "file" as const, id: fileId };
      });

      tree.push({ type: "folder", id: problemId, name: title, children });
    });
  }

  const files = [...problemFiles, ...STATIC_FILES];
  const firstProblemFile = problemFiles[0];

  return {
    files,
    tree: [
      ...tree,
      { type: "file", id: "retro" },
      { type: "file", id: "schedule" },
    ],
    initialActiveId: firstProblemFile?.id ?? "schedule",
    initialTabIds: [firstProblemFile?.id ?? "schedule"],
  };
}

export function createInitialStudyWorkspace(
  studyGroupMembers: StudyGroupMember[],
) {
  return createStudyWorkspace(SCHEDULE, studyGroupMembers);
}

/** 문제 폴더 안의 소스 코드 파일인가(= 풀이 완료를 체크할 수 있는 파일). */
export function isProblemSource(file: WorkspaceFile) {
  return file.language !== "markdown" && file.id !== "schedule";
}

/** 내가 속한 스터디 그룹 (목업). */
export type StudyGroupSummary = {
  /** URL 세그먼트. 표시 이름은 하이픈을 공백으로 바꾼 형태다. */
  slug: string;
  name: string;
  role: "그룹장" | "멤버";
  memberCount: number;
  progress: number;
};

export const MY_STUDY_GROUPS: StudyGroupSummary[] = [
  {
    slug: "알고리즘-스터디",
    name: "알고리즘 스터디",
    role: "그룹장",
    memberCount: 5,
    progress: 70,
  },
  {
    slug: "CS-면접-스터디",
    name: "CS 면접 스터디",
    role: "멤버",
    memberCount: 4,
    progress: 45,
  },
  {
    slug: "리액트-딥다이브",
    name: "리액트 딥다이브",
    role: "멤버",
    memberCount: 6,
    progress: 20,
  },
];

export function studyGroupHref(studyGroupId: number) {
  return `/study/${studyGroupId}`;
}
