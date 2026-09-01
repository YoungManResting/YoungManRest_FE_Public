"use client";

import { useState, type FormEvent } from "react";
import { Check, Pencil, Settings, User, X } from "lucide-react";
import { useRouter } from "next/navigation";

import { ChevronIcon } from "@/components/ui/icons";
import { FileKindIcon } from "@/components/ui/file-icon";
import { Modal } from "@/components/ui/modal";
import {
  deleteStudyGroup,
  leaveStudyGroup,
  transferStudyGroupOwnership,
  updateStudyGroupName,
} from "@/lib/study/api";
import type { StudyGroupMember } from "@/lib/study/types";

import type { TreeNode, WorkspaceFile } from "@/lib/study/workspace";
import { InviteMembersModal } from "./invite-members-modal";
import { StudyProgressIcon } from "./progress-ring";
import { StudySidebar } from "./study-shell";

function FileRow({
  file,
  depth,
  active,
  onOpen,
}: {
  file: WorkspaceFile;
  depth: number;
  active: boolean;
  onOpen: (id: string) => void;
}) {
  const displayName = file.sourceCodeId
    ? `Solution.${file.language === "java" ? "java" : "py"}`
    : file.name;

  return (
    <button
      type="button"
      onClick={() => onOpen(file.id)}
      aria-current={active ? "true" : undefined}
      style={{
        paddingLeft:
          file.id === "retro" || file.id === "schedule" || file.id === "readme"
            ? "10px"
            : `${depth * 14 + 8}px`,
      }}
      className={`flex w-full items-center gap-2 py-[3px] pr-2 text-left text-[14px] transition-colors ${
        active
          ? "bg-white/[0.08] text-code-fg"
          : "text-code-dim hover:bg-code-hover/60 hover:text-code-fg"
      }`}
    >
      <FileKindIcon kind={file.kind} className="size-4 shrink-0" />
      <span className="truncate">{displayName}</span>
    </button>
  );
}

function descendantFileIds(nodes: TreeNode[]): string[] {
  return nodes.flatMap((node) =>
    node.type === "file" ? [node.id] : descendantFileIds(node.children),
  );
}

function Tree({
  nodes,
  files,
  depth,
  activeId,
  onOpen,
  onOpenMany,
}: {
  nodes: TreeNode[];
  files: Record<string, WorkspaceFile>;
  depth: number;
  activeId: string;
  onOpen: (id: string) => void;
  onOpenMany: (ids: string[]) => void;
}) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      nodes
        .filter((node) => node.type === "folder")
        .map((node) => [node.id, true]),
    ),
  );

  return (
    <>
      {nodes.map((node) => {
        if (node.type === "file") {
          return (
            <FileRow
              key={node.id}
              file={files[node.id]}
              depth={depth}
              active={node.id === activeId}
              onOpen={onOpen}
            />
          );
        }

        const isOpen = !collapsed[node.id];
        const progress = descendantFileIds(node.children).every(
          (fileId) => files[fileId]?.completed,
        )
          ? 100
          : 0;
        const openFolder = () => {
          setCollapsed((prev) => ({ ...prev, [node.id]: isOpen }));
          onOpenMany(descendantFileIds(node.children));
        };

        return (
          <div key={node.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={openFolder}
              style={{ paddingLeft: `${depth * 14 - 4}px` }}
              className="flex w-full items-center gap-1.5 py-[3px] pr-2 text-left text-[14px] text-code-fg transition-colors hover:bg-code-hover/60"
            >
              {depth === 1 ? (
                <User aria-hidden="true" className="size-4 shrink-0" />
              ) : (
                <StudyProgressIcon progress={progress} />
              )}
              <span className="truncate">{node.name}</span>
              {depth > 1 && <span className="sr-only">진행률 {progress}%</span>}
              <ChevronIcon
                className={`ml-auto size-3 shrink-0 text-code-faint transition-transform ${
                  isOpen ? "rotate-90" : ""
                }`}
              />
            </button>
            {isOpen && (
              <Tree
                nodes={node.children}
                files={files}
                depth={depth + 1}
                activeId={activeId}
                onOpen={onOpen}
                onOpenMany={onOpenMany}
              />
            )}
          </div>
        );
      })}
    </>
  );
}

export function Explorer({
  activeId,
  onOpen,
  onOpenMany,
  studyGroupId,
  studyGroupName,
  isOwner,
  currentUserNickname,
  studyGroupMembers,
  tree,
  files,
}: {
  activeId: string;
  onOpen: (id: string) => void;
  onOpenMany: (ids: string[]) => void;
  studyGroupId: number;
  studyGroupName: string;
  isOwner: boolean;
  currentUserNickname: string | null;
  studyGroupMembers: StudyGroupMember[];
  tree: TreeNode[];
  files: Record<string, WorkspaceFile>;
}) {
  const router = useRouter();
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isEditingStudyGroupName, setIsEditingStudyGroupName] = useState(false);
  const [currentStudyGroupName, setCurrentStudyGroupName] =
    useState(studyGroupName);
  const [nextStudyGroupName, setNextStudyGroupName] = useState(studyGroupName);
  const [isSavingStudyGroupName, setIsSavingStudyGroupName] = useState(false);
  const [studyGroupNameError, setStudyGroupNameError] = useState<string>();
  const [isLeavingStudy, setIsLeavingStudy] = useState(false);
  const [isDeletingStudyGroup, setIsDeletingStudyGroup] = useState(false);
  const [nextOwnerUserId, setNextOwnerUserId] = useState("");
  const [isTransferringOwnership, setIsTransferringOwnership] = useState(false);
  const [studyManagementError, setStudyManagementError] = useState<string>();
  const leaveStudy = async () => {
    if (!window.confirm("스터디에서 나가시겠어요?")) return;

    setIsLeavingStudy(true);
    setStudyManagementError(undefined);

    try {
      await leaveStudyGroup(studyGroupId);
      router.push("/study");
    } catch (caughtError) {
      setStudyManagementError(
        caughtError instanceof Error
          ? caughtError.message
          : "스터디에서 나가지 못했습니다.",
      );
    } finally {
      setIsLeavingStudy(false);
    }
  };
  const deleteCurrentStudyGroup = async () => {
    if (!window.confirm("스터디 그룹을 삭제하시겠어요? 모든 멤버가 스터디에서 나가게 됩니다.")) {
      return;
    }

    setIsDeletingStudyGroup(true);
    setStudyManagementError(undefined);

    try {
      await deleteStudyGroup(studyGroupId);
      router.push("/study");
    } catch (caughtError) {
      setStudyManagementError(
        caughtError instanceof Error
          ? caughtError.message
          : "스터디 그룹을 삭제하지 못했습니다.",
      );
    } finally {
      setIsDeletingStudyGroup(false);
    }
  };
  const transferOwnership = async () => {
    if (!nextOwnerUserId) {
      setStudyManagementError("새 그룹장을 선택해 주세요.");
      return;
    }

    setIsTransferringOwnership(true);
    setStudyManagementError(undefined);

    try {
      await transferStudyGroupOwnership(studyGroupId, Number(nextOwnerUserId));
      router.refresh();
    } catch (caughtError) {
      setStudyManagementError(
        caughtError instanceof Error
          ? caughtError.message
          : "그룹장 권한을 위임하지 못했습니다.",
      );
    } finally {
      setIsTransferringOwnership(false);
    }
  };
  const beginStudyGroupNameEdit = () => {
    setNextStudyGroupName(currentStudyGroupName);
    setStudyGroupNameError(undefined);
    setIsEditingStudyGroupName(true);
  };
  const cancelStudyGroupNameEdit = () => {
    setNextStudyGroupName(currentStudyGroupName);
    setStudyGroupNameError(undefined);
    setIsEditingStudyGroupName(false);
  };
  const saveStudyGroupName = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = nextStudyGroupName.trim();
    if (!trimmedName) {
      setStudyGroupNameError("스터디 이름을 입력해 주세요.");
      return;
    }

    setIsSavingStudyGroupName(true);
    setStudyGroupNameError(undefined);

    try {
      await updateStudyGroupName(studyGroupId, trimmedName);
      setCurrentStudyGroupName(trimmedName);
      setIsEditingStudyGroupName(false);
      router.refresh();
    } catch (caughtError) {
      setStudyGroupNameError(
        caughtError instanceof Error
          ? caughtError.message
          : "스터디 이름을 변경하지 못했습니다.",
      );
    } finally {
      setIsSavingStudyGroupName(false);
    }
  };

  return (
    <>
      <StudySidebar>
        <div className="thin-scroll min-h-0 flex-1 overflow-y-auto pb-2">
          <Tree
            nodes={tree}
            files={files}
            depth={1}
            activeId={activeId}
            onOpen={onOpen}
            onOpenMany={onOpenMany}
          />
        </div>

        <div className="shrink-0 border-t border-code-border px-3 py-3">
          <div className="flex items-center gap-3">
            <div className="min-w-0">
              <p className="truncate text-[14px] font-medium text-code-fg">
                {currentUserNickname}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsSettingsModalOpen(true)}
              aria-label="그룹 설정"
              className="ml-auto flex size-7 shrink-0 items-center justify-center rounded-full text-code-faint transition-colors hover:bg-code-hover hover:text-code-fg"
            >
              <Settings
                aria-hidden="true"
                className="size-4"
                strokeWidth={1.5}
              />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setIsInviteModalOpen(true)}
            className="mt-2.5 flex h-8 w-full items-center justify-center rounded-full bg-accent px-4 text-[12px] font-semibold text-white transition-colors hover:bg-accent-soft"
          >
            팀 멤버 초대하기
          </button>
        </div>
      </StudySidebar>

      <InviteMembersModal
        open={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        studyGroupId={studyGroupId}
      />
      <Modal
        open={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        title="스터디 설정"
        square
        footer={
          <button
            type="button"
            onClick={leaveStudy}
            disabled={isLeavingStudy || isDeletingStudyGroup}
            className="flex h-11 w-full items-center justify-center rounded-xl bg-red-500/10 text-[13px] font-semibold text-red-400 transition-colors hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLeavingStudy ? "나가는 중" : "스터디 나가기"}
          </button>
        }
      >
        <div className="space-y-6">
          <section aria-labelledby="study-info-heading">
            <h3
              id="study-info-heading"
              className="mb-2 text-[12px] font-semibold text-code-faint"
            >
              스터디 정보
            </h3>
            <div className="overflow-hidden rounded-xl border border-code-border bg-code-bg/40">
              <div className="flex items-center px-4 py-3">
                <span className="min-w-0 flex-1 text-[14px] font-medium text-code-fg">
                  스터디 이름
                </span>
                {isEditingStudyGroupName ? (
                  <form
                    onSubmit={saveStudyGroupName}
                    className="min-w-0 flex-1"
                  >
                  <div className="relative">
                    <input
                      autoFocus
                      aria-label="스터디 이름"
                      value={nextStudyGroupName}
                      onChange={(event) => setNextStudyGroupName(event.target.value)}
                      disabled={isSavingStudyGroupName}
                      maxLength={50}
                      className="w-full rounded-md border border-code-faint bg-code-raised py-1 pr-14 text-[12px] text-code-fg outline-none focus:border-accent disabled:cursor-not-allowed"
                    />
                    <div className="absolute inset-y-0 right-1 flex items-center">
                      <button
                        type="submit"
                        disabled={isSavingStudyGroupName}
                        aria-label="스터디 이름 저장"
                        className="flex size-7 shrink-0 items-center justify-center rounded-md text-accent disabled:cursor-not-allowed"
                      >
                        <Check aria-hidden="true" className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={cancelStudyGroupNameEdit}
                        disabled={isSavingStudyGroupName}
                        aria-label="스터디 이름 변경 취소"
                        className="flex size-7 shrink-0 items-center justify-center rounded-md text-code-faint disabled:cursor-not-allowed"
                      >
                        <X aria-hidden="true" className="size-4" />
                      </button>
                    </div>
                  </div>
                  </form>
                ) : (
                  <div className="flex min-w-0 items-center gap-1">
                    <span className="truncate text-[12px] text-code-faint">
                      {currentStudyGroupName}
                    </span>
                    <button
                      type="button"
                      onClick={beginStudyGroupNameEdit}
                      aria-label="스터디 이름 변경"
                      className="flex size-7 shrink-0 items-center justify-center rounded-md text-code-faint"
                    >
                      <Pencil aria-hidden="true" className="size-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
            {studyGroupNameError && (
              <p className="mt-2 text-[12px] text-red-400" role="alert">
                {studyGroupNameError}
              </p>
            )}
          </section>

          <section aria-labelledby="study-members-heading">
            <h3
              id="study-members-heading"
              className="mb-2 text-[12px] font-semibold text-code-faint"
            >
              스터디 멤버
            </h3>
            <ul className="divide-y divide-code-border overflow-hidden rounded-xl border border-code-border bg-code-bg/40">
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

          {isOwner && (
            <section aria-labelledby="study-management-heading">
              <h3
                id="study-management-heading"
                className="mb-2 text-[12px] font-semibold text-code-faint"
              >
                스터디 관리
              </h3>
              <div className="divide-y divide-code-border overflow-hidden rounded-xl border border-code-border bg-code-bg/40">
                <div className="flex items-center gap-3 px-4 py-3">
                  <span className="min-w-0 flex-1 text-[14px] font-medium text-code-fg">
                    스터디 그룹장 위임
                  </span>
                  <select
                    aria-label="새 그룹장 닉네임"
                    value={nextOwnerUserId}
                    onChange={(event) => setNextOwnerUserId(event.target.value)}
                    disabled={isTransferringOwnership}
                    className="min-w-0 max-w-28 rounded-md border border-code-border bg-code-raised px-2 py-1 text-[12px] text-code-fg outline-none focus:border-accent disabled:cursor-not-allowed"
                  >
                    <option value="">그룹장 선택</option>
                    {studyGroupMembers
                      .filter((member) => member.role !== "OWNER")
                      .map((member) => (
                        <option key={member.userId} value={member.userId}>
                          {member.nickname}
                        </option>
                      ))}
                  </select>
                  <button
                    type="button"
                    onClick={transferOwnership}
                    disabled={!nextOwnerUserId || isTransferringOwnership}
                    className="rounded-md px-2 py-1 text-[12px] font-medium text-accent disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isTransferringOwnership ? "위임 중" : "확인"}
                  </button>
                </div>
                <div className="flex items-center px-4 py-3">
                  <span className="min-w-0 flex-1 text-[14px] font-medium text-code-fg">
                    스터디 그룹 삭제
                  </span>
                  <button
                    type="button"
                    onClick={deleteCurrentStudyGroup}
                    disabled={isLeavingStudy || isDeletingStudyGroup}
                    className="rounded-md px-2 py-1 text-[12px] font-medium text-red-400 transition-colors hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isDeletingStudyGroup ? "삭제 중" : "삭제"}
                  </button>
                </div>
              </div>
            </section>
          )}
          {studyManagementError && (
            <p className="text-[12px] text-red-400" role="alert">
              {studyManagementError}
            </p>
          )}

        </div>
      </Modal>
    </>
  );
}
