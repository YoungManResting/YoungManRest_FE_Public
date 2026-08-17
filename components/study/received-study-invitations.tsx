"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { respondToStudyGroupInvitation } from "@/lib/study/api";
import type { StudyGroupInvitation } from "@/lib/study/types";

export function ReceivedStudyInvitations({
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

  if (invitations.length === 0) return null;

  return (
    <section className="mt-3 border-t border-code-border pt-2" aria-label="초대받은 스터디">
      <h3 className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-code-faint">
        초대받은 스터디
      </h3>
      <ul>
        {invitations.map((invitation) => (
          <li
            key={invitation.invitationId}
            className="flex min-w-0 items-center gap-2 py-[5px] pl-3 pr-2 text-[12.5px] text-code-dim"
          >
            <span className="min-w-0 flex-1 truncate">{invitation.studyGroupName}</span>
            <div
              role="group"
              aria-label={`${invitation.studyGroupName} 초대 응답`}
              className="flex shrink-0 items-center gap-1"
            >
              <button
                type="button"
                onClick={() => respondToInvitation(invitation.invitationId, "reject")}
                disabled={respondingId === invitation.invitationId}
                className="rounded px-1.5 py-1 text-[10.5px] font-medium text-code-faint transition-colors hover:bg-code-hover hover:text-code-fg"
              >
                거절
              </button>
              <button
                type="button"
                onClick={() => respondToInvitation(invitation.invitationId, "accept")}
                disabled={respondingId === invitation.invitationId}
                className="rounded bg-accent px-1.5 py-1 text-[10.5px] font-medium text-white transition-colors hover:bg-accent-soft"
              >
                수락
              </button>
            </div>
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="px-3 pt-1 text-[10.5px] text-red-400">
          {error}
        </p>
      )}
    </section>
  );
}
