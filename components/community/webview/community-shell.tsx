"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { CommunityHero } from "@/components/community/community-hero";
import type { CommunityBoard, CommunityPost } from "@/lib/community/server-api";
import { CommunityPostNavigation } from "./community-post-navigation";

/** 카테고리 전환에도 유지되는 웹뷰 커뮤니티 공통 셸. */
export function CommunityShell({
  children,
  latestPost,
  boards,
}: {
  children: ReactNode;
  latestPost: CommunityPost | null;
  boards: CommunityBoard[];
}) {
  const pathname = usePathname();
  const categoryPath = pathname.split("/")[3];
  const categories = [
    { label: "전체", path: undefined },
    ...boards.map((board) => ({ label: board.name, path: board.slug })),
  ];

  return (
    <div className="webview-content w-full flex-1 bg-white">
      <CommunityPostNavigation>
        <CommunityHero post={latestPost} communityPath="/webview/community" edgeToEdge />
        <nav
          aria-label="커뮤니티 카테고리"
          className="overflow-x-auto pt-5 [scrollbar-width:none]"
        >
          <div className="flex w-max gap-2">
            {categories.map((category) => {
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
        {children}
      </CommunityPostNavigation>
    </div>
  );
}
