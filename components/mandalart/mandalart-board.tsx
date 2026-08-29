"use client";

import { useEffect, useRef, useState } from "react";

import { MandalartGrid } from "@/components/mandalart/mandalart-grid";
import { saveMandalart } from "@/lib/mandalart/api";
import type { MandalartCell } from "@/lib/mandalart/types";

const GRID_SIZE = 9;
const CENTER_INDEX = 4;
const SAVE_DELAY_MS = 500;

type SaveState = "saved" | "saving" | "error";
type MandalartBoardProps = {
  initialCells: MandalartCell[];
};

function createBoard(cells: MandalartCell[]) {
  const board = Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => ""),
  );

  cells.forEach(({ gridIndex, cellIndex, content }) => {
    if (gridIndex >= 0 && gridIndex < GRID_SIZE && cellIndex >= 0 && cellIndex < GRID_SIZE) {
      board[gridIndex][cellIndex] = content;
    }
  });

  return board;
}

function toCells(board: string[][]): MandalartCell[] {
  return board.flatMap((grid, gridIndex) =>
    grid.map((content, cellIndex) => ({ gridIndex, cellIndex, content })),
  );
}

export function MandalartBoard({ initialCells }: MandalartBoardProps) {
  const [board, setBoard] = useState(() => createBoard(initialCells));
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const boardRef = useRef(board);
  const boardVersionRef = useRef(0);
  const savedVersionRef = useRef(0);
  const isSavingRef = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastChangeAtRef = useRef(0);

  async function persist() {
    if (isSavingRef.current) return;

    isSavingRef.current = true;
    const version = boardVersionRef.current;
    setSaveState("saving");

    try {
      await saveMandalart(toCells(boardRef.current));
      savedVersionRef.current = version;
      if (boardVersionRef.current === version) setSaveState("saved");
    } catch {
      if (boardVersionRef.current === version) setSaveState("error");
    } finally {
      isSavingRef.current = false;

      if (savedVersionRef.current < boardVersionRef.current) {
        const remainingDelay = Math.max(0, SAVE_DELAY_MS - (Date.now() - lastChangeAtRef.current));
        if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
        saveTimerRef.current = setTimeout(() => {
          saveTimerRef.current = null;
          void persist();
        }, remainingDelay);
      }
    }
  }

  function scheduleSave() {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      saveTimerRef.current = null;
      void persist();
    }, SAVE_DELAY_MS);
  }

  function handleValueChange(gridIndex: number, cellIndex: number, value: string) {
    const current = boardRef.current;
    const next = [...current];
    next[gridIndex] = [...current[gridIndex]];
    next[gridIndex][cellIndex] = value;

    if (gridIndex === CENTER_INDEX && cellIndex !== CENTER_INDEX) {
      next[cellIndex] = [...current[cellIndex]];
      next[cellIndex][CENTER_INDEX] = value;
    }

    if (gridIndex !== CENTER_INDEX && cellIndex === CENTER_INDEX) {
      next[CENTER_INDEX] = [...current[CENTER_INDEX]];
      next[CENTER_INDEX][gridIndex] = value;
    }

    boardRef.current = next;
    setBoard(next);
    boardVersionRef.current += 1;
    lastChangeAtRef.current = Date.now();
    setSaveState("saving");
    scheduleSave();
  }

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  return (
    <div
      aria-label="만다라트 전체 목표 격자"
      className="relative grid shrink-0 grid-cols-3 gap-6"
      role="group"
    >
      {board.map((values, gridIndex) => (
        <MandalartGrid
          gridIndex={gridIndex}
          key={gridIndex}
          onValueChange={handleValueChange}
          values={values}
        />
      ))}
      <p
        className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs text-white/55"
        role="status"
      >
        {saveState === "saving" ? "저장 중" : saveState === "error" ? "저장에 실패했습니다" : "자동 저장됨"}
      </p>
    </div>
  );
}
