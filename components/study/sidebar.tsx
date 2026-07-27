"use client";

import { useState } from "react";
import { ArrowLeft, MoreHorizontal, Settings } from "lucide-react";

import { ChevronIcon } from "@/components/icons";
import { FileKindIcon } from "@/components/file-icon";
import { Modal } from "@/components/ui/modal";

import { FILE_MAP, TREE, type TreeNode } from "./data";
import { InviteMembersModal } from "./invite-members-modal";

function StudyProgressIcon({ progress }: { progress: number }) {
  const radius = 8;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress / 100);

  return (
    <svg
      aria-hidden="true"
      className="size-4 shrink-0 -rotate-90"
      viewBox="0 0 22 22"
    >
      <circle
        cx="11"
        cy="11"
        fill="none"
        r={radius}
        stroke="#e2e8f0"
        strokeWidth="3"
      />
      <circle
        cx="11"
        cy="11"
        fill="none"
        r={radius}
        stroke="#22c55e"
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        strokeLinecap="round"
        strokeWidth="3"
      />
    </svg>
  );
}

function FileRow({
  id,
  depth,
  active,
  dirty,
  onOpen,
}: {
  id: string;
  depth: number;
  active: boolean;
  dirty: boolean;
  onOpen: (id: string) => void;
}) {
  const file = FILE_MAP[id];

  return (
    <button
      type="button"
      onClick={() => onOpen(id)}
      aria-current={active ? "true" : undefined}
      style={{ paddingLeft: `${depth * 14 + 8}px` }}
      className={`flex w-full items-center gap-2 py-[3px] pr-2 text-left text-[12.5px] transition-colors ${
        active
          ? "bg-white/[0.08] text-code-fg"
          : "text-code-dim hover:bg-code-hover/60 hover:text-code-fg"
      }`}
    >
      <FileKindIcon kind={file.kind} className="size-4 shrink-0" />
      <span className="truncate">{file.name}</span>
      {dirty && (
        <span className="ml-auto size-1.5 shrink-0 rounded-full bg-[#e2c08d]" />
      )}
    </button>
  );
}

function Tree({
  nodes,
  depth,
  activeId,
  dirtyIds,
  onOpen,
  onOpenMany,
}: {
  nodes: TreeNode[];
  depth: number;
  activeId: string;
  dirtyIds: string[];
  onOpen: (id: string) => void;
  onOpenMany: (ids: string[]) => void;
}) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  return (
    <>
      {nodes.map((node) => {
        if (node.type === "file") {
          return (
            <FileRow
              key={node.id}
              id={node.id}
              depth={depth}
              active={node.id === activeId}
              dirty={dirtyIds.includes(node.id)}
              onOpen={onOpen}
            />
          );
        }

        const isOpen = !collapsed[node.name];
        const openFolder = () => {
          setCollapsed((prev) => ({ ...prev, [node.name]: isOpen }));
          onOpenMany(
            node.children.flatMap((child) =>
              child.type === "file" ? [child.id] : [],
            ),
          );
        };

        return (
          <div key={node.name}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={openFolder}
              style={{ paddingLeft: `${depth * 14 - 4}px` }}
              className="flex w-full items-center gap-1.5 py-[3px] text-left text-[12.5px] text-code-fg transition-colors hover:bg-code-hover/60"
            >
              <ChevronIcon
                className={`size-3 shrink-0 text-code-faint transition-transform ${
                  isOpen ? "rotate-90" : ""
                }`}
              />
              <StudyProgressIcon progress={70} />
              <span className="truncate">{node.name}</span>
              <span className="sr-only">진행률 70%</span>
            </button>
            {isOpen && (
              <Tree
                nodes={node.children}
                depth={depth + 1}
                activeId={activeId}
                dirtyIds={dirtyIds}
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
  studyGroupName,
  activeId,
  dirtyIds,
  onOpen,
  onOpenMany,
}: {
  studyGroupName: string;
  activeId: string;
  dirtyIds: string[];
  onOpen: (id: string) => void;
  onOpenMany: (ids: string[]) => void;
}) {
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  return (
    <>
      <aside className="hidden w-56 shrink-0 flex-col border-r border-code-border bg-code-panel md:flex lg:w-60">
      <div className="flex h-9 shrink-0 items-center justify-between px-2 text-[13px] font-semibold uppercase tracking-wide text-code-fg">
        <div className="flex min-w-0 items-center gap-0.5">
          <button
            type="button"
            aria-label="뒤로 가기"
            className="flex size-7 shrink-0 items-center justify-center rounded text-code-faint transition-colors hover:bg-code-hover hover:text-code-fg"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
          </button>
          <h2 className="truncate">{studyGroupName}</h2>
        </div>
        <button
          type="button"
          aria-label="스터디룸 메뉴"
          className="flex size-7 shrink-0 items-center justify-center rounded text-code-faint transition-colors hover:bg-code-hover hover:text-code-fg"
        >
          <MoreHorizontal aria-hidden="true" className="size-4" />
        </button>
      </div>

      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto pb-2">
        <Tree
          nodes={TREE}
          depth={1}
          activeId={activeId}
          dirtyIds={dirtyIds}
          onOpen={onOpen}
          onOpenMany={onOpenMany}
        />
      </div>

      <div className="shrink-0 border-t border-code-border px-3 py-3">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-medium text-code-fg">
              정지혁
            </p>
            <p className="text-[10.5px] text-code-faint">그룹장</p>
          </div>
          <button
            type="button"
            onClick={() => setIsSettingsModalOpen(true)}
            aria-label="그룹 설정"
            className="ml-auto flex size-7 shrink-0 items-center justify-center rounded-full text-code-faint transition-colors hover:bg-code-hover hover:text-code-fg"
          >
            <Settings aria-hidden="true" className="size-4" strokeWidth={1.5} />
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
      </aside>

      <InviteMembersModal
        open={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
      />
      <Modal
        open={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        title="설정"
        square
      >
        <div />
      </Modal>
    </>
  );
}
