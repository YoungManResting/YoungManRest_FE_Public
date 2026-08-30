"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { HocuspocusProvider } from "@hocuspocus/provider";
import * as Y from "yjs";

import {
  createCollaborationTicket,
  createSourceCodeCollaborationTicket,
  createSourceCodeCommentCollaborationTicket,
} from "@/lib/study/api";

import { ScheduleView } from "./schedule-view";

export type CollaborationUser = {
  userId: number;
  nickname: string;
};

export type CollaborationRoom = {
  document: Y.Doc;
  provider: HocuspocusProvider;
};

type CollaborationTarget =
  | { documentId: number; sourceCodeId?: never; commentSourceCodeId?: never }
  | { documentId?: never; sourceCodeId: number; commentSourceCodeId?: never }
  | { documentId?: never; sourceCodeId?: never; commentSourceCodeId: number };

export function useCollaborationRoom({
  studyGroupId,
  documentId,
  sourceCodeId,
  commentSourceCodeId,
  user,
  onStateless,
}: {
  studyGroupId: number;
  user: CollaborationUser | null;
  onStateless?: (payload: string) => void;
} & CollaborationTarget) {
  const [room, setRoom] = useState<CollaborationRoom | null>(null);
  const onStatelessRef = useRef(onStateless);
  const userId = user?.userId;
  const userNickname = user?.nickname;

  useEffect(() => {
    onStatelessRef.current = onStateless;
  }, [onStateless]);

  useEffect(() => {
    if (!userId || userNickname === undefined) return;
    const document = new Y.Doc();
    let provider: HocuspocusProvider | undefined;
    let mounted = true;

    const createTicket = () =>
      commentSourceCodeId !== undefined
        ? createSourceCodeCommentCollaborationTicket(
            studyGroupId,
            commentSourceCodeId,
          )
        : sourceCodeId !== undefined
          ? createSourceCodeCollaborationTicket(studyGroupId, sourceCodeId)
          : createCollaborationTicket(studyGroupId, documentId!);

    void createTicket()
      .then((ticket) => {
        if (!mounted) return;

        provider = new HocuspocusProvider({
          url: ticket.webSocketUrl,
          name: ticket.documentName,
          document,
          token: async () => (await createTicket()).token,
          onStateless: ({ payload }) => onStatelessRef.current?.(payload),
        });
        provider.awareness?.setLocalStateField("user", {
          id: userId,
          name: userNickname,
          color: colorFor(userId),
        });
        setRoom({ document, provider });
      })
      .catch(() => undefined);

    return () => {
      mounted = false;
      provider?.destroy();
      document.destroy();
    };
  }, [
    commentSourceCodeId,
    documentId,
    sourceCodeId,
    studyGroupId,
    userId,
    userNickname,
  ]);

  return { room };
}

export function CollaborativeSchedule({
  studyGroupId,
  documentId,
  initialValue,
  studyGroupName,
  user,
  onChange,
  onSourceCodesSynced,
  initialCurrentWeekStart,
}: {
  studyGroupId: number;
  documentId: number;
  initialValue: string;
  studyGroupName: string;
  user: CollaborationUser;
  onChange: (next: string) => void;
  onSourceCodesSynced: () => void;
  initialCurrentWeekStart: string;
}) {
  const { room } = useCollaborationRoom({
    studyGroupId,
    documentId,
    user,
    onStateless: (payload) => {
      try {
        if (JSON.parse(payload).type === "source-codes-synced") {
          onSourceCodesSynced();
        }
      } catch {
        // 다른 협업 메시지는 일정 화면에서 무시한다.
      }
    },
  });
  const [value, setValue] = useState(initialValue);
  const sharedText = useMemo(() => room?.document.getText("content"), [room]);

  useEffect(() => {
    if (!room || !sharedText) return;

    const syncValue = () => {
      const next = sharedText.toString();
      setValue(next);
      onChange(next);
    };
    sharedText.observe(syncValue);
    if (room.provider.isSynced) syncValue();
    else room.provider.on("synced", syncValue);

    return () => {
      sharedText.unobserve(syncValue);
      room.provider.off("synced", syncValue);
    };
  }, [onChange, room, sharedText]);

  const update = (next: string) => {
    if (!sharedText) return;
    replaceSharedText(sharedText, next);
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1">
      <ScheduleView
        studyGroupId={studyGroupId}
        value={value}
        onChange={update}
        studyGroupName={studyGroupName}
        initialCurrentWeekStart={initialCurrentWeekStart}
      />
    </div>
  );
}

export function replaceSharedText(sharedText: Y.Text, next: string) {
  const current = sharedText.toString();
  if (current === next) return;

  let start = 0;
  while (
    start < current.length &&
    start < next.length &&
    current[start] === next[start]
  ) {
    start += 1;
  }

  let currentEnd = current.length;
  let nextEnd = next.length;
  while (
    currentEnd > start &&
    nextEnd > start &&
    current[currentEnd - 1] === next[nextEnd - 1]
  ) {
    currentEnd -= 1;
    nextEnd -= 1;
  }

  sharedText.doc?.transact(() => {
    if (currentEnd > start) sharedText.delete(start, currentEnd - start);
    if (nextEnd > start) sharedText.insert(start, next.slice(start, nextEnd));
  });
}

function colorFor(userId: number) {
  const colors = ["#5B8CFF", "#2FB344", "#F59F00", "#E64980", "#7950F2"];
  return colors[userId % colors.length];
}
