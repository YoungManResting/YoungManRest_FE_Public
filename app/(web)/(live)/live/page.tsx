import type { Metadata } from "next";

import { SiteBrand } from "@/components/layout/site-header";
import { getCurrentLiveSession } from "@/lib/live/server-api";

import { LiveParticleField } from "@/components/live/live-particle-field";
import { LivePasswordEntry } from "./_components/live-password-entry";

export const metadata: Metadata = {
  title: "라이브세션 - 쉬었음.com",
};

export default async function LivePage() {
  const liveSession = await getCurrentLiveSession();

  return (
    <div
      className="relative isolate flex h-dvh w-full flex-col overflow-hidden bg-[#05070d] text-[#f5f5f7]"
      data-live-page=""
    >
      <div className="pointer-events-none fixed inset-0 -z-20 bg-[radial-gradient(120%_100%_at_50%_-10%,#16233d_0%,#080c16_45%,#05070d_100%)]" />
      <LiveParticleField className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(82%_62%_at_50%_42%,transparent_0%,rgba(5,7,13,0.68)_100%)]" />

      <header className="relative z-10 flex h-[52px] w-full shrink-0 items-center px-4">
        <SiteBrand dark />
      </header>

      <main className="relative flex min-h-0 flex-1 flex-col items-center px-6 pb-10 pt-[90px] [@media(max-height:600px)]:pb-4 [@media(max-height:600px)]:pt-6">
        <h1 className="m-0 whitespace-nowrap text-center text-[clamp(28px,8vw,36px)] font-bold leading-[1.25] text-white">
          {liveSession?.sessionName ?? "라이브세션 이름"}
        </h1>
        <p className="mt-2 text-center text-[15px] font-medium leading-6 text-white/50">
          {liveSession?.presenterName ?? "발표자 이름"}
        </p>
        <LivePasswordEntry sessionAvailable={liveSession !== null} />
      </main>
    </div>
  );
}
