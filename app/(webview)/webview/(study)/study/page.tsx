import type { Metadata } from "next";

import { WebviewStudyHome } from "@/components/study/webview-study-home";

export const metadata: Metadata = {
  title: "스터디 — 쉬었음.com",
};

export default function WebviewStudyPage() {
  return <WebviewStudyHome />;
}
