"use client";

import { useCallback, type MouseEvent, type ReactNode } from "react";

type CommunityPostMessage = {
  type: "community-post";
  category: string;
  slug: string;
};

export function WebviewCommunityPostNavigation({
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
    const isPostLink =
      segments.length === 4 &&
      segments[0] === "webview" &&
      segments[1] === "community";

    if (!isPostLink || !window.ReactNativeWebView) return;

    const message: CommunityPostMessage = {
      type: "community-post",
      category: decodeURIComponent(segments[2]),
      slug: decodeURIComponent(segments[3]),
    };

    event.preventDefault();
    window.ReactNativeWebView.postMessage(JSON.stringify(message));
  }, []);

  return <div onClickCapture={handleClick}>{children}</div>;
}
