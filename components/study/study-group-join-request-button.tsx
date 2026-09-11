"use client";

import { useState } from "react";

import { submitStudyGroupJoinRequest } from "@/lib/study/study-group-join-request-api";
import { useStudyJoinRequests } from "./study-join-request-provider";

export function StudyGroupJoinRequestButton({ studyGroupId, studyGroupName }: {
  studyGroupId: number;
  studyGroupName: string;
}) {
  const { addJoinRequest, hasPendingJoinRequest } = useStudyJoinRequests();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const isRequestPending = hasPendingJoinRequest(studyGroupId);

  const submitJoinRequest = async () => {
    setIsSubmitting(true);
    setError("");
    try {
      const joinRequest = await submitStudyGroupJoinRequest(studyGroupId);
      addJoinRequest(joinRequest);
      setIsSubmitting(false);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "가입 신청을 보내지 못했습니다.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative shrink-0">
      <button type="button" onClick={submitJoinRequest} disabled={isSubmitting || isRequestPending} aria-label={`${studyGroupName} 가입 신청`} className="inline-flex min-h-9 items-center justify-center rounded-full border border-accent bg-accent px-5 text-[12px] font-semibold text-white transition-colors hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-60">
        {isSubmitting ? "신청 중" : isRequestPending ? "승인 대기 중" : "가입"}
      </button>
      {error && <p role="alert" className="absolute right-0 top-full z-10 mt-1 w-52 rounded-md border border-red-400/30 bg-code-panel px-2 py-1.5 text-[11px] font-normal text-red-400 shadow-md">{error}</p>}
    </div>
  );
}
