import { AdminContent } from "@/components/admin/admin-content";
import { LiveSessionManager } from "@/components/admin/live-session-manager";
import { getCurrentLiveSession } from "@/lib/live/server-api";

export default async function AdminLivePage() {
  const liveSession = await getCurrentLiveSession();

  return (
    <AdminContent ariaLabel="라이브세션 관리">
      <LiveSessionManager initialSession={liveSession} />
    </AdminContent>
  );
}
