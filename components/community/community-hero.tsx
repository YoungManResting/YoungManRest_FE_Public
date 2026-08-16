"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const HERO_POSTS = [
  {
    title: "좋은 개발자는\n어떻게 오래 성장할까?",
    href: "/community/article",
  },
  {
    title: "첫 이직을 준비하며\n알게 된 것들",
    href: "/community/article",
  },
  {
    title: "사이드 프로젝트를\n끝까지 완성하는 방법",
    href: "/community/find",
  },
  {
    title: "매일 한 문제로 만든\n꾸준한 알고리즘 습관",
    href: "/community/article",
  },
  {
    title: "이번 주에 놓치면 아쉬운\n개발 이야기 모음",
    href: "/community/article",
  },
];

export function CommunityHero({
  communityPath = "/community",
}: {
  communityPath?: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="커뮤니티 추천 게시글"
      className="relative h-[300px] w-full overflow-hidden px-6 sm:px-10"
    >
      <div className="relative mx-auto h-full w-full max-w-[900px] pb-16">
        {HERO_POSTS.map((post, index) => {
          const isActive = index === activeIndex;

          return (
            <article
              key={post.title}
              aria-hidden={!isActive}
              className={`absolute inset-0 grid grid-cols-[minmax(0,1fr)_minmax(180px,0.72fr)] items-start gap-8 transition-all duration-500 ease-out max-sm:grid-cols-[minmax(0,1fr)_140px] max-sm:gap-3 ${
                isActive
                  ? "pointer-events-auto translate-y-0 opacity-100"
                  : "pointer-events-none translate-y-2 opacity-0"
              }`}
            >
              <div className="min-w-0">
                <h1 className="whitespace-pre-line text-[36px] font-bold leading-[1.2] tracking-[-0.035em] text-[#191f28]">
                  {post.title}
                </h1>
                <Link
                  href={`${communityPath}${post.href.replace("/community", "")}`}
                  tabIndex={isActive ? undefined : -1}
                  className="mt-8 inline-flex items-center rounded-lg bg-[#3182f6] px-4 py-2.5 text-base font-semibold text-white no-underline transition-colors hover:bg-[#1b64da]"
                >
                  더보기
                </Link>
              </div>

              <div className="flex items-center justify-end">
                <Image
                  src="/images/brand/rested-social-card.png"
                  alt="쉬었음.com"
                  width={280}
                  height={280}
                  priority={index === 0}
                  className="h-auto w-full max-w-[280px] overflow-hidden rounded-xl"
                />
              </div>
            </article>
          );
        })}
        <div
          role="group"
          aria-label="추천 게시글 선택"
          className="absolute bottom-9 left-1/2 flex -translate-x-1/2 items-center gap-2.5"
        >
          {HERO_POSTS.map((post, index) => {
            const isActive = index === activeIndex;

            return (
              <button
                key={post.title}
                type="button"
                aria-label={`${index + 1}번째 게시글 보기`}
                aria-current={isActive ? "true" : undefined}
                onClick={() => setActiveIndex(index)}
                className={`h-2 cursor-pointer rounded-full border-0 p-0 transition-[width,background-color] duration-300 ${
                  isActive
                    ? "w-6 bg-[#3182f6]"
                    : "w-2 bg-[#d1d6db] hover:bg-[#8b95a1]"
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
