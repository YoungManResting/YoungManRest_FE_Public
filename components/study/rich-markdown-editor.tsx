"use client";

import { useEffect, useRef, useState } from "react";
import {
  defaultValueCtx,
  Editor,
  editorViewOptionsCtx,
  rootCtx,
} from "@milkdown/kit/core";
import { clipboard } from "@milkdown/kit/plugin/clipboard";
import { listener, listenerCtx } from "@milkdown/kit/plugin/listener";
import { trailing } from "@milkdown/kit/plugin/trailing";
import { commonmark } from "@milkdown/kit/preset/commonmark";
import { gfm } from "@milkdown/kit/preset/gfm";
import { Milkdown, MilkdownProvider, useEditor } from "@milkdown/react";
import { collab, collabServiceCtx } from "@milkdown/plugin-collab";

import { configureMarkdownFormat } from "@/lib/study/markdown-format";
import {
  type CollaborationRoom,
  type CollaborationUser,
  useCollaborationRoom,
} from "./collaboration";
import { StudyContentHeader } from "./study-content-header";

import "@milkdown/kit/prose/view/style/prosemirror.css";
import "@milkdown/kit/prose/tables/style/tables.css";
import "@milkdown/kit/prose/gapcursor/style/gapcursor.css";
import styles from "./milkdown.module.css";

function CollaborativeMilkdownEditor({
  label,
  room,
  onChange,
}: {
  label: string;
  room: CollaborationRoom;
  onChange: (next: string) => void;
}) {
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const { get, loading } = useEditor(
    (root) => {
      const editor = Editor.make()
        .config((ctx) => {
          ctx.set(rootCtx, root);
          configureMarkdownFormat(ctx);
          ctx.update(editorViewOptionsCtx, (prev) => ({
            ...prev,
            attributes: {
              class: styles.document,
              "aria-label": label,
              "data-markdown-document": "",
            },
          }));
          ctx.get(listenerCtx).markdownUpdated((_, markdown, previous) => {
            if (markdown !== previous) onChangeRef.current(markdown);
          });
        })
        .use(commonmark)
        .use(gfm)
        .use(clipboard)
        .use(trailing)
        .use(listener)
        .use(collab);

      return editor;
    },
    [label],
  );

  useEffect(() => {
    if (loading) return;

    const editor = get();
    if (!editor) return;

    const awareness = room.provider.awareness;
    editor.action((ctx) => {
      const service = ctx.get(collabServiceCtx).bindDoc(room.document);
      if (awareness) service.setAwareness(awareness);
      service.connect();
    });
  }, [get, loading, room]);

  return <Milkdown />;
}

function MarkdownSnapshot({ label, value }: { label: string; value: string }) {
  useEditor(
    (root) =>
      Editor.make()
        .config((ctx) => {
          ctx.set(rootCtx, root);
          ctx.set(defaultValueCtx, value);
          configureMarkdownFormat(ctx);
          ctx.update(editorViewOptionsCtx, (prev) => ({
            ...prev,
            editable: () => false,
            attributes: {
              class: styles.document,
              "aria-label": label,
              "data-markdown-document": "",
            },
          }));
        })
        .use(commonmark)
        .use(gfm)
        .use(clipboard)
        .use(trailing),
    [label, value],
  );

  return <Milkdown />;
}

export function CollaborativeMarkdownEditor({
  studyGroupId,
  documentId,
  fileName,
  initialValue,
  user,
  onChange,
}: {
  studyGroupId: number;
  documentId: number;
  fileName: string;
  initialValue: string;
  user: CollaborationUser;
  onChange: (next: string) => void;
}) {
  const { room } = useCollaborationRoom({ studyGroupId, documentId, user });
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    if (!room) return;

    const markSynced = () => setSynced(true);
    if (room.provider.isSynced) queueMicrotask(markSynced);
    room.provider.on("synced", markSynced);

    return () => {
      room.provider.off("synced", markSynced);
    };
  }, [room]);

  return (
    <div className="thin-scroll min-h-0 min-w-0 flex-1 overflow-auto bg-code-bg">
      <div className="mx-auto w-full max-w-[880px] px-5 py-8 sm:px-12 sm:py-12">
        <StudyContentHeader title="README.md" />
        {room && synced ? (
          <MilkdownProvider key="collab">
            <CollaborativeMilkdownEditor
              label={`${fileName} 편집기`}
              room={room}
              onChange={onChange}
            />
          </MilkdownProvider>
        ) : (
          <MilkdownProvider key="snapshot">
            <MarkdownSnapshot
              label={`${fileName} 읽기 전용 미리보기`}
              value={initialValue}
            />
          </MilkdownProvider>
        )}
      </div>
    </div>
  );
}
