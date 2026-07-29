/** Minimal LCS line diff used by the Git sync preview. */

export type DiffRowKind = "equal" | "changed" | "added" | "removed";

export type DiffRow = {
  kind: DiffRowKind;
  leftNumber?: number;
  rightNumber?: number;
  left?: string;
  right?: string;
};

export type DiffStats = {
  added: number;
  removed: number;
  changed: number;
};

type Op =
  | { type: "equal"; left: string; right: string }
  | { type: "remove"; left: string }
  | { type: "insert"; right: string };

function splitLines(value: string) {
  return value.replace(/\r\n/g, "\n").split("\n");
}

/** Longest common subsequence walk over whole lines. */
function operations(left: string[], right: string[]): Op[] {
  const rows = left.length;
  const cols = right.length;

  // table[i][j] = LCS length of left[i..] and right[j..]
  const table: number[][] = Array.from({ length: rows + 1 }, () =>
    new Array<number>(cols + 1).fill(0),
  );

  for (let i = rows - 1; i >= 0; i -= 1) {
    for (let j = cols - 1; j >= 0; j -= 1) {
      table[i][j] =
        left[i] === right[j]
          ? table[i + 1][j + 1] + 1
          : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }

  const ops: Op[] = [];
  let i = 0;
  let j = 0;

  while (i < rows && j < cols) {
    if (left[i] === right[j]) {
      ops.push({ type: "equal", left: left[i], right: right[j] });
      i += 1;
      j += 1;
    } else if (table[i + 1][j] >= table[i][j + 1]) {
      ops.push({ type: "remove", left: left[i] });
      i += 1;
    } else {
      ops.push({ type: "insert", right: right[j] });
      j += 1;
    }
  }

  while (i < rows) {
    ops.push({ type: "remove", left: left[i] });
    i += 1;
  }

  while (j < cols) {
    ops.push({ type: "insert", right: right[j] });
    j += 1;
  }

  return ops;
}

/**
 * Builds side-by-side rows. Removals and insertions that sit next to each other
 * are paired up as a single "changed" row so both panes stay aligned.
 */
export function diffLines(before: string, after: string): DiffRow[] {
  const ops = operations(splitLines(before), splitLines(after));

  const rows: DiffRow[] = [];
  let leftNumber = 0;
  let rightNumber = 0;
  let removals: string[] = [];
  let insertions: string[] = [];

  const flush = () => {
    const pairs = Math.max(removals.length, insertions.length);

    for (let index = 0; index < pairs; index += 1) {
      const left = removals[index];
      const right = insertions[index];

      if (left !== undefined && right !== undefined) {
        leftNumber += 1;
        rightNumber += 1;
        rows.push({
          kind: "changed",
          leftNumber,
          rightNumber,
          left,
          right,
        });
      } else if (left !== undefined) {
        leftNumber += 1;
        rows.push({ kind: "removed", leftNumber, left });
      } else if (right !== undefined) {
        rightNumber += 1;
        rows.push({ kind: "added", rightNumber, right });
      }
    }

    removals = [];
    insertions = [];
  };

  for (const op of ops) {
    if (op.type === "remove") {
      removals.push(op.left);
      continue;
    }

    if (op.type === "insert") {
      insertions.push(op.right);
      continue;
    }

    flush();
    leftNumber += 1;
    rightNumber += 1;
    rows.push({
      kind: "equal",
      leftNumber,
      rightNumber,
      left: op.left,
      right: op.right,
    });
  }

  flush();

  return rows;
}

export function diffStats(rows: DiffRow[]): DiffStats {
  return rows.reduce<DiffStats>(
    (stats, row) => {
      if (row.kind === "added") stats.added += 1;
      if (row.kind === "removed") stats.removed += 1;
      if (row.kind === "changed") stats.changed += 1;
      return stats;
    },
    { added: 0, removed: 0, changed: 0 },
  );
}
