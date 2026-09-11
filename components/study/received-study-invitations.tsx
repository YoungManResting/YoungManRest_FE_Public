"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { respondToStudyGroupInvitation } from "@/lib/study/study-group-invitation-api";
import type { StudyGroupInvitation } from "@/lib/study/types";
import { StudyRequestActionsMenu } from "./study-request-actions-menu";

export function ReceivedStudyInvitations({ invitations }: { invitations: StudyGroupInvitation[] }) {
  const router = useRouter();
  const [respondingId, setRespondingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const respond = async (invitationId: number, response: "accept" | "reject") => {
    setRespondingId(invitationId);
    setError("");
    try {
      await respondToStudyGroupInvitation(invitationId, response);
      router.refresh();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "초대에 응답하지 못했습니다.");
      setRespondingId(null);
    }
  };

  if (invitations.length === 0) return null;

  return (
    <section className="mt-3 border-t border-code-border pt-2" aria-label="받은 스터디 초대">
      <h3 className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-code-faint">받은 초대</h3>
      <ul>
        {invitations.map((invitation) => (
          <li key={invitation.invitationId} className="flex min-w-0 items-center gap-2 py-[5px] pl-3 pr-2 text-[12.5px] text-code-dim">
            <span className="min-w-0 flex-1 truncate">{invitation.studyGroupName}</span>
            <StudyRequestActionsMenu
              label={invitation.studyGroupName}
              disabled={respondingId === invitation.invitationId}
              actions={[
                { label: "수락", onSelect: () => respond(invitation.invitationId, "accept") },
                { label: "거절", onSelect: () => respond(invitation.invitationId, "reject"), tone: "danger" },
              ]}
            />
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="px-3 pt-1 text-[10.5px] text-red-400">{error}</p>}
    </section>
  );
}
