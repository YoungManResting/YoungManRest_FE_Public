"use client";

import { useEffect, useMemo, useState } from "react";
import { HocuspocusProvider } from "@hocuspocus/provider";
import * as Y from "yjs";

import {
  createCollaborationTicket,
  createSourceCodeCollaborationTicket,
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

type SaveStatus = "saving" | "saved";

type CollaborationTarget =
  | { documentId: number; sourceCodeId?: never }
  | { documentId?: never; sourceCodeId: number };

export function useCollaborationRoom({
  studyGroupId,
  documentId,
  sourceCodeId,
  user,
}: {
  studyGroupId: number;
  user: CollaborationUser;
} & CollaborationTarget) {
  const [room, setRoom] = useState<CollaborationRoom | null>(null);
  const [status, setStatus] = useState<SaveStatus | null>("saving");

  useEffect(() => {
    const document = new Y.Doc();
    let provider: HocuspocusProvider | undefined;
    let mounted = true;

    const createTicket = () =>
      sourceCodeId !== undefined
        ? createSourceCodeCollaborationTicket(studyGroupId, sourceCodeId)
        : createCollaborationTicket(studyGroupId, documentId);

    void createTicket()
      .then((ticket) => {
        if (!mounted) return;

        provider = new HocuspocusProvider({
          url: ticket.webSocketUrl,
          name: ticket.documentName,
          document,
          token: async () => (await createTicket()).token,
          onStatus: ({ status: nextStatus }) => {
            if (mounted) {
              setStatus(nextStatus === "connected" ? "saved" : "saving");
            }
          },
          onAuthenticationFailed: () => {
            if (mounted) setStatus(null);
          },
        });
        provider.awareness?.setLocalStateField("user", {
          id: user.userId,
          name: user.nickname,
          color: colorFor(user.userId),
        });
        setRoom({ document, provider });
      })
      .catch(() => {
        if (mounted) setStatus(null);
      });

    return () => {
      mounted = false;
      provider?.destroy();
      document.destroy();
    };
  }, [documentId, sourceCodeId, studyGroupId, user.nickname, user.userId]);

  return { room, status };
}

export function CollaborativeSchedule({
  studyGroupId,
  documentId,
  initialValue,
  studyGroupName,
  user,
  onChange,
}: {
  studyGroupId: number;
  documentId: number;
  initialValue: string;
  studyGroupName: string;
  user: CollaborationUser;
  onChange: (next: string) => void;
}) {
  const { room, status } = useCollaborationRoom({ studyGroupId, documentId, user });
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
    <div className="relative flex min-h-0 min-w-0 flex-1">
      <ConnectionStatus status={status} />
      <ScheduleView
        studyGroupId={studyGroupId}
        value={value}
        onChange={update}
        studyGroupName={studyGroupName}
      />
    </div>
  );
}

export function ConnectionStatus({
  status,
  readOnly = false,
}: {
  status: SaveStatus | null;
  readOnly?: boolean;
}) {
  if (readOnly || status === null) return null;

  return (
    <span className="absolute bottom-3 right-4 z-10 rounded bg-code-raised px-2 py-1 text-[10px] text-code-faint">
      {status === "saving" ? "저장 중" : "저장 됨"}
    </span>
  );
}

export function replaceSharedText(sharedText: Y.Text, next: string) {
  const current = sharedText.toString();
  if (current === next) return;

  let start = 0;
  while (start < current.length && start < next.length && current[start] === next[start]) {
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
