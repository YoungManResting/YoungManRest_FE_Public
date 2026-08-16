import Link from "next/link";

import { CommunityHero } from "@/components/community/community-hero";
import { CommunityPostSections } from "@/components/community/community-post-sections";
import { WebviewCommunityPostNavigation } from "@/components/community/webview-community-post-navigation";

const CATEGORIES = [
  { label: "전체", path: undefined },
  { label: "IT이슈", path: "article" },
  { label: "팀 찾기", path: "find" },
];

export function WebviewCommunityPage({
  categoryLabel,
  categoryPath,
}: {
  categoryLabel: string;
  categoryPath?: string;
}) {
  return (
    <div className="webview-content w-full flex-1 bg-white">
      <nav
        aria-label="커뮤니티 카테고리"
        className="overflow-x-auto px-5 pt-5 [scrollbar-width:none]"
      >
        <div className="flex w-max gap-2 pb-1">
          {CATEGORIES.map((category) => {
            const isActive = category.path === categoryPath;
            const href = category.path
              ? `/webview/community/${category.path}`
              : "/webview/community";

            return (
              <Link
                key={category.label}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold no-underline transition-colors ${
                  isActive
                    ? "bg-[#3182f6] text-white"
                    : "bg-[#f2f4f6] text-[#4e5968]"
                }`}
              >
                {category.label}
              </Link>
            );
          })}
        </div>
      </nav>

      <WebviewCommunityPostNavigation>
        <CommunityHero communityPath="/webview/community" />
        <CommunityPostSections
          categoryLabel={categoryLabel}
          categoryPath={categoryPath}
          communityPath="/webview/community"
        />
      </WebviewCommunityPostNavigation>
    </div>
  );
}
