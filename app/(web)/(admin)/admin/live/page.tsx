import type { Metadata } from "next";

import { AdminContent } from "@/components/admin/admin-content";
import { LiveSessionManager } from "@/components/admin/live-session-manager";
import { getCurrentLiveSession } from "@/lib/live/server-api";

export const metadata: Metadata = {
  title: "라이브 - 관리자 페이지 - 쉬었음.com",
};

export default async function AdminLivePage() {
  const liveSession = await getCurrentLiveSession();

  return (
    <AdminContent ariaLabel="라이브세션 관리">
      <LiveSessionManager initialSession={liveSession} />
    </AdminContent>
  );
}
