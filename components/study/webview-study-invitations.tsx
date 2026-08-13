"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { respondToStudyGroupInvitation } from "@/lib/api";
import type { StudyGroupInvitation } from "@/lib/study-group-api";

export function WebviewStudyInvitations({
  invitations,
}: {
  invitations: StudyGroupInvitation[];
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [respondingId, setRespondingId] = useState<number | null>(null);

  const respondToInvitation = async (
    invitationId: number,
    response: "accept" | "reject",
  ) => {
    setRespondingId(invitationId);
    setError("");

    try {
      await respondToStudyGroupInvitation(invitationId, response);
      router.refresh();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "초대에 응답하지 못했습니다.",
      );
      setRespondingId(null);
    }
  };

  if (invitations.length === 0) {
    return (
      <p className="px-5 py-5 text-[14px] font-medium tracking-[-0.01em] text-[#6b7684]">
        받은 스터디 초대가 없어요.
      </p>
    );
  }

  return (
    <div>
      <ul>
        {invitations.map((invitation) => (
          <li
            key={invitation.invitationId}
            className="flex min-h-16 items-center gap-3 px-5 py-3"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-[16px] font-semibold tracking-[-0.02em] text-[#333d4b]">
                {invitation.studyGroupName}
              </p>
              <p className="mt-0.5 truncate text-[13px] font-medium tracking-[-0.01em] text-[#6b7684]">
                {invitation.nickname}님의 초대
              </p>
            </div>
            <div
              role="group"
              aria-label={`${invitation.studyGroupName} 초대 응답`}
              className="flex shrink-0 items-center gap-2"
            >
              <button
                type="button"
                onClick={() => respondToInvitation(invitation.invitationId, "reject")}
                disabled={respondingId === invitation.invitationId}
                className="h-9 rounded-full bg-white px-3 text-[13px] font-semibold text-[#6b7684] transition-colors hover:bg-[#f2f4f6] disabled:cursor-not-allowed disabled:opacity-60"
              >
                거절
              </button>
              <button
                type="button"
                onClick={() => respondToInvitation(invitation.invitationId, "accept")}
                disabled={respondingId === invitation.invitationId}
                className="h-9 rounded-full bg-accent px-3 text-[13px] font-semibold text-white transition-colors hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-60"
              >
                수락
              </button>
            </div>
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="px-5 pb-3 text-[13px] font-medium text-[#ff3b30]">
          {error}
        </p>
      )}
    </div>
  );
}
