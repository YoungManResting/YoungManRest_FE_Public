import type { Metadata } from "next";

import { CommunityHero } from "@/components/community/community-hero";
import { CommunityPostSections } from "@/components/community/community-post-sections";

export const metadata: Metadata = {
  title: "커뮤니티 - 쉬었음.com",
};

export default function CommunityPage() {
  return (
    <>
      <CommunityHero />
      <CommunityPostSections categoryLabel="전체" />
    </>
  );
}
