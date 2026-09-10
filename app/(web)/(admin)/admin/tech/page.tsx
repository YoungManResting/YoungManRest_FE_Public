import type { Metadata } from "next";

import { AdminContent } from "@/components/admin/admin-content";
import { TechTopicComposer } from "@/components/admin/tech-topic-composer";

export const metadata: Metadata = {
  title: "Tech - 관리자 페이지 - 쉬었음.com",
};

export default function AdminTechPage() {
  return (
    <AdminContent>
      <h1 className="sr-only">Tech 관리</h1>
      <TechTopicComposer />
    </AdminContent>
  );
}
