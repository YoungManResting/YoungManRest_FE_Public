"use client";

import { useCallback, type MouseEvent, type ReactNode } from "react";

type StudyGroupMessage = {
  type: "study-group";
  studyGroupId: string;
};

export function WebviewStudyGroupNavigation({
  children,
}: {
  children: ReactNode;
}) {
  const handleClick = useCallback((event: MouseEvent<HTMLDivElement>) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const link = (event.target as HTMLElement).closest("a");
    if (!link) return;

    const url = new URL(link.href, window.location.origin);
    const segments = url.pathname.split("/").filter(Boolean);
    const isStudyGroupLink =
      segments.length === 3 &&
      segments[0] === "webview" &&
      segments[1] === "study" &&
      Number.isSafeInteger(Number(segments[2]));

    if (!isStudyGroupLink || !window.ReactNativeWebView) return;

    const message: StudyGroupMessage = {
      type: "study-group",
      studyGroupId: segments[2],
    };

    event.preventDefault();
    window.ReactNativeWebView.postMessage(JSON.stringify(message));
  }, []);

  return <div onClickCapture={handleClick}>{children}</div>;
}
