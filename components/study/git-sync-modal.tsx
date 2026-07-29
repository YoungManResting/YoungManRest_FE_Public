"use client";

import { useMemo, useState } from "react";
import { Check } from "lucide-react";

import { FileKindIcon } from "@/components/file-icon";
import { Modal } from "@/components/ui/modal";

import { FILES, FILE_MAP } from "./data";
import { diffLines, diffStats, type DiffRow } from "./line-diff";

export type GitSyncMode = "push" | "pull";

const COPY = {
  push: {
    title: "Git에 저장하기",
    description:
      "왼쪽이 적용 전(현재 Git), 오른쪽이 적용 후(로컬)입니다. 확인을 누르면 오른쪽 내용이 Git에 저장됩니다.",
    leftSource: "현재 Git 저장 내용",
    rightSource: "내 로컬 내용",
    emptyText: "Git에 저장할 변경 사항이 없습니다.",
  },
  pull: {
    title: "Git에서 불러오기",
    description:
      "왼쪽이 적용 전(현재 로컬), 오른쪽이 적용 후(Git)입니다. 확인을 누르면 오른쪽 내용이 로컬에 적용됩니다.",
    leftSource: "현재 내 로컬 내용",
    rightSource: "Git 저장 내용",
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
  local,
  remote,
  onConfirm,
  onClose,
}: {
  open: boolean;
  mode: GitSyncMode;
  /** Current editor contents, keyed by file id. */
  local: Record<string, string>;
  /** Contents stored in Git, keyed by file id. */
  remote: Record<string, string>;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const copy = COPY[mode];

  const changedIds = useMemo(
    () =>
      FILES.map((file) => file.id).filter((id) => local[id] !== remote[id]),
    [local, remote],
  );

  const [pickedId, setPickedId] = useState<string>("");

  // derived instead of synced: falls back to the first changed file
  const selectedId =
    pickedId && changedIds.includes(pickedId)
      ? pickedId
      : (changedIds[0] ?? "");

  const rows = useMemo(() => {
    if (!selectedId) return [];

    const before = mode === "push" ? remote[selectedId] : local[selectedId];
    const after = mode === "push" ? local[selectedId] : remote[selectedId];

    return diffLines(before ?? "", after ?? "");
  }, [local, mode, remote, selectedId]);

  const stats = useMemo(() => diffStats(rows), [rows]);
  const hasChanges = changedIds.length > 0;
  const selectedFile = selectedId ? FILE_MAP[selectedId] : undefined;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={copy.title}
      description={copy.description}
      widthClassName="max-w-5xl"
      footer={
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11.5px] text-code-faint">
            {hasChanges
              ? `확인을 누르면 ${changedIds.length}개 파일이 ${
                  mode === "push" ? "Git에 저장" : "로컬에 적용"
                }됩니다`
              : "변경 사항 없음"}
          </p>
          <div className="flex items-center gap-1.5">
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
        </div>
      }
    >
      {hasChanges ? (
        <div className="flex min-w-0 flex-col gap-3 md:flex-row">
          {/* changed file picker */}
          <nav
            aria-label="변경된 파일"
            className="shrink-0 md:w-52"
          >
            <p className="mb-1.5 hidden text-[10.5px] font-semibold uppercase tracking-wide text-code-faint md:block">
              변경된 파일 {changedIds.length}
            </p>
            <ul className="thin-scroll flex gap-1.5 overflow-x-auto pb-1 md:flex-col md:overflow-x-visible md:pb-0">
              {changedIds.map((id) => {
                const file = FILE_MAP[id];
                const active = id === selectedId;

                return (
                  <li key={id} className="shrink-0 md:shrink">
                    <button
                      type="button"
                      onClick={() => setPickedId(id)}
                      aria-pressed={active}
                      className={`flex w-full items-center gap-2 rounded-md border px-2.5 py-1.5 text-left text-[12px] transition-colors ${
                        active
                          ? "border-accent/60 bg-accent/15 text-code-fg"
                          : "border-code-border text-code-dim hover:border-code-faint hover:text-code-fg"
                      }`}
                    >
                      <FileKindIcon kind={file.kind} className="size-4 shrink-0" />
                      <span className="truncate">{file.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* side-by-side diff */}
          <section
            aria-label={`${selectedFile?.name ?? ""} 적용 전 · 적용 후 비교`}
            className="min-w-0 flex-1 overflow-hidden rounded-lg border border-code-border bg-code-bg"
          >
            <header className="grid grid-cols-2 border-b border-code-border bg-code-panel text-[11px]">
              <div className="flex min-w-0 items-center gap-2 border-r border-code-border px-3 py-2">
                <span className="shrink-0 rounded-full bg-[#f85149]/15 px-2 py-0.5 text-[10.5px] font-semibold text-[#f0837c] ring-1 ring-inset ring-[#f85149]/30">
                  적용 전
                </span>
                <span className="truncate text-code-dim">{copy.leftSource}</span>
                <span className="ml-auto truncate pl-2 font-mono text-code-faint">
                  {selectedFile?.name}
                </span>
              </div>
              <div className="flex min-w-0 items-center gap-2 px-3 py-2">
                <span className="shrink-0 rounded-full bg-[#3fb950]/15 px-2 py-0.5 text-[10.5px] font-semibold text-[#73c991] ring-1 ring-inset ring-[#3fb950]/30">
                  적용 후
                </span>
                <span className="truncate text-code-dim">
                  {copy.rightSource}
                </span>
                <span className="ml-auto flex shrink-0 items-center gap-2 pl-2 font-mono">
                  <span className="text-[#3fb950]">+{stats.added}</span>
                  <span className="text-[#f85149]">-{stats.removed}</span>
                  <span className="text-[#d7ba7d]">~{stats.changed}</span>
                </span>
              </div>
            </header>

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
