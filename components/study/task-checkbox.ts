import type { EditorView } from "@milkdown/kit/prose/view";

/** CSS `::before` 로 그린 체크박스의 클릭 판정 폭(px). */
const CHECKBOX_HIT_WIDTH = 18;

/**
 * 체크리스트의 네모를 클릭하면 `- [ ]` ↔ `- [x]` 를 토글한다.
 *
 * 체크박스는 `li::before` 로 그려서 실제 DOM 요소가 없으므로, 항목 왼쪽 여백을
 * 눌렀는지로 판정한다. 처리했으면 `true` 를 돌려주어 ProseMirror 의 기본
 * 커서 이동을 막는다.
 */
export function toggleTaskOnClick(view: EditorView, event: MouseEvent) {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return false;

  const item = target.closest('li[data-item-type="task"]');
  if (!(item instanceof HTMLElement)) return false;

  const rect = item.getBoundingClientRect();
  if (event.clientX - rect.left > CHECKBOX_HIT_WIDTH) return false;

  const inside = view.posAtDOM(item, 0);
  if (inside < 0) return false;

  const $inside = view.state.doc.resolve(inside);

  for (let depth = $inside.depth; depth > 0; depth -= 1) {
    const node = $inside.node(depth);
    if (node.type.name !== "list_item") continue;

    event.preventDefault();
    view.dispatch(
      view.state.tr.setNodeMarkup($inside.before(depth), undefined, {
        ...node.attrs,
        checked: !node.attrs.checked,
      }),
    );
    return true;
  }

  return false;
}
