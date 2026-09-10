import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { MandalartParticleField } from "@/components/mandalart/mandalart-particle-field";
import { MandalartBoard } from "@/components/mandalart/mandalart-board";
import { getSessionMandalart, getSessionUser } from "@/lib/session";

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
  const [{ userId }, user, mandalart] = await Promise.all([params, getSessionUser(), getSessionMandalart()]);
  const requestedUserId = Number(userId);

  if (!user?.authenticated || !user.userId) redirect("/login");
  if (!Number.isSafeInteger(requestedUserId) || requestedUserId !== user.userId) {
    notFound();
  }

  return (
    <section className="relative isolate flex h-full w-full items-center justify-center overflow-auto bg-[#05070d] px-6 py-12 text-white sm:px-10">
      <div className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(120%_100%_at_50%_-10%,#16233d_0%,#080c16_45%,#05070d_100%)]" />
      <MandalartParticleField className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(82%_62%_at_50%_42%,transparent_0%,rgba(5,7,13,0.68)_100%)]" />

      <MandalartBoard initialCells={mandalart.cells} />
    </section>
  );
}
