"use client";

import { useEffect, useRef } from "react";
import {
  Editor,
  editorViewOptionsCtx,
  rootCtx,
} from "@milkdown/kit/core";
import { clipboard } from "@milkdown/kit/plugin/clipboard";
import { listener, listenerCtx } from "@milkdown/kit/plugin/listener";
import { trailing } from "@milkdown/kit/plugin/trailing";
import { commonmark } from "@milkdown/kit/preset/commonmark";
import { gfm } from "@milkdown/kit/preset/gfm";
import { Milkdown, MilkdownProvider, useEditor, useInstance } from "@milkdown/react";
import { collab, collabServiceCtx } from "@milkdown/plugin-collab";

import { configureMarkdownFormat } from "./markdown-format";
import {
  ConnectionStatus,
  type CollaborationRoom,
  type CollaborationUser,
  useCollaborationRoom,
} from "./collaboration";

import "@milkdown/kit/prose/view/style/prosemirror.css";
import "@milkdown/kit/prose/tables/style/tables.css";
import "@milkdown/kit/prose/gapcursor/style/gapcursor.css";
import "./milkdown.css";

function CollaborationBinding({
  room,
}: {
  room: CollaborationRoom;
}) {
  const [loading, getEditor] = useInstance();

  useEffect(() => {
    if (loading) return;
    const editor = getEditor();
    editor.action((ctx) => {
      ctx.get(collabServiceCtx)
        .bindDoc(room.document)
        .setAwareness(room.provider.awareness!)
        .connect();
    });

    return () => {
      editor.action((ctx) => ctx.get(collabServiceCtx).disconnect());
    };
  }, [getEditor, loading, room]);

  return null;
}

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

  useEditor(
    (root) =>
      Editor.make()
        .config((ctx) => {
          ctx.set(rootCtx, root);
          configureMarkdownFormat(ctx);
          ctx.update(editorViewOptionsCtx, (prev) => ({
            ...prev,
            attributes: { class: "md-doc", "aria-label": label },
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
        .use(collab),
    [label, room],
  );

  return (
    <>
      <CollaborationBinding room={room} />
      <Milkdown />
    </>
  );
}

export function CollaborativeMarkdownEditor({
  studyGroupId,
  documentId,
  fileName,
  user,
  onChange,
}: {
  studyGroupId: number;
  documentId: number;
  fileName: string;
  user: CollaborationUser;
  onChange: (next: string) => void;
}) {
  const { room, status } = useCollaborationRoom({ studyGroupId, documentId, user });

  return (
    <div className="thin-scroll relative min-h-0 min-w-0 flex-1 overflow-auto bg-code-bg">
      <ConnectionStatus status={status} />
      <div className="mx-auto w-full max-w-[880px] px-5 py-8 sm:px-12 sm:py-12">
        {room ? (
          <MilkdownProvider>
            <CollaborativeMilkdownEditor
              label={`${fileName} 편집기`}
              room={room}
              onChange={onChange}
            />
          </MilkdownProvider>
        ) : null}
      </div>
    </div>
  );
}
