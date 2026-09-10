"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { cancelStudyGroupJoinRequest } from "@/lib/study/study-group-join-request-api";
import type { StudyGroupJoinRequest } from "@/lib/study/types";

export function MyStudyGroupJoinRequests({ joinRequests }: { joinRequests: StudyGroupJoinRequest[] }) {
  const router = useRouter();
  const [cancelingId, setCancelingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const cancel = async (joinRequestId: number) => {
    setCancelingId(joinRequestId);
    setError("");
    try {
      await cancelStudyGroupJoinRequest(joinRequestId);
      router.refresh();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "가입 신청을 취소하지 못했습니다.");
      setCancelingId(null);
    }
  };

  if (joinRequests.length === 0) return null;

  return (
    <section className="mt-3 border-t border-code-border pt-2" aria-label="내 가입 신청">
      <h3 className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-code-faint">내 가입 신청</h3>
      <ul>
        {joinRequests.map((joinRequest) => (
          <li key={joinRequest.joinRequestId} className="flex min-w-0 items-center gap-2 py-[5px] pl-3 pr-2 text-[12.5px] text-code-dim">
            <span className="min-w-0 flex-1 truncate">{joinRequest.studyGroupName}</span>
            <span className="shrink-0 text-[10.5px] text-[#d7ba7d]">승인 대기</span>
            <button type="button" onClick={() => cancel(joinRequest.joinRequestId)} disabled={cancelingId === joinRequest.joinRequestId} className="rounded px-1.5 py-1 text-[10.5px] text-code-faint hover:bg-code-hover hover:text-code-fg disabled:opacity-60">취소</button>
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="px-3 pt-1 text-[10.5px] text-red-400">{error}</p>}
    </section>
  );
}
