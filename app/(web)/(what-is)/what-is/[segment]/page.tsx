import WhatIsDetailPage, { generateMetadata as detailMetadata } from "@/components/what-is/what-is-detail-page";
import { LocalizedWhatIsIndex, localizedIndexMetadata } from "@/components/what-is/localized-what-is-index";
import { isTranslatedLocale } from "@/lib/what-is/locales";

type Props = { params: Promise<{ segment: string }> };

export async function generateMetadata({ params }: Props) {
  const { segment } = await params;
  return isTranslatedLocale(segment) ? localizedIndexMetadata(segment)
    : detailMetadata({ params: Promise.resolve({ slug: segment }) });
}

export default async function Page({ params }: Props) {
  const { segment } = await params;
  return isTranslatedLocale(segment) ? <LocalizedWhatIsIndex locale={segment} />
    : <WhatIsDetailPage params={Promise.resolve({ slug: segment })} />;
}
