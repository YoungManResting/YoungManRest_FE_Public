"use client";

import { useMemo } from "react";
import { ArrowRight, Check } from "lucide-react";

import { Modal } from "@/components/ui/modal";

import { FILE_MAP } from "./data";
import { diffLines, type DiffRow } from "./line-diff";

export type GitSyncMode = "push" | "pull";

const COPY = {
  push: {
    title: "Git에 저장하기",
    emptyText: "Git에 저장할 변경 사항이 없습니다.",
  },
  pull: {
    title: "Git에서 불러오기",
    emptyText: "Git에서 불러올 변경 사항이 없습니다.",
  },
} as const;

const ROW_TONE: Record<DiffRow["kind"], { left: string; right: string }> = {
  equal: { left: "", right: "" },
  changed: { left: "bg-[#f85149]/10", right: "bg-[#3fb950]/10" },
  removed: { left: "bg-[#f85149]/10", right: "bg-white/[0.015]" },
  added: { left: "bg-white/[0.015]", right: "bg-[#3fb950]/10" },
};

function DiffCell({
  text,
  lineNumber,
  tone,
  marker,
}: {
  text?: string;
  lineNumber?: number;
  tone: string;
  marker: string;
}) {
  return (
    <div className={`flex min-w-0 gap-2 px-2 py-[1px] ${tone}`}>
      <span
        aria-hidden="true"
        className="w-8 shrink-0 select-none text-right text-code-line"
      >
        {lineNumber ?? ""}
      </span>
      <span
        aria-hidden="true"
        className="w-2 shrink-0 select-none text-center text-code-faint"
      >
        {marker}
      </span>
      <span className="min-w-0 flex-1 whitespace-pre-wrap break-words text-code-dim">
        {text ?? ""}
      </span>
    </div>
  );
}

export function GitSyncModal({
  open,
  mode,
  fileId,
  local,
  remote,
  onConfirm,
  onClose,
}: {
  open: boolean;
  mode: GitSyncMode;
  /** File being synced from the active editor. */
  fileId: string;
  /** Current editor contents, keyed by file id. */
  local: Record<string, string>;
  /** Contents stored in Git, keyed by file id. */
  remote: Record<string, string>;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const copy = COPY[mode];

  const rows = useMemo(() => {
    if (!fileId) return [];

    const before = mode === "push" ? remote[fileId] : local[fileId];
    const after = mode === "push" ? local[fileId] : remote[fileId];

    return diffLines(before ?? "", after ?? "");
  }, [fileId, local, mode, remote]);

  const hasChanges = Boolean(fileId) && local[fileId] !== remote[fileId];
  const selectedFile = fileId ? FILE_MAP[fileId] : undefined;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={copy.title}
      widthClassName="max-w-5xl"
      footer={
        <div className="flex justify-end gap-1.5">
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 items-center rounded-full px-4 text-[12.5px] font-semibold text-code-dim transition-colors hover:bg-code-hover hover:text-code-fg"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={!hasChanges}
            className="flex h-9 items-center rounded-full bg-accent px-5 text-[12.5px] font-semibold text-white transition-colors hover:bg-accent-soft disabled:cursor-not-allowed disabled:bg-code-hover disabled:text-code-faint"
          >
            확인
          </button>
        </div>
      }
    >
      {hasChanges ? (
        <div className="min-w-0">
          <div className="relative mb-2 grid grid-cols-2 text-center text-[18px] font-semibold text-code-dim">
            <div>적용 전</div>
            <div>적용 후</div>
            <ArrowRight
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 text-code-faint"
            />
          </div>
          <section
            aria-label={`${selectedFile?.name ?? ""} 적용 전 · 적용 후 비교`}
            className="overflow-hidden rounded-lg border border-code-border bg-code-bg"
          >

            <div className="thin-scroll max-h-[52vh] min-h-[220px] overflow-y-auto font-mono text-[11.5px] leading-[1.55]">
              {rows.map((row, index) => {
                const tone = ROW_TONE[row.kind];

                return (
                  <div
                    key={`${row.kind}-${index}`}
                    className="grid grid-cols-2 border-b border-code-border/30 last:border-b-0"
                  >
                    <div className="min-w-0 border-r border-code-border">
                      <DiffCell
                        text={row.left}
                        lineNumber={row.leftNumber}
                        tone={tone.left}
                        marker={
                          row.kind === "removed" || row.kind === "changed"
                            ? "-"
                            : ""
                        }
                      />
                    </div>
                    <div className="min-w-0">
                      <DiffCell
                        text={row.right}
                        lineNumber={row.rightNumber}
                        tone={tone.right}
                        marker={
                          row.kind === "added" || row.kind === "changed"
                            ? "+"
                            : ""
                        }
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-code-border px-6 py-14 text-center">
          <span className="flex size-9 items-center justify-center rounded-full bg-[#3fb950]/15 text-[#73c991]">
            <Check aria-hidden="true" className="size-4" />
          </span>
          <p className="text-[12.5px] text-code-dim">{copy.emptyText}</p>
          <p className="text-[11.5px] text-code-line">
            로컬과 Git의 내용이 동일합니다.
          </p>
        </div>
      )}
    </Modal>
  );
}
