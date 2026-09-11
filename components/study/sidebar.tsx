"use client";

import { useState } from "react";
import { User } from "lucide-react";

import { ChevronIcon } from "@/components/ui/icons";
import { FileKindIcon } from "@/components/ui/file-icon";
import type { TreeNode, WorkspaceFile } from "@/lib/study/workspace";

import { StudyProgressIcon } from "./progress-ring";
import { StudySidebar, StudySidebarFooter } from "./study-shell";

function FileRow({ file, depth, active, onOpen }: { file: WorkspaceFile; depth: number; active: boolean; onOpen: (id: string) => void }) {
  const displayName = file.sourceCodeId ? `Solution.${file.language === "java" ? "java" : "py"}` : file.name;

  return (
    <button type="button" onClick={() => onOpen(file.id)} aria-current={active ? "true" : undefined} style={{ paddingLeft: file.id === "schedule" || file.id === "readme" || file.id === "members" ? "10px" : `${depth * 14 + 8}px` }} className={`flex w-full items-center gap-2 py-[3px] pr-2 text-left text-[14px] transition-colors ${active ? "bg-code-active text-code-fg" : "text-code-dim hover:bg-code-hover/60 hover:text-code-fg"}`}>
      <FileKindIcon kind={file.kind} className="size-4 shrink-0" />
      <span className="truncate">{displayName}</span>
    </button>
  );
}

function descendantFileIds(nodes: TreeNode[]): string[] {
  return nodes.flatMap((node) => node.type === "file" ? [node.id] : descendantFileIds(node.children));
}

function Tree({ nodes, files, depth, activeId, onOpen, onOpenMany, showAddProblem }: { nodes: TreeNode[]; files: Record<string, WorkspaceFile>; depth: number; activeId: string; onOpen: (id: string) => void; onOpenMany: (ids: string[]) => void; showAddProblem: boolean }) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>(() => Object.fromEntries(nodes.filter((node) => node.type === "folder").map((node) => [node.id, true])));

  return (
    <>
      {nodes.map((node) => {
        if (node.type === "file") return <FileRow key={node.id} file={files[node.id]} depth={depth} active={node.id === activeId} onOpen={onOpen} />;

        const isOpen = !collapsed[node.id];
        const progress = descendantFileIds(node.children).every((fileId) => files[fileId]?.completed) ? 100 : 0;
        const openFolder = () => {
          setCollapsed((previous) => ({ ...previous, [node.id]: isOpen }));
          onOpenMany(descendantFileIds(node.children));
        };

        return (
          <div key={node.id}>
            <button type="button" aria-expanded={isOpen} onClick={openFolder} style={{ paddingLeft: `${depth * 14 - 4}px` }} className="flex w-full items-center gap-1.5 py-[3px] pr-2 text-left text-[14px] text-code-fg transition-colors hover:bg-code-hover/60">
              {depth === 1 ? <User aria-hidden="true" className="size-4 shrink-0" /> : <StudyProgressIcon progress={progress} />}
              <span className="truncate">{node.name}</span>
              {depth > 1 && <span className="sr-only">진행률 {progress}%</span>}
              <ChevronIcon className={`ml-auto size-3 shrink-0 text-code-faint transition-transform ${isOpen ? "rotate-90" : ""}`} />
            </button>
            {isOpen && (
              <>
                {showAddProblem && depth === 1 && node.children.length === 0 && (
                  <button type="button" onClick={() => onOpen("schedule")} className="flex w-full items-center gap-1.5 py-[3px] pr-2 text-left text-[14px] text-code-fg transition-colors hover:bg-code-hover/60" style={{ paddingLeft: `${(depth + 1) * 14 - 4}px` }}>
                    <StudyProgressIcon progress={0} />
                    <span className="truncate">문제 추가</span>
                  </button>
                )}
                <Tree nodes={node.children} files={files} depth={depth + 1} activeId={activeId} onOpen={onOpen} onOpenMany={onOpenMany} showAddProblem={showAddProblem} />
              </>
            )}
          </div>
        );
      })}
    </>
  );
}

export function Explorer({ activeId, onOpen, onOpenMany, tree, files, showAddProblem, nickname }: { activeId: string; onOpen: (id: string) => void; onOpenMany: (ids: string[]) => void; tree: TreeNode[]; files: Record<string, WorkspaceFile>; showAddProblem: boolean; nickname?: string | null }) {
  return (
    <StudySidebar footer={nickname ? <StudySidebarFooter nickname={nickname} /> : undefined}>
      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto pb-2">
        <Tree nodes={tree} files={files} depth={1} activeId={activeId} onOpen={onOpen} onOpenMany={onOpenMany} showAddProblem={showAddProblem} />
      </div>
    </StudySidebar>
  );
}
