import { CommunityHero } from "@/components/community/community-hero";
import { CommunityPostSections } from "@/components/community/community-post-sections";

export default function CommunityPage() {
  return (
    <>
      <CommunityHero />
      <CommunityPostSections categoryLabel="전체" />
    </>
  );
}
