"use client";

import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { CommunityHeroCarouselControl } from "@/components/community/community-hero-carousel-control";
import {
  COMMUNITY_HERO_IMAGE,
  COMMUNITY_HERO_POSTS,
} from "@/lib/community/hero-posts";

/** 홈 두 번째 섹션 — 커뮤니티 추천 게시글 캐러셀. */
export function TodayItIssueSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activePost = COMMUNITY_HERO_POSTS[activeIndex];
  const activePostHref = `/webview/community${activePost.href.replace("/community", "")}`;

  return (
    <section
      aria-label="오늘의 IT 이슈"
      className="rounded-lg bg-[#F2F2F7] px-5 py-5"
    >
      <h2 className="text-[17px] font-bold tracking-[-0.02em] text-[#191f28]">
        오늘의 IT 이슈
      </h2>

      <div
        aria-roledescription="carousel"
        className="relative mt-4 flex aspect-7/4 items-center justify-center overflow-hidden rounded-xl bg-linear-to-br from-[#eaf3ff] via-[#f5f9ff] to-[#e7f8f4]"
      >
        <Image
          src={COMMUNITY_HERO_IMAGE}
          alt="쉬었음.com"
          width={240}
          height={96}
          priority
          className="h-auto w-[min(240px,55%)]"
        />
        <CommunityHeroCarouselControl
          currentIndex={activeIndex}
          total={COMMUNITY_HERO_POSTS.length}
          onSelect={setActiveIndex}
        />
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        <p className="line-clamp-2 min-w-0 text-[16px] font-bold leading-[1.4] tracking-[-0.02em] text-[#191f28]">
          {activePost.title}
        </p>
        <Link
          href={activePostHref}
          className="inline-flex h-10 shrink-0 items-center gap-0.5 rounded-full bg-white pl-4 pr-3 text-[14px] font-bold tracking-[-0.02em] text-[#3182f6] no-underline transition-colors hover:bg-[#e8f3ff]"
        >
          보러가기
          <ChevronRight aria-hidden="true" className="size-4" strokeWidth={2.5} />
        </Link>
      </div>
    </section>
  );
}
