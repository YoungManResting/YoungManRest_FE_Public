import type { Metadata } from "next";

import { AdminDashboard } from "@/components/admin/admin-dashboard";

export const metadata: Metadata = {
  title: "관리자 페이지 - 쉬었음.com",
};

export default function AdminPage() {
  return <AdminDashboard />;
}
