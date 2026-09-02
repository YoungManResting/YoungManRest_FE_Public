import { AdminContent } from "@/components/admin/admin-content";
import { TechTopicComposer } from "@/components/admin/tech-topic-composer";

export default function AdminTechPage() {
  return (
    <AdminContent>
      <h1 className="sr-only">Tech 관리</h1>
      <TechTopicComposer />
    </AdminContent>
  );
}
