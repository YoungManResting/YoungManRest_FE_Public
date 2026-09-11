import type { Metadata } from "next";

import { AdminContent } from "@/components/admin/admin-content";
import { WhatIsTopicComposer } from "@/components/admin/what-is-topic-composer";

export const metadata: Metadata = {
  title: "What Is - 관리자 페이지 - 쉬었음.com",
};

export default function AdminWhatIsPage() {
  return (
    <AdminContent>
      <h1 className="sr-only">What Is 관리</h1>
      <WhatIsTopicComposer />
    </AdminContent>
  );
}
