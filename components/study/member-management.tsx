"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import {
  deleteStudyGroup,
  leaveStudyGroup,
  transferStudyGroupOwnership,
  updateStudyGroupName,
  updateStudyGroupVisibility,
} from "@/lib/study/api";
import type {
  StudyGroupInvitation,
  StudyGroupJoinRequest,
  StudyGroupMember,
  StudyGroupRole,
} from "@/lib/study/types";
import { StudyContentHeader } from "./study-content-header";
import { StudyGroupInvitationManagement } from "./study-group-invitation-management";
import { StudyGroupJoinRequestManagement } from "./study-group-join-request-management";

export function MemberManagement({
  studyGroupId,
  studyGroupName,
  studyGroupMembers,
  sentInvitations,
  pendingJoinRequests,
  currentUserRole,
  isPrivate,
}: {
  studyGroupId: number;
  studyGroupName: string;
  studyGroupMembers: StudyGroupMember[];
  sentInvitations: StudyGroupInvitation[];
  pendingJoinRequests: StudyGroupJoinRequest[];
  currentUserRole: StudyGroupRole;
  isPrivate: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab =
    searchParams.get("managementTab") === "information"
      ? "information"
      : "members";
  const canManage = currentUserRole === "OWNER" || currentUserRole === "ADMIN";
  const isOwner = currentUserRole === "OWNER";
  const [nextStudyGroupName, setNextStudyGroupName] = useState(studyGroupName);
  const [isSavingStudyGroupName, setIsSavingStudyGroupName] = useState(false);
  const [isPublic, setIsPublic] = useState(!isPrivate);
  const [isSavingVisibility, setIsSavingVisibility] = useState(false);
  const [nextOwnerUserId, setNextOwnerUserId] = useState("");
  const [isTransferringOwnership, setIsTransferringOwnership] = useState(false);
  const [isLeavingStudy, setIsLeavingStudy] = useState(false);
  const [isDeletingStudyGroup, setIsDeletingStudyGroup] = useState(false);
  const [managementError, setManagementError] = useState("");

  const selectTab = (tab: "members" | "information") => {
    const url = new URL(window.location.href);
    url.searchParams.set("managementTab", tab);
    router.push(`${url.pathname}${url.search}`);
  };

  const saveStudyGroupName = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = nextStudyGroupName.trim();

    if (!trimmedName) {
      setManagementError("스터디 이름을 입력해 주세요.");
      return;
    }

    setIsSavingStudyGroupName(true);
    setManagementError("");
    try {
      await updateStudyGroupName(studyGroupId, trimmedName);
      router.refresh();
    } catch (caughtError) {
      setManagementError(
        caughtError instanceof Error
          ? caughtError.message
          : "스터디 이름을 변경하지 못했습니다.",
      );
    } finally {
      setIsSavingStudyGroupName(false);
    }
  };

  const transferOwnership = async () => {
    if (!nextOwnerUserId) {
      setManagementError("새 그룹장을 선택해 주세요.");
      return;
    }

    setIsTransferringOwnership(true);
    setManagementError("");
    try {
      await transferStudyGroupOwnership(studyGroupId, Number(nextOwnerUserId));
      router.refresh();
    } catch (caughtError) {
      setManagementError(
        caughtError instanceof Error
          ? caughtError.message
          : "그룹장 권한을 위임하지 못했습니다.",
      );
    } finally {
      setIsTransferringOwnership(false);
    }
  };

  const updateVisibility = async (nextIsPublic: boolean) => {
    setIsSavingVisibility(true);
    setManagementError("");
    try {
      await updateStudyGroupVisibility(studyGroupId, !nextIsPublic);
      setIsPublic(nextIsPublic);
      router.refresh();
    } catch (caughtError) {
      setManagementError(
        caughtError instanceof Error
          ? caughtError.message
          : "스터디 공개 설정을 변경하지 못했습니다.",
      );
    } finally {
      setIsSavingVisibility(false);
    }
  };

  const leaveStudy = async () => {
    if (!window.confirm("스터디에서 탈퇴하시겠어요?")) return;

    setIsLeavingStudy(true);
    setManagementError("");
    try {
      await leaveStudyGroup(studyGroupId);
      router.push("/study");
    } catch (caughtError) {
      setManagementError(
        caughtError instanceof Error
          ? caughtError.message
          : "스터디에서 탈퇴하지 못했습니다.",
      );
    } finally {
      setIsLeavingStudy(false);
    }
  };

  const deleteCurrentStudyGroup = async () => {
    if (!window.confirm("스터디 그룹을 삭제하시겠어요? 모든 멤버가 스터디에서 탈퇴됩니다.")) {
      return;
    }

    setIsDeletingStudyGroup(true);
    setManagementError("");
    try {
      await deleteStudyGroup(studyGroupId);
      router.push("/study");
    } catch (caughtError) {
      setManagementError(
        caughtError instanceof Error
          ? caughtError.message
          : "스터디 그룹을 삭제하지 못했습니다.",
      );
    } finally {
      setIsDeletingStudyGroup(false);
    }
  };

  return (
    <main className="thin-scroll min-h-0 flex-1 overflow-y-auto bg-code-bg px-5 py-8 md:px-10">
      <div className="mx-auto max-w-3xl">
        <StudyContentHeader title="스터디 관리.md" />

        <div
          role="tablist"
          aria-label="스터디 관리"
          className="mb-8 inline-flex rounded-full bg-code-panel p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "members"}
            onClick={() => selectTab("members")}
            className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-colors ${
              activeTab === "members"
                ? "bg-accent text-white"
                : "text-code-dim hover:text-code-fg"
            }`}
          >
            멤버
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "information"}
            onClick={() => selectTab("information")}
            className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-colors ${
              activeTab === "information"
                ? "bg-accent text-white"
                : "text-code-dim hover:text-code-fg"
            }`}
          >
            정보
          </button>
        </div>

        <div className="space-y-8">
          {activeTab === "members" && (
            <>
          {canManage && (
            <StudyGroupInvitationManagement
              studyGroupId={studyGroupId}
              invitations={sentInvitations}
            />
          )}

          <section aria-labelledby="members-heading">
            <div className="flex items-center justify-between">
              <h2 id="members-heading" className="text-[16px] font-semibold text-code-fg">
                스터디 멤버
              </h2>
              <span className="rounded-full bg-code-hover px-2 py-0.5 text-[11px] text-code-dim">
                {studyGroupMembers.length}명
              </span>
            </div>
            <ul className="mt-3 divide-y divide-code-border overflow-hidden rounded-lg border border-code-border bg-code-panel">
              {studyGroupMembers.map((member) => (
                <li key={member.userId} className="flex items-center px-4 py-3">
                  <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-code-fg">
                    {member.nickname}
                  </span>
                  <span className="text-[12px] text-code-faint">
                    {member.role === "OWNER"
                      ? "그룹장"
                      : member.role === "ADMIN"
                        ? "관리자"
                        : "멤버"}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {canManage && (
            <StudyGroupJoinRequestManagement joinRequests={pendingJoinRequests} />
          )}

            </>
          )}

          {activeTab === "information" && (
            <section aria-labelledby="study-settings-heading">
            <h2 id="study-settings-heading" className="text-[16px] font-semibold text-code-fg">
              스터디 설정
            </h2>
            {canManage && <form onSubmit={saveStudyGroupName} className="mt-4 flex max-w-lg gap-2">
              <label htmlFor="study-group-name" className="sr-only">스터디 이름</label>
              <input
                id="study-group-name"
                value={nextStudyGroupName}
                onChange={(event) => setNextStudyGroupName(event.target.value)}
                disabled={isSavingStudyGroupName}
                maxLength={50}
                className="h-10 min-w-0 flex-1 rounded-md border border-code-border bg-code-panel px-3 text-[13px] text-code-fg outline-none focus:border-accent disabled:cursor-not-allowed"
              />
              <button type="submit" disabled={isSavingStudyGroupName} className="h-10 shrink-0 rounded-md border border-code-border px-4 text-[12.5px] font-semibold text-code-fg hover:bg-code-hover disabled:cursor-not-allowed disabled:opacity-60">
                {isSavingStudyGroupName ? "저장 중" : "이름 저장"}
              </button>
            </form>}

            {canManage && <label className="mt-4 flex max-w-lg items-center gap-2 text-[13px] text-code-fg">
              <input
                type="checkbox"
                checked={isPublic}
                disabled={isSavingVisibility}
                onChange={(event) => void updateVisibility(event.target.checked)}
                className="size-4 accent-accent disabled:cursor-not-allowed"
              />
              공개 목록에 표시하고 가입 신청 받기
            </label>}

            {isOwner && (
              <div className="mt-4 flex max-w-lg gap-2">
                <select
                  aria-label="새 그룹장"
                  value={nextOwnerUserId}
                  onChange={(event) => setNextOwnerUserId(event.target.value)}
                  disabled={isTransferringOwnership}
                  className="h-10 min-w-0 flex-1 rounded-md border border-code-border bg-code-panel px-3 text-[13px] text-code-fg outline-none focus:border-accent disabled:cursor-not-allowed"
                >
                  <option value="">새 그룹장 선택</option>
                  {studyGroupMembers.filter((member) => member.role !== "OWNER").map((member) => (
                    <option key={member.userId} value={member.userId}>{member.nickname}</option>
                  ))}
                </select>
                <button type="button" onClick={transferOwnership} disabled={!nextOwnerUserId || isTransferringOwnership} className="h-10 shrink-0 rounded-md border border-code-border px-4 text-[12.5px] font-semibold text-code-fg hover:bg-code-hover disabled:cursor-not-allowed disabled:opacity-60">
                  {isTransferringOwnership ? "위임 중" : "그룹장 위임"}
                </button>
              </div>
            )}
            {managementError && <p role="alert" className="mt-2 text-[12px] text-red-400">{managementError}</p>}
            <div className="mt-5 flex gap-2">
              <button type="button" onClick={leaveStudy} disabled={isLeavingStudy || isDeletingStudyGroup} className="h-10 rounded-md border border-red-400/30 px-4 text-[12.5px] font-semibold text-red-400 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60">
                {isLeavingStudy ? "탈퇴 중" : "스터디 탈퇴"}
              </button>
              {isOwner && (
                <button type="button" onClick={deleteCurrentStudyGroup} disabled={isLeavingStudy || isDeletingStudyGroup} className="h-10 rounded-md border border-red-400/30 px-4 text-[12.5px] font-semibold text-red-400 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60">
                  {isDeletingStudyGroup ? "삭제 중" : "스터디 삭제"}
                </button>
              )}
            </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
