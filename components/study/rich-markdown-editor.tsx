"use client";

import { useEffect, useRef } from "react";
import {
  Editor,
  defaultValueCtx,
  editorViewOptionsCtx,
  rootCtx,
} from "@milkdown/kit/core";
import { clipboard } from "@milkdown/kit/plugin/clipboard";
import { history } from "@milkdown/kit/plugin/history";
import { listener, listenerCtx } from "@milkdown/kit/plugin/listener";
import { trailing } from "@milkdown/kit/plugin/trailing";
import { commonmark } from "@milkdown/kit/preset/commonmark";
import { gfm } from "@milkdown/kit/preset/gfm";
import { replaceAll } from "@milkdown/kit/utils";
import { Milkdown, MilkdownProvider, useEditor } from "@milkdown/react";

import { configureMarkdownFormat } from "./markdown-format";
import { toggleTaskOnClick } from "./task-checkbox";

import "@milkdown/kit/prose/view/style/prosemirror.css";
import "@milkdown/kit/prose/tables/style/tables.css";
import "@milkdown/kit/prose/gapcursor/style/gapcursor.css";
import "./milkdown.css";

function MilkdownEditor({
  value,
  label,
  onChange,
}: {
  value: string;
  label: string;
  onChange: (next: string) => void;
}) {
  /** 편집기를 다시 만들지 않고 최신 콜백을 쓰기 위한 참조. */
  const onChangeRef = useRef(onChange);
  /** 편집기가 마지막으로 들고 있는 마크다운. 외부 변경만 되돌려 넣는다. */
  const currentRef = useRef(value);
  const initialRef = useRef(value);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const { get } = useEditor((root) =>
    Editor.make()
      .config((ctx) => {
        ctx.set(rootCtx, root);
        ctx.set(defaultValueCtx, initialRef.current);
        configureMarkdownFormat(ctx);
        ctx.update(editorViewOptionsCtx, (prev) => ({
          ...prev,
          attributes: { class: "md-doc", "aria-label": label },
          handleDOMEvents: {
            mousedown: (view, event) =>
              toggleTaskOnClick(view, event as MouseEvent),
          },
        }));
        ctx.get(listenerCtx).markdownUpdated((_, markdown, previous) => {
          if (markdown === previous) return;
          currentRef.current = markdown;
          onChangeRef.current(markdown);
        });
      })
      .use(commonmark)
      .use(gfm)
      .use(history)
      .use(clipboard)
      .use(trailing)
      .use(listener),
  );

  // Git 에서 불러오기처럼 외부에서 내용이 바뀐 경우에만 문서를 교체한다.
  useEffect(() => {
    if (value === currentRef.current) return;

    const editor = get();
    if (!editor) return;

    currentRef.current = value;
    editor.action(replaceAll(value));
  }, [value, get]);

  return <Milkdown />;
}

/**
 * 마크다운을 쓰는 즉시 서식이 적용되는 편집기(Typora · Notion 방식).
 * 편집/분할/미리보기 같은 모드가 없고 화면 하나에서 바로 작성한다.
 *
 * 파일을 바꿀 때는 부모에서 `key` 를 파일 id 로 주어 새로 마운트한다.
 */
export function RichMarkdownEditor({
  value,
  fileName,
  onChange,
}: {
  value: string;
  fileName: string;
  onChange: (next: string) => void;
}) {
  return (
    <div className="thin-scroll min-h-0 min-w-0 flex-1 overflow-auto bg-code-bg">
      <div className="mx-auto w-full max-w-[880px] px-5 py-8 sm:px-12 sm:py-12">
        <MilkdownProvider>
          <MilkdownEditor
            value={value}
            label={`${fileName} 편집기`}
            onChange={onChange}
          />
        </MilkdownProvider>
      </div>
    </div>
  );
}
