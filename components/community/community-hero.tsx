"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { CommunityHeroCarouselControl } from "@/components/community/community-hero-carousel-control";
import {
  COMMUNITY_HERO_IMAGE,
  COMMUNITY_HERO_POSTS as HERO_POSTS,
} from "@/lib/community/hero-posts";

export function CommunityHero({
  communityPath = "/community",
  edgeToEdge = false,
}: {
  communityPath?: string;
  /** 부모 컨테이너가 이미 좌우 여백을 제공하는 모바일 웹뷰에서 사용한다. */
  edgeToEdge?: boolean;
}) {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);

  const postHref = (href: string) =>
    `${communityPath}${href.replace("/community", "")}`;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="커뮤니티 추천 게시글"
      className={`relative w-full overflow-hidden ${edgeToEdge ? "pb-5" : ""}`}
    >
      <div className="relative w-full">
        {HERO_POSTS.map((post, index) => {
          const isActive = index === activeIndex;

          return (
            <article
              key={post.title}
              aria-hidden={!isActive}
              role="link"
              tabIndex={isActive ? 0 : -1}
              onClick={() => router.push(postHref(post.href))}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  router.push(postHref(post.href));
                }
              }}
              className={`cursor-pointer grid grid-cols-[minmax(0,1fr)_minmax(180px,0.72fr)] items-start gap-8 max-sm:grid-cols-1 max-sm:gap-5 ${
                isActive ? "rise" : "hidden"
              }`}
            >
              <div className="min-w-0 max-sm:order-2">
                <h1 className="whitespace-pre-line text-[36px] font-bold leading-[1.2] tracking-[-0.035em] text-[#191f28]">
                  {post.title}
                </h1>
              </div>

              <div className="flex items-center justify-end max-sm:order-1 max-sm:block">
                <div className="relative max-sm:hidden">
                  <Image
                    src={COMMUNITY_HERO_IMAGE}
                    alt="쉬었음.com"
                    width={280}
                    height={280}
                    priority={index === 0}
                    className="h-auto w-full max-w-[280px] overflow-hidden rounded-xl"
                  />
                  <CommunityHeroCarouselControl
                    currentIndex={activeIndex}
                    total={HERO_POSTS.length}
                    onSelect={setActiveIndex}
                  />
                </div>
                <div className="relative hidden max-sm:flex max-sm:aspect-7/4 max-sm:items-center max-sm:justify-center max-sm:overflow-hidden max-sm:rounded-xl max-sm:bg-linear-to-br max-sm:from-[#eaf3ff] max-sm:via-[#f5f9ff] max-sm:to-[#e7f8f4]">
                  <Image
                    src={COMMUNITY_HERO_IMAGE}
                    alt="쉬었음.com"
                    width={240}
                    height={96}
                    priority={index === 0}
                    className="h-auto w-[min(240px,55%)]"
                  />
                  <CommunityHeroCarouselControl
                    currentIndex={activeIndex}
                    total={HERO_POSTS.length}
                    onSelect={setActiveIndex}
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
