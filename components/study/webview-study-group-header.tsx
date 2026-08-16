"use client";

import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export function WebviewStudyGroupHeader({
  studyGroupName,
}: {
  studyGroupName: string;
}) {
  const router = useRouter();

  const goBack = () => {
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(
        JSON.stringify({ type: "study-group-back" }),
      );
      return;
    }

    router.push("/webview/study");
  };

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-[#e5e5ea] bg-white px-4">
      <button
        type="button"
        onClick={goBack}
        aria-label="스터디 목록으로 돌아가기"
        className="flex size-9 shrink-0 items-center justify-center rounded-full text-[#333d4b] transition-colors hover:bg-[#f2f2f7]"
      >
        <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={2} />
      </button>
      <h1 className="truncate text-[17px] font-bold tracking-[-0.02em] text-[#333d4b]">
        {studyGroupName}
      </h1>
    </header>
  );
}
