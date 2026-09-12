import type { Metadata } from "next";

import { AdminContent } from "@/components/admin/admin-content";
import { WhatIsTopicComposer } from "@/components/admin/what-is-topic-composer";
import { getAdminWhatIsTopics } from "@/lib/what-is/server-api";

export const metadata: Metadata = {
  title: "What Is - 관리자 페이지 - 쉬었음.com",
};

export default async function AdminWhatIsPage() {
  const topics = await getAdminWhatIsTopics();
  return (
    <AdminContent maxWidthClassName="max-w-[900px]">
      <h1 className="mb-6 text-[22px] font-bold leading-8 text-slate-950 sm:mb-8 sm:text-2xl">What Is 게시글 발행</h1>
      <WhatIsTopicComposer initialTopics={topics} />
    </AdminContent>
  );
}
