import { remarkStringifyOptionsCtx } from "@milkdown/kit/core";
import type { Ctx } from "@milkdown/kit/ctx";
import { remarkGFMPlugin } from "@milkdown/kit/preset/gfm";

type MdastNode = { type: string; children?: unknown[] };

/** 블록 하나(대개 문단 하나)만 들어 있는 목록 항목인가. */
function isSingleBlockItem(node: MdastNode) {
  return node.type === "listItem" && (node.children?.length ?? 0) <= 1;
}

/**
 * Milkdown 이 문서를 마크다운으로 되돌릴 때 쓰는 형식.
 *
 * remark 기본값을 그대로 쓰면 `-` 불릿이 `*` 로, `---` 구분선이 `***` 로 바뀌고
 * 목록 항목 사이에 빈 줄이 끼어든다. 그러면 파일을 처음 건드리는 순간 내용과
 * 무관한 변경이 Git DIFF 를 가득 채우므로, 저장소에 이미 들어 있는 형식과 같은
 * 결과가 나오도록 맞춘다.
 */
export function configureMarkdownFormat(ctx: Ctx) {
  ctx.update(remarkStringifyOptionsCtx, (prev) => ({
    ...prev,
    bullet: "-" as const,
    rule: "-" as const,
    join: [
      ...(prev.join ?? []),
      // 한 덩어리로 된 목록 항목 사이에는 빈 줄을 넣지 않는다.
      // (여러 블록을 품은 항목은 빈 줄이 있어야 다시 읽을 때 구조가 유지된다.)
      (left, right, parent) => {
        if (parent.type !== "list") return undefined;
        return isSingleBlockItem(left) && isSingleBlockItem(right)
          ? 0
          : undefined;
      },
    ],
  }));

  // 표 셀을 폭에 맞춰 채우지 않는다 — 한 칸만 고쳐도 표 전체가 밀리는 것을 막는다.
  ctx.set(remarkGFMPlugin.options.key, { tablePipeAlign: false });
}
