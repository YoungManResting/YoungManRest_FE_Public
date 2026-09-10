"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Clock3, UserPlus } from "lucide-react";

import { reviewStudyGroupJoinRequest } from "@/lib/study/study-group-join-request-api";
import type { StudyGroupJoinRequest } from "@/lib/study/types";

function formatRequestedAt(requestedAt: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(requestedAt));
}

export function StudyGroupJoinRequestManagement({
  joinRequests,
}: {
  joinRequests: StudyGroupJoinRequest[];
}) {
  const router = useRouter();
  const [reviewingId, setReviewingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const review = async (joinRequestId: number, decision: "approve" | "reject") => {
    setReviewingId(joinRequestId);
    setError("");
    try {
      await reviewStudyGroupJoinRequest(joinRequestId, decision);
      router.refresh();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "가입 요청을 처리하지 못했습니다.");
    } finally {
      setReviewingId(null);
    }
  };

  return (
    <section aria-labelledby="join-requests-heading">
      <div className="flex items-center justify-between">
        <h2 id="join-requests-heading" className="text-[16px] font-semibold text-code-fg">가입 요청</h2>
        <span className="rounded-full bg-code-hover px-2 py-0.5 text-[11px] text-code-dim">{joinRequests.length}명</span>
      </div>
      {joinRequests.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {joinRequests.map((joinRequest) => (
            <li key={joinRequest.joinRequestId} className="flex items-center gap-3 rounded-lg border border-code-border bg-code-panel px-4 py-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent"><UserPlus aria-hidden="true" className="size-4" /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-code-fg">{joinRequest.applicantNickname}</p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-code-faint"><Clock3 aria-hidden="true" className="size-3" />{formatRequestedAt(joinRequest.requestedAt)} 가입 요청</p>
              </div>
              <div role="group" aria-label={`${joinRequest.applicantNickname} 가입 요청 처리`} className="flex shrink-0 gap-1">
                <button type="button" onClick={() => review(joinRequest.joinRequestId, "reject")} disabled={reviewingId === joinRequest.joinRequestId} className="rounded-md px-2 py-1.5 text-[11px] text-code-faint hover:bg-code-hover hover:text-code-fg disabled:opacity-60">거절</button>
                <button type="button" onClick={() => review(joinRequest.joinRequestId, "approve")} disabled={reviewingId === joinRequest.joinRequestId} className="rounded-md bg-accent px-2 py-1.5 text-[11px] text-white hover:bg-accent-soft disabled:opacity-60">승인</button>
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="mt-3 rounded-lg border border-dashed border-code-border px-4 py-6 text-center text-[12px] text-code-faint">대기 중인 가입 요청이 없습니다.</p>}
      {error && <p role="alert" className="mt-2 text-[12px] text-red-400">{error}</p>}
    </section>
  );
}
