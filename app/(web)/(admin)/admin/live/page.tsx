import { LiveSessionManager } from "@/components/admin/live-session-manager";
import { getCurrentLiveSession } from "@/lib/live/server-api";

export default async function AdminLivePage() {
  const liveSession = await getCurrentLiveSession();

  return (
    <section
      className="mx-auto w-full max-w-[700px] bg-white px-5 pb-24 pt-12 max-[480px]:pb-16 max-[480px]:pt-8"
      aria-label="라이브세션 관리"
    >
      <LiveSessionManager initialSession={liveSession} />
    </section>
  );
}
