"use client";

import { useState } from "react";

import { cancelStudyGroupJoinRequest } from "@/lib/study/study-group-join-request-api";
import { useStudyJoinRequests } from "./study-join-request-provider";
import { StudyRequestActionsMenu } from "./study-request-actions-menu";

export function MyStudyGroupJoinRequests() {
  const { joinRequests, removeJoinRequest } = useStudyJoinRequests();
  const [cancelingId, setCancelingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const cancel = async (joinRequestId: number) => {
    setCancelingId(joinRequestId);
    setError("");
    try {
      await cancelStudyGroupJoinRequest(joinRequestId);
      removeJoinRequest(joinRequestId);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "가입 신청을 취소하지 못했습니다.");
      setCancelingId(null);
    }
  };

  if (joinRequests.length === 0) return null;

  return (
    <section className="mt-3 border-t border-code-border pt-2" aria-label="내 가입 신청">
      <h3 className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-code-faint">가입 신청</h3>
      <ul>
        {joinRequests.map((joinRequest) => (
          <li key={joinRequest.joinRequestId} className="flex min-w-0 items-center gap-2 py-[5px] pl-3 pr-2 text-[12.5px] text-code-dim">
            <span className="min-w-0 flex-1 truncate">{joinRequest.studyGroupName}</span>
            <StudyRequestActionsMenu
              label={joinRequest.studyGroupName}
              disabled={cancelingId === joinRequest.joinRequestId}
              actions={[
                {
                  label: "취소",
                  onSelect: () => cancel(joinRequest.joinRequestId),
                  tone: "danger",
                },
              ]}
            />
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="px-3 pt-1 text-[10.5px] text-red-400">{error}</p>}
    </section>
  );
}
