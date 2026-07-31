"use client";

import { useState } from "react";

type StudyInvitation = {
  id: number;
  name: string;
};

const INITIAL_STUDY_INVITATIONS: StudyInvitation[] = [
  { id: 1, name: "백엔드 면접 대비 스터디" },
  { id: 2, name: "매일 한 문제 알고리즘 챌린지 스터디" },
];

export function ReceivedStudyInvitations() {
  const [invitations, setInvitations] = useState(INITIAL_STUDY_INVITATIONS);

  const respondToInvitation = (id: number) => {
    setInvitations((current) =>
      current.filter((invitation) => invitation.id !== id),
    );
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
            key={invitation.id}
            className="flex min-w-0 items-center gap-2 py-[5px] pl-3 pr-2 text-[12.5px] text-code-dim"
          >
            <span className="min-w-0 flex-1 truncate">{invitation.name}</span>
            <div
              role="group"
              aria-label={`${invitation.name} 초대 응답`}
              className="flex shrink-0 items-center gap-1"
            >
              <button
                type="button"
                onClick={() => respondToInvitation(invitation.id)}
                className="rounded px-1.5 py-1 text-[10.5px] font-medium text-code-faint transition-colors hover:bg-code-hover hover:text-code-fg"
              >
                거절
              </button>
              <button
                type="button"
                onClick={() => respondToInvitation(invitation.id)}
                className="rounded bg-accent px-1.5 py-1 text-[10.5px] font-medium text-white transition-colors hover:bg-accent-soft"
              >
                수락
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
