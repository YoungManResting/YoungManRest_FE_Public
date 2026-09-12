import { notFound } from "next/navigation";
import WhatIsDetailPage, { generateMetadata as detailMetadata } from "@/components/what-is/what-is-detail-page";
import { isTranslatedLocale } from "@/lib/what-is/locales";

type Props = { params: Promise<{ segment: string; slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { segment, slug } = await params;
  if (!isTranslatedLocale(segment)) notFound();
  return detailMetadata({ params: Promise.resolve({ slug, locale: segment }) });
}

export default async function Page({ params }: Props) {
  const { segment, slug } = await params;
  if (!isTranslatedLocale(segment)) notFound();
  return <WhatIsDetailPage params={Promise.resolve({ slug, locale: segment })} />;
}
