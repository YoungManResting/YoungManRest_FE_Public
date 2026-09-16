import type { Metadata } from "next";
import { notFound } from "next/navigation";

import VibeCoachPage from "../page";

const audiences = [
  { slug: "초-중-고등학생", label: "초·중·고등학생" },
  { slug: "대학생", label: "대학생" },
  { slug: "직장인", label: "직장인" },
  { slug: "시니어", label: "시니어" },
] as const;

export function generateStaticParams() {
  return audiences.map(({ slug }) => ({ audience: slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ audience: string }>;
}): Promise<Metadata> {
  const { audience } = await params;
  const audienceSlug = decodeURIComponent(audience);
  const audienceInfo = audiences.find(({ slug }) => slug === audienceSlug);

  return audienceInfo
    ? { title: `바이브코치 - ${audienceInfo.label} AI 활용 능력 기르기 - 쉬었음.com` }
    : {};
}

export default async function VibeCoachAudiencePage({
  params,
}: {
  params: Promise<{ audience: string }>;
}) {
  const { audience } = await params;
  const audienceSlug = decodeURIComponent(audience);

  if (!audiences.some(({ slug }) => slug === audienceSlug)) {
    notFound();
  }

  return <VibeCoachPage />;
}
