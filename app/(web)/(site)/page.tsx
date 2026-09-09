import type { Metadata } from "next";

import { LandingHero } from "@/components/landing/landing-hero";
import { ServiceShowcase } from "@/components/landing/service-showcase";
import { SITE_ORIGIN } from "@/lib/site";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@id": `${SITE_ORIGIN}/#website`,
      "@type": "WebSite",
      name: "쉬었음.com",
      url: SITE_ORIGIN,
      inLanguage: "ko-KR",
      description:
        "알고리즘·코딩테스트 스터디를 만들고 일정과 코드 리뷰를 한곳에서 관리하는 개발자 취준생 플랫폼",
      publisher: {
        "@id": `${SITE_ORIGIN}/#organization`,
      },
    },
    {
      "@id": `${SITE_ORIGIN}/#organization`,
      "@type": "Organization",
      name: "쉬었음.com",
      url: SITE_ORIGIN,
      logo: `${SITE_ORIGIN}/images/brand/rested-header-logo.svg`,
    },
  ],
};

const structuredDataJson = JSON.stringify(structuredData).replace(/</g, "\\u003c");

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredDataJson }}
      />
      <LandingHero />
      <div className="m-4">
        <ServiceShowcase />
      </div>
    </>
  );
}
