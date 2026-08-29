import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { MandalartNightSky } from "@/components/mandalart/mandalart-night-sky";
import { getSessionUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const user = await getSessionUser();

  return {
    title: user?.nickname
      ? `만다라트 - ${user.nickname} - 쉬었음.com`
      : "만다라트 - 쉬었음.com",
  };
}

export default async function PersonalMandalartPage({
  params,
}: PageProps<"/mandalart/[userId]">) {
  const [{ userId }, user] = await Promise.all([params, getSessionUser()]);
  const requestedUserId = Number(userId);

  if (!user?.authenticated || !user.userId) redirect("/login");
  if (!Number.isSafeInteger(requestedUserId) || requestedUserId !== user.userId) {
    notFound();
  }

  return (
    <section className="relative isolate flex h-full w-full items-center justify-center overflow-hidden bg-[#03050a] px-6 py-12 text-white sm:px-10">
      <MandalartNightSky />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_22%,rgba(3,5,10,0.22)_58%,rgba(3,5,10,0.88)_100%)]" />

    </section>
  );
}
