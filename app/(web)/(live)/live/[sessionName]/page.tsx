import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { SiteBrand } from "@/components/layout/site-header";
import { LiveSessionViewer } from "@/components/live/live-session-viewer";
import { getLiveSessionAccess } from "@/lib/live/server-api";

export const metadata: Metadata = {
  title: "라이브세션 - 쉬었음.com",
};

export default async function LiveSessionPage({
  params,
}: Readonly<{ params: Promise<{ sessionName: string }> }>) {
  const { sessionName } = await params;
  const liveSession = await getLiveSessionAccess(decodeURIComponent(sessionName));

  if (!liveSession) redirect("/live");

  return (
    <div
      className="flex h-dvh w-full flex-col overflow-hidden bg-[#080c16] text-[#f5f5f7]"
      data-live-page=""
    >
      <header className="flex h-[52px] w-full shrink-0 items-center px-4">
        <SiteBrand dark />
      </header>

      <main className="min-h-0 flex-1 overflow-hidden">
        <LiveSessionViewer
          presenterName={liveSession.presenterName}
          sessionSlug={liveSession.sessionSlug}
        />
      </main>
    </div>
  );
}
