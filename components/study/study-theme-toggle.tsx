"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";

type StudyTheme = "dark" | "light";

const STORAGE_KEY = "study-theme";

function applyTheme(theme: StudyTheme) {
  const workspace = document.querySelector<HTMLElement>(
    "[data-study-workspace]",
  );

  if (!workspace) return;

  workspace.dataset.theme = theme;
  window.localStorage.setItem(STORAGE_KEY, theme);
  document.dispatchEvent(new CustomEvent("study-theme-change", { detail: theme }));
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  document.addEventListener("study-theme-change", onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    document.removeEventListener("study-theme-change", onStoreChange);
  };
}

function getThemeSnapshot(): StudyTheme {
  const savedTheme = window.localStorage.getItem(STORAGE_KEY);
  return savedTheme === "dark" ? "dark" : "light";
}

export function StudyThemeToggle() {
  const theme = useSyncExternalStore<StudyTheme>(
    subscribe,
    getThemeSnapshot,
    () => "light",
  );

  useEffect(() => {
    const savedTheme = getThemeSnapshot();
    applyTheme(savedTheme === theme ? theme : savedTheme);
  }, [theme]);

  const selectTheme = (nextTheme: StudyTheme) => {
    applyTheme(nextTheme);
  };

  const nextTheme = theme === "dark" ? "light" : "dark";
  const themeLabel = nextTheme === "light" ? "라이트 테마" : "다크 테마";

  return (
    <button
      type="button"
      aria-label={`${themeLabel}로 전환`}
      aria-pressed={theme === "light"}
      title={`${themeLabel}로 전환`}
      onClick={() => selectTheme(nextTheme)}
      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-code-fg transition-colors hover:bg-white/10 hover:text-code-fg focus-visible:bg-white/10 focus-visible:text-code-fg focus-visible:outline-none"
    >
      {nextTheme === "light" ? (
        <Sun className="size-5" aria-hidden />
      ) : (
        <Moon className="size-5" aria-hidden />
      )}
    </button>
  );
}
