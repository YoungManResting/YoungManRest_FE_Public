"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Clock3, Send, UserPlus } from "lucide-react";

import { sendStudyGroupInvitation } from "@/lib/study/study-group-invitation-api";
import type { StudyGroupInvitation } from "@/lib/study/types";

function formatSentAt(sentAt: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(sentAt));
}

export function StudyGroupInvitationManagement({
  studyGroupId,
  invitations,
}: {
  studyGroupId: number;
  invitations: StudyGroupInvitation[];
}) {
  const router = useRouter();
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sendInvitation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedNickname = nickname.trim();
    if (!trimmedNickname) {
      setError("초대할 사용자의 닉네임을 입력해 주세요.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      await sendStudyGroupInvitation(studyGroupId, trimmedNickname);
      setNickname("");
      router.refresh();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "초대를 보내지 못했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <section aria-labelledby="invite-heading">
        <h2 id="invite-heading" className="text-[16px] font-semibold text-code-fg">멤버 초대</h2>
        <p className="mt-1 text-[13px] text-code-faint">닉네임으로 스터디 멤버를 초대할 수 있습니다.</p>
        <form onSubmit={sendInvitation} className="mt-4 flex max-w-lg gap-2">
          <label htmlFor="invite-nickname" className="sr-only">초대할 사용자 닉네임</label>
          <input
            id="invite-nickname"
            value={nickname}
            onChange={(event) => {
              setNickname(event.target.value);
              if (error) setError("");
            }}
            placeholder="닉네임을 입력하세요"
            autoComplete="off"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "invite-nickname-error" : undefined}
            className="h-10 min-w-0 flex-1 rounded-md border border-code-border bg-code-panel px-3 text-[13px] text-code-fg outline-none transition-colors placeholder:text-code-line focus:border-accent"
          />
          <button type="submit" disabled={isSubmitting} className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-md bg-accent px-4 text-[12.5px] font-semibold text-white hover:bg-accent-soft disabled:opacity-60">
            <Send aria-hidden="true" className="size-3.5" />
            {isSubmitting ? "보내는 중" : "초대 보내기"}
          </button>
        </form>
        {error && <p id="invite-nickname-error" role="alert" className="mt-2 text-[12px] text-red-400">{error}</p>}
      </section>

      <section aria-labelledby="sent-invitations-heading">
        <div className="flex items-center justify-between">
          <h2 id="sent-invitations-heading" className="text-[16px] font-semibold text-code-fg">보낸 초대</h2>
          <span className="rounded-full bg-code-hover px-2 py-0.5 text-[11px] text-code-dim">{invitations.length}명</span>
        </div>
        {invitations.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {invitations.map((invitation) => (
              <li key={invitation.invitationId} className="flex items-center gap-3 rounded-lg border border-code-border bg-code-panel px-4 py-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent"><UserPlus aria-hidden="true" className="size-4" /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-code-fg">{invitation.invitedUserNickname}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-code-faint"><Clock3 aria-hidden="true" className="size-3" />{formatSentAt(invitation.sentAt)} 초대 보냄</p>
                </div>
                <span className="shrink-0 text-[11px] font-medium text-[#d7ba7d]">응답 대기</span>
              </li>
            ))}
          </ul>
        ) : <p className="mt-3 rounded-lg border border-dashed border-code-border px-4 py-6 text-center text-[12px] text-code-faint">아직 보낸 초대가 없습니다.</p>}
      </section>
    </>
  );
}
