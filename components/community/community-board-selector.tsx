"use client";

import type { CommunityBoard } from "@/lib/community/server-api";

/** 게시글 작성 시 게시판을 선택하는 칩 버튼 묶음. */
export function CommunityBoardSelector({
  boards,
  selectedBoardId,
  onSelect,
}: {
  boards: CommunityBoard[];
  selectedBoardId: number | null;
  onSelect: (boardId: number) => void;
}) {
  return (
    <div aria-label="게시판 선택" className="flex flex-wrap gap-2" role="group">
      {boards.map((board) => {
        const isSelected = selectedBoardId === board.id;

        return (
          <button
            key={board.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(board.id)}
            className={`inline-flex h-9 cursor-pointer items-center justify-center rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline-none ${
              isSelected
                ? "bg-[#3182f6] text-white"
                : "bg-[#f2f4f6] text-[#4e5968] hover:bg-[#e5e8eb]"
            }`}
          >
            {board.name}
          </button>
        );
      })}
    </div>
  );
}
